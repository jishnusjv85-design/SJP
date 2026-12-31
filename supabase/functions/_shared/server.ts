import { createClient } from "npm:@supabase/supabase-js@2";
const url = Deno.env.get("SUPABASE_URL")!;
const client = (key: string) =>
  createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
const db = client(Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization,apikey,content-type,x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (data: unknown, status = 200) =>
  Response.json(data, { headers, status });
const admin = Deno.env.get("SJPP_ADMIN_EMAIL")?.trim().toLowerCase();
const alias = Deno.env.get("SJPP_ADMIN_ALIAS")?.trim().toLowerCase();
export function serve(reg: boolean) {
  Deno.serve(async (req) => {
    if (req.method === "OPTIONS") return new Response(null, { headers });
    if (req.method !== "POST") return reply({}, 405);
    if (!admin) return reply({ error: "Service unavailable" }, 503);
    try {
      const f = await req.formData(),
        read = (k: string) => String(f.get(k) || "").trim();
      const password = String(f.get("password") || "");
      let email = read(reg ? "email" : "identifier").toLowerCase();
      if (!reg && alias && email === alias) email = admin;
      if (!reg && !email.includes("@")) {
        const id = email.toUpperCase();
        const { data } = await db
          .from("registrations")
          .select("email")
          .eq("registration_id", id.startsWith("SJPP-") ? id : "SJPP-" + id)
          .maybeSingle();
        if (data) email = data.email;
      }
      const k = reg
        ? "reg:" +
          (req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown")
        : "login:" + email.slice(0, 254);
      const attempt = await db.rpc("reserve_attempt", { k, reg });
      if (attempt.error) throw attempt.error;
      if (!attempt.data) return reply({ code: "rate_limited" }, 429);
      if (!reg) {
        const { data } = await client(
          Deno.env.get("SUPABASE_ANON_KEY")!,
        ).auth.signInWithPassword({ email, password });
        if (!data.session) return reply({ code: "invalid_login" }, 401);
        await db
          .from("login_attempts")
          .update({ succeeded: true })
          .eq("id", attempt.data);
        return reply({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });
      }
      const phone = "+91" + read("phone"),
        dob = read("date_of_birth"),
        resume = f.get("resume");
      const invalid: Record<string, string> = {};
      const fields = Object.fromEntries(
        [
          "full_name",
          "district",
          "qualification",
          "skills",
          "job_interests",
          "work_experience",
          "date_of_birth",
        ].map((key) => [key, read(key)]),
      );
      for (const [k, v] of Object.entries(fields))
        if (!v || v.length > 500) invalid[k] = "invalid";
      const choices = {
        district:
          "Thiruvananthapuram,Kollam,Pathanamthitta,Alappuzha,Kottayam,Idukki,Ernakulam,Thrissur,Palakkad,Malappuram,Kozhikode,Wayanad,Kannur,Kasaragod",
        qualification:
          "No formal education,Primary,Secondary (SSLC),Higher Secondary (Plus Two),ITI,Diploma,Undergraduate,Postgraduate",
        work_experience:
          "Fresher,Under 1 year,1–3 years,3–5 years,5–10 years,Over 10 years",
      };
      for (const [k, v] of Object.entries(choices))
        if (!v.split(",").includes(fields[k])) invalid[k] = "invalid";
      if (
        !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
        email.length > 254 ||
        email === admin
      )
        invalid.email = "invalid";
      if (!/^[+]91[6-9][0-9]{9}$/.test(phone)) invalid.phone = "invalid";
      const now = new Date(Date.now() + 19800000);
      now.setUTCFullYear(now.getUTCFullYear() - 18);
      if (
        !/^\d{4}-\d\d-\d\d$/.test(dob) ||
        !Number.isFinite(Date.parse(dob)) ||
        new Date(dob).toISOString().slice(0, 10) !== dob ||
        dob > now.toISOString().slice(0, 10)
      )
        invalid.date_of_birth = "invalid_age";
      if (password.length < 12 || password.length > 500)
        invalid.password = "invalid";
      if (read("terms") !== "on") invalid.terms = "required";
      const file = resume instanceof File && resume.size ? resume : null;
      if (
        file &&
        (file.size > 2097152 ||
          file.type !== "application/pdf" ||
          (await file.slice(0, 5).text()) !== "%PDF-")
      )
        invalid.resume = "invalid";
      if (Object.keys(invalid).length)
        return reply({ code: "validation_failed", fields: invalid }, 400);
      const availability = await db.rpc("check_registration_availability", {
        p_email: email,
        p_phone: phone,
      });
      if (availability.error) throw availability.error;
      if (availability.data.email_taken || availability.data.phone_taken)
        return reply({ code: "duplicate" }, 409);
      const user = await db.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });
      if (!user.data.user)
        return reply(
          {
            code:
              user.error?.code === "email_exists"
                ? "duplicate"
                : "validation_failed",
          },
          400,
        );
      const user_id = user.data.user.id,
        path = file ? user_id + "/" + crypto.randomUUID() + ".pdf" : null;
      try {
        if (path && file) {
          const upload = await db.storage.from("resumes").upload(path, file);
          if (upload.error) throw upload.error;
        }
        const update = await db
          .from("profiles")
          .update({ phone })
          .eq("id", user_id);
        if (update.error) throw update.error;
        const r = await db
          .from("registrations")
          .insert({
            ...fields,
            user_id,
            email,
            phone,
            terms_accepted: true,
            resume_path: path,
            resume_name: file?.name,
          })
          .select("registration_id,status,created_at")
          .single();
        if (r.error) throw r.error;
        return reply(r.data);
      } catch (err) {
        if (path) await db.storage.from("resumes").remove([path]);
        await db.auth.admin.deleteUser(user_id);
        if ((err as any)?.code === "23505")
          return reply({ code: "duplicate" }, 409);
        throw err;
      }
    } catch {
      return reply({ code: "unavailable" }, 503);
    }
  });
}
