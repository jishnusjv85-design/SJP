import React, { useState as S, useEffect as E } from "react";
import { useSite, wa } from "./routes";
import { createClient } from "@supabase/supabase-js";
import { Link, useNavigate } from "react-router-dom";
export const env = import.meta.env,
  db =
    env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY
      ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY)
      : null;
export const options = {
  district:
    "Thiruvananthapuram,Kollam,Pathanamthitta,Alappuzha,Kottayam,Idukki,Ernakulam,Thrissur,Palakkad,Malappuram,Kozhikode,Wayanad,Kannur,Kasaragod|തിരുവനന്തപുരം,കൊല്ലം,പത്തനംതിട്ട,ആലപ്പുഴ,കോട്ടയം,ഇടുക്കി,എറണാകുളം,തൃശ്ശൂർ,പാലക്കാട്,മലപ്പുറം,കോഴിക്കോട്,വയനാട്,കണ്ണൂർ,കാസർഗോഡ്",
  qualification:
    "No formal education,Primary,Secondary (SSLC),Higher Secondary (Plus Two),ITI,Diploma,Undergraduate,Postgraduate|ഔപചാരിക വിദ്യാഭ്യാസമില്ല,പ്രാഥമികം,എസ്എസ്എൽസി,പ്ലസ് ടു,ഐടിഐ,ഡിപ്ലോമ,ബിരുദം,ബിരുദാനന്തര ബിരുദം",
  work_experience:
    "Fresher,Under 1 year,1–3 years,3–5 years,5–10 years,Over 10 years|തുടക്കക്കാരൻ,ഒരു വർഷത്തിൽ താഴെ,1–3 വർഷം,3–5 വർഷം,5–10 വർഷം,10 വർഷത്തിൽ കൂടുതൽ",
};
const labels = {
  full_name: "Full name|പൂർണ്ണനാമം",
  email: "Email|ഇമെയിൽ",
  phone: "Mobile (+91)|മൊബൈൽ (+91)",
  date_of_birth: "Date of birth|ജനനത്തീയതി",
  district: "District|ജില്ല",
  qualification: "Qualification|വിദ്യാഭ്യാസം",
  skills: "Skills|കഴിവുകൾ",
  job_interests: "Job interests|തൊഴിൽ താൽപര്യങ്ങൾ",
  work_experience: "Experience|പ്രവൃത്തിപരിചയം",
  password: "Password (12+ characters)|പാസ്‌വേഡ് (12 അക്ഷരമെങ്കിലും)",
};
const states = [
  "registered",
  "profile_review",
  "skill_matching",
  "placement_support",
];
const names = [
  "Registered|രജിസ്റ്റർ ചെയ്തു",
  "Profile review|പരിശോധന",
  "Skill matching|കഴിവ് വിലയിരുത്തൽ",
  "Placement support|നിയമന സഹായം",
];
export function Portal({ page }) {
  const { t } = useSite(),
    nav = useNavigate(),
    [record, R] = S<any>(),
    [result, B] = S<any>(),
    [busy, P] = S(false),
    [error, F] = S(""),
    [dup, U] = S(""),
    [step, W] = S(0);
  const offline =
    "Online service unavailable. Please try again later.|ഓൺലൈൻ സേവനം ലഭ്യമല്ല. പിന്നീട് ശ്രമിക്കുക.";
  const duplicate =
    "Email or phone already registered.|ഇമെയിൽ അല്ലെങ്കിൽ ഫോൺ നേരത്തെ രജിസ്റ്റർ ചെയ്തു.";
  const notice = (
    <p role="status">
      {t(
        "Online submission is temporarily unavailable. You can review the form. No information will be saved or payment taken.|ഓൺലൈൻ സമർപ്പണം താൽക്കാലികമായി ലഭ്യമല്ല. ഫോം പരിശോധിക്കാം. വിവരങ്ങൾ സൂക്ഷിക്കുകയോ പണം ഈടാക്കുകയോ ചെയ്യില്ല.",
      )}
    </p>
  );
  const status = (r) =>
    r && (
      <div className="panel">
        <h3>{r.registration_id}</h3>
        {r.registration_id && (
          <button
            onClick={() => navigator.clipboard.writeText(r.registration_id)}
          >
            {t("Copy ID|ഐഡി പകർത്തുക")}
          </button>
        )}
        {r.created_at && new Date(r.created_at).toLocaleString()}
        <ol>
          {states.map((s, j) => (
            <li key={s}>
              {s === r.status ? (
                <b>
                  <u>{t(names[j])}</u>
                </b>
              ) : (
                t(names[j])
              )}
            </li>
          ))}
        </ol>
      </div>
    );
  async function leave() {
    await db?.auth.signOut();
    nav("/login", { replace: true });
  }
  E(() => {
    if (page < 8) return;
    if (!db) {
      nav("/login", { replace: true });
      return;
    }
    (async () => {
      const u = (await db.auth.getUser()).data.user;
      if (!u) return leave();
      if (page === 9) {
        let a = await db.rpc("admin_dashboard_stats");
        if (!a.data) return leave();
        R(a.data);
      } else {
        let a = await db
          .from("registrations")
          .select("*")
          .eq("user_id", u.id)
          .single();
        if (!a.data) return leave();
        R(a.data);
      }
    })();
  }, [page]);
  async function check(f: FormData) {
    if (!db) return false;
    let { data, error } = await db.rpc("check_registration_availability", {
      p_email: String(f.get("email")).trim().toLowerCase(),
      p_phone: "+91" + f.get("phone"),
    });
    if (error) throw error;
    let bad = data.email_taken || data.phone_taken;
    U(bad ? duplicate : "");
    return bad;
  }
  const submit = (kind) => async (e) => {
    e.preventDefault();
    if (busy || (!db && (kind !== "register-applicant" || step))) return;
    const f = new FormData(e.currentTarget);
    P(true);
    F("");
    try {
      if (kind === "track") {
        B(null);
        let r = await db.rpc("get_registration_status", {
          p_registration_id: String(f.get("id")).trim().toUpperCase(),
          p_email: String(f.get("email")).trim().toLowerCase(),
        });
        if (r.error) throw r.error;
        if (!r.data) F("No matching registration.|രജിസ്ട്രേഷൻ കണ്ടെത്തിയില്ല.");
        else B({ status: r.data });
        return;
      }
      if (kind === "register-applicant") {
        if (await check(f)) return;
        if (!step) {
          W(1);
          document.getElementById("register")?.scrollIntoView();
          return;
        }
        const file = f.get("resume") as File;
        if (
          file.size > 2097152 ||
          (file.size && file.type !== "application/pdf")
        )
          return F("Choose a PDF up to 2 MB.|2 MB വരെയുള്ള PDF തിരഞ്ഞെടുക്കുക.");
      }
      let { data, error } = await db.functions.invoke(kind, { body: f });
      if (error) {
        let reason = await error.context?.json?.();
        return F(
          reason?.code === "duplicate"
            ? duplicate
            : reason?.code === "rate_limited"
              ? "Try again later.|പിന്നീട് ശ്രമിക്കുക."
              : reason?.code === "invalid_login"
                ? "Invalid login.|ലോഗിൻ വിവരങ്ങൾ തെറ്റാണ്."
                : reason?.code === "validation_failed"
                  ? "Check your details.|വിവരങ്ങൾ പരിശോധിക്കുക."
                  : offline,
        );
      }
      if (kind === "applicant-login") {
        let s = await db.auth.setSession(data);
        if (s.error) throw s.error;
        let p = await db
          .from("profiles")
          .select("role")
          .eq("id", s.data.user.id)
          .single();
        nav(p.data?.role === "admin" ? "/dashboard" : "/account");
      } else R(data);
    } catch {
      F(offline);
    } finally {
      P(false);
    }
  };
  const err = error === offline ? notice : <p role="alert">{t(error)}</p>;
  if (page === 7)
    return (
      <div className="split">
        <div>
          <img className="account-logo" src="/sjp-logo.webp" width="84" height="84" alt="SJP Kerala" />
          <h1>{t("Applicant account|അപേക്ഷകന്റെ അക്കൗണ്ട്")}</h1>
        </div>
        <form onSubmit={submit("applicant-login")}>
          <h2>{t("Login|ലോഗിൻ")}</h2>
          {!db && <p role="status">{t("Sign-in is unavailable. Please contact SJPP for application enquiries.|ഇപ്പോൾ ലോഗിൻ ചെയ്യാൻ കഴിയില്ല. അപേക്ഷയെക്കുറിച്ച് എസ്‌ജെപിപിയെ ബന്ധപ്പെടുക.")} <Link to="/contact">{t("Contact|ബന്ധപ്പെടുക")}</Link></p>}
          <label>
            {t(
              "Email, registration ID or username|ഇമെയിൽ, രജിസ്ട്രേഷൻ ഐഡി അല്ലെങ്കിൽ ഉപയോക്തൃനാമം",
            )}
            <input name="identifier" required disabled={!db} />
          </label>
          <label>
            {t("Password|പാസ്‌വേഡ്")}
            <input type="password" required name="password" disabled={!db} />
          </label>
          {err}
          <button disabled={!db || busy} className="btn">
            {t("Sign in|പ്രവേശിക്കുക")}
          </button>
        </form>
      </div>
    );
  if (page > 7)
    return (
      <>
        {record &&
          (page === 8 ? (
            <>
              {status(record)}
              {Object.keys(labels)
                .slice(0, -1)
                .map((k) => (
                  <p key={k}>
                    {t(labels[k])} · {record[k]}
                  </p>
                ))}
            </>
          ) : (
            <>
              <p>{t("Read only|വായിക്കാൻ മാത്രം")}</p>
              <div className="grid">
                {states.map((s, j) => (
                  <div className="card" key={s}>
                    {j ? t(names[j]) : t("Total registrations|ആകെ രജിസ്ട്രേഷൻ")}
                    <h2>{j ? record.by_status[s] || 0 : record.total}</h2>
                  </div>
                ))}
              </div>
              {options.district
                .split("|")[0]
                .split(",")
                .map((d, j) => (
                  <p key={d}>
                    {t(options.district).split(",")[j]} ·{" "}
                    {record.by_district[d] || 0}
                  </p>
                ))}
            </>
          ))}
        <button className="btn" onClick={leave}>
          {t("Logout|പുറത്തുകടക്കുക")}
        </button>
      </>
    );
  let date = new Date(Date.now() + 19800000);
  date.setUTCFullYear(date.getUTCFullYear() - 18);
  return (
    <>
      <p>
        {t(
          "Age 18 or above. All education levels welcome, including no formal schooling. Placement is not guaranteed.|18 വയസ്സ് തികഞ്ഞവർക്ക് വിദ്യാഭ്യാസ യോഗ്യതയില്ലെങ്കിലും അപേക്ഷിക്കാം. ജോലി ഉറപ്പില്ല.",
        )}
      </p>
      <>
        <div className="row">
          <a href="#register" className="btn">
            {t("Register for free|സൗജന്യമായി രജിസ്റ്റർ ചെയ്യുക")}
          </a>
          {db && (
            <a href="#track">
              <u>{t("Check status|നില അറിയുക")}</u>
            </a>
          )}
        </div>
        <div className="grid">
          {[
            "Register|രജിസ്റ്റർ ചെയ്യുക",
            "Profile review|വിവര പരിശോധന",
            "Skill matching|കഴിവ് പരിശോധന",
            "Placement support|തൊഴിൽ സഹായം",
          ].map((a) => (
            <b key={a}>{t(a)}</b>
          ))}
        </div>
        <form
          className="panel"
          id="register"
          onSubmit={submit("register-applicant")}
        >
          <div className="feeHeading">
            <h2>{t("Job registration|തൊഴിൽ രജിസ്ട്രേഷൻ")}</h2>
            <b>
              {t("Free|സൗജന്യം")}
            </b>
          </div>
          <p>
            {t(
              "Registration is free for candidates aged 18 and above. No payment is required to apply. Registration does not guarantee a job.|18 വയസ്സ് തികഞ്ഞവർക്ക് സൗജന്യമായി രജിസ്റ്റർ ചെയ്യാം. അപേക്ഷിക്കാൻ പണം നൽകേണ്ടതില്ല. ജോലി ഉറപ്പില്ല.",
            )}
          </p>
          <p className="cardPrice">
            <strong>{t("Membership & job card|അംഗത്വവും ജോബ് കാർഡും")}</strong>
            <b>{t("₹100 total per candidate|ഒരാൾക്ക് ആകെ ₹100")}</b>
          </p>
          {!record && (
            <h3>
              {step
                ? t("2 of 2 · Skills and experience|2 / 2 · കഴിവുകളും പരിചയവും")
                : t("1 of 2 · Personal details|1 / 2 · വ്യക്തിഗത വിവരങ്ങൾ")}
            </h3>
          )}
          {!db && notice}
          {record ? (
            status(record)
          ) : (
            <fieldset
              disabled={busy}
              style={{ border: 0, minWidth: 0, padding: 0 }}
            >
              {[0, 1].map((j) => (
                <div
                  key={j}
                  className="fields"
                  style={{ display: j === step ? "grid" : "none" }}
                >
                  {Object.keys(labels)
                    .filter((k) => db || k !== "password")
                    .slice(j * 5, j * 5 + 5)
                    .map((k) => (
                      <label key={k}>
                        {t(labels[k])}
                        {options[k] ? (
                          <select name={k} required={j === step}>
                            <option value="">—</option>
                            {t(options[k])
                              .split(",")
                              .map((v, i) => (
                                <option
                                  key={v}
                                  value={options[k].split("|")[0].split(",")[i]}
                                >
                                  {v}
                                </option>
                              ))}
                          </select>
                        ) : (
                          <input
                            name={k}
                            required={j === step}
                            maxLength={500}
                            type={
                              {
                                email: "email",
                                phone: "tel",
                                password: "password",
                                date_of_birth: "date",
                              }[k] || "text"
                            }
                            minLength={k === "password" ? 12 : 1}
                            max={
                              k === "date_of_birth"
                                ? date.toISOString().slice(0, 10)
                                : undefined
                            }
                            pattern={
                              k === "phone" ? "[6-9][0-9]{9}" : undefined
                            }
                            onBlur={(e) => {
                              if (["email", "phone"].includes(k))
                                check(new FormData(e.target.form)).catch(() =>
                                  F(offline),
                                );
                            }}
                          />
                        )}
                      </label>
                    ))}
                </div>
              ))}
              {dup && (
                <Link to="/employment#track">
                  {t(dup)} {t("Check status|നില അറിയുക")}
                </Link>
              )}
              {!!step && (
                <>
                  <label>
                    {t("Optional résumé|ബയോഡാറ്റ (നിർബന്ധമില്ല)")} · PDF ≤ 2 MB
                    <input name="resume" type="file" accept="application/pdf" />
                  </label>
                  <input type="checkbox" required name="terms" />{" "}
                  {t("I accept|അംഗീകരിക്കുന്നു")}{" "}
                  <Link target="_blank" to="/terms">
                    {t("Terms|നിബന്ധനകൾ")}
                  </Link>{" "}
                  &{" "}
                  <Link target="_blank" to="/privacy">
                    {t("Privacy Policy|സ്വകാര്യതാ നയം")}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      W(0);
                      document.getElementById("register")?.scrollIntoView();
                    }}
                  >
                    {t("Back|തിരികെ")}
                  </button>
                </>
              )}
              <button disabled={!!step && !db} className="btn">
                {t(
                  step && !db
                    ? "Submission unavailable|സമർപ്പണം ലഭ്യമല്ല"
                    : step
                      ? "Submit registration|സമർപ്പിക്കുക"
                      : "Continue|തുടരുക",
                )}
              </button>
            </fieldset>
          )}
          {err}
        </form>
        {db && (
          <form className="panel" id="track" onSubmit={submit("track")}>
            <h2>{t("Check status|നില അറിയുക")}</h2>
            {!db && notice}
            <input
              name="id"
              required
              disabled={!db}
              placeholder={t("Registration ID|രജിസ്ട്രേഷൻ ഐഡി")}
            />
            <input
              name="email"
              type="email"
              required
              disabled={!db}
              placeholder={t(labels.email)}
            />
            <button disabled={!db || busy} className="btn">
              {t("Track application|അപേക്ഷയുടെ നില")}
            </button>
            {err}
            {status(result)}
          </form>
        )}
      </>
      <h2>{t("Work sectors|തൊഴിൽ മേഖലകൾ")}</h2>
      <h2>{t("Types of work|തൊഴിൽ മേഖലകൾ")}</h2>
      <div className="grid sectors">
        {t(
          "Electrical,Plumbing,Carpentry,Tailoring,Hospitality,Retail,Delivery,Driving,IT support,Repairs,Manufacturing,Farming,Plantation,Administration,Accounts,Customer service|ഇലക്ട്രിക്കൽ,പ്ലംബിങ്,മരപ്പണി,തയ്യൽ,ഹോട്ടൽ,വ്യാപാരം,വിതരണം,ഡ്രൈവിങ്,ഐടി,അറ്റകുറ്റപ്പണി,നിർമാണം,കൃഷി,തോട്ടം,ഭരണം,അക്കൗണ്ട്സ്,ഉപഭോക്തൃ സേവനം",
        )
          .split(",")
          .map((a, i) => (
            <div key={a}>

              {a}
            </div>
          ))}
      </div>
    </>
  );
}
