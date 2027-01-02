import {useScrollMotion} from "./motion";
import React, { useState as S, useEffect as E } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
} from "react-router-dom";
import {
  Phone,
  Languages,
  Bookmark,
  UserRound,
  Menu,
  X,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Play,
  Pause,
  BriefcaseBusiness,
  GraduationCap,
  Landmark,
  HandHeart,
  MessageCircle,
  Info,
  ClipboardCheck,
  FileSearch,
  UsersRound,
  Share2,
} from "lucide-react";
import * as D from "@radix-ui/react-dialog";
import { Portal, options, MembershipPrice } from "./Portal";
import { Directory } from "./Directory";
import "@fontsource/dm-serif-display";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/700.css";
import "@fontsource/noto-sans-malayalam";
import "./index.css";
const paths = [
  "/",
  "/about",
  "/employment",
  "/student-welfare",
  "/schemes",
  "/social-service",
  "/contact",
  "/login",
  "/account",
  "/dashboard",
  "/privacy",
  "/terms",
  "/disclaimer",
  "/faq",
  "/membership",
  "*",
];
const labels = [
  "Home|ഹോം",
  "About SJPP|എസ്‌ജെപിപിയെക്കുറിച്ച്",
  "Employment|തൊഴിൽ",
  "Student Welfare|വിദ്യാർത്ഥി ക്ഷേമം",
  "Government Schemes|സർക്കാർ പദ്ധതികൾ",
  "Social Service|സാമൂഹിക സേവനം",
  "Contact|ബന്ധപ്പെടുക",
  "Login|ലോഗിൻ",
  "My account|എന്റെ അക്കൗണ്ട്",
  "Dashboard|ഡാഷ്ബോർഡ്",
  "Privacy Policy|സ്വകാര്യതാ നയം",
  "Terms and Conditions|നിബന്ധനകൾ",
  "Disclaimer|നിരാകരണം",
  "FAQ|ചോദ്യങ്ങൾ",
  "Membership|അംഗത്വം",
  "Page not found|പേജ് കണ്ടെത്തിയില്ല",
];
export const wa = (s: string) =>
  "https://wa.me/918075005115?text=" + encodeURIComponent(s);
const ctx = React.createContext<any>({});
export const useSite = () => React.useContext(ctx);
function LanguageProvider() {
  const [lang, setLang] = S(localStorage["sjpp.language"] || "en"),
    [open, set] = S(false),
    [saved, save] = S<number[]>(
      JSON.parse(localStorage["sjpp.savedSchemes"] || "[]"),
    );
  const ml = lang === "ml",
    t = (s: string) => s?.split("|")[+ml] || s?.split("|")[0],
    toggleLang = () => setLang(ml ? "en" : "ml");
  const { pathname, hash, search } = useLocation(),
    idx = paths.indexOf(pathname),
    i = idx < 0 ? 15 : idx;
  E(() => {
    localStorage["sjpp.language"] = lang;
    document.documentElement.lang = lang;
    document.title = t(labels[i]) + " · SJPP Kerala";
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        t(labels[i]) +
          t(
            " • Employment, education and welfare guidance from SJPP Kerala.| • എസ്‌ജെപിപി കേരളം നൽകുന്ന തൊഴിൽ, വിദ്യാഭ്യാസ, ക്ഷേമ മാർഗനിർദേശം.",
          ),
      );
  }, [lang, i]);
  E(() => {
    localStorage["sjpp.savedSchemes"] = JSON.stringify(saved);
  }, [saved]);
  E(() => {
    set(false);
    requestAnimationFrame(() => {
      if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
      else window.scrollTo(0, 0);
    });
  }, [pathname, hash, search]);
  useScrollMotion(pathname + search);
  const links = paths.slice(0, 6).map((p, j) => (
    <NavLink key={p} onClick={() => set(false)} to={p}>
      {t(j === 4 ? "Schemes|പദ്ധതികൾ" : j === 1 ? "About|പരിചയം" : labels[j])}
    </NavLink>
  ));
  const actions = (
    <>
      <Link
        onClick={() => set(false)}
        aria-label={t("Saved schemes|സൂക്ഷിച്ച പദ്ധതികൾ")}
        title={t("Saved schemes|സംരക്ഷിച്ച പദ്ധതികൾ")}
        to="/schemes?saved"
      >
        <Bookmark size={19} />
        {saved.length}
      </Link>
        <Link className="login" onClick={() => set(false)} to="/account">
          <UserRound size={17} />
          {t(labels[8])}
        </Link>

      <button
        className="lang"
        aria-label={ml ? "English" : "മലയാളം"}
        onClick={() => {
          toggleLang();
          set(false);
        }}
      >
        <Languages size={17} />
        {ml ? "English" : "മലയാളം"}
      </button>
    </>
  );
  const brand = (
    <Link className="brand" to="/" aria-label="SJPP Kerala">
      <img src="/sjp-logo.webp?v=key2" width="112" height="56" alt="" />
      {t("Kerala|കേരളം")}
    </Link>
  );
  return (
    <ctx.Provider
      value={{
        lang,
        t,
        setLang,
        toggleLang,
        pick: (o) => o[lang],
        saved,
        save,
      }}
    >
      <div className="utility">
        <Link className="party-title" to="/">SJP PARTY</Link>
        <aside>{actions}</aside>
      </div>
      <header>
        {brand}
        <nav>{links}</nav>
        <Link className="btn desk" to="/membership">
          {t(labels[14])} <ArrowUpRight size={16}/>
        </Link>
        <button className="mobile" aria-label="Menu" onClick={() => set(true)}>
          <Menu />
        </button>
      </header>
      <D.Root open={open} onOpenChange={set}>
        <D.Portal>
          <D.Overlay className="shade" />
          <D.Content className="drawer">
            <D.Title className="menu-title">{brand}</D.Title>
            <D.Close>
              <X />
            </D.Close>
            {links}
            <Link to="/membership">{t(labels[14])}</Link><Link to="/contact">{t(labels[6])}</Link>
            <div className="row">{actions}</div>
          </D.Content>
        </D.Portal>
      </D.Root>
      <main>
        <Routes>
          {paths.map((p, j) => (
            <Route
              key={p}
              path={p}
              element={
                j === 0 ? (
                  <Home />
                ) : (
                  <article key={j}>
                    <small>SJPP · {t("Kerala|കേരളം")}</small>
                    <h1>{t(labels[j])}</h1>
                    {j === 4 ? (
                      <Directory key={search} only={!!search} />
                    ) : [2, 3, 5, 7, 8, 9, 14].includes(j) ? (
                      <><Portal page={j} />{[3,5].includes(j)&&<Content i={j}/>}</>
                    ) : (
                      <Content i={j} />
                    )}
                  </article>
                )
              }
            />
          ))}
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="footer-columns">
          <div>
            {brand}
            <p>{t("Sadharan Janatha Parivar Party, Kerala. An independent organisation, not a government body.|സാധാരണ ജനതാ പരിവാർ പാർട്ടി, കേരളം. സ്വതന്ത്ര സംഘടനയാണ്, സർക്കാർ സ്ഥാപനമല്ല.")}</p>
          </div>
          <div>
            <strong>{t("Services|സേവനങ്ങൾ")}</strong>
            {[2, 3, 4, 5].map(j => <Link key={j} to={paths[j]}>{t(labels[j])}</Link>)}
          </div>
          <div>
            <strong>{t("Quick links|പ്രധാന ലിങ്കുകൾ")}</strong>
            {[14, 8, 1, 13, 6].map(j => <Link key={j} to={paths[j]}>{t(labels[j])}</Link>)}
          </div>
          <div>
            <strong>{t("Get in touch|ബന്ധപ്പെടുക")}</strong>
            <a href="tel:+918075005115"><Phone size={16}/>+91 80750 05115</a>
            <a href={wa(t("Hello SJPP|നമസ്കാരം"))}><MessageCircle size={16}/>WhatsApp</a>
          </div>
        </div>
        <div className="footer-legal">
          <span>© {new Date().getFullYear()} SJPP {t("Kerala|കേരളം")}</span>
          {[10, 11, 12].map(j => <Link key={j} to={paths[j]}>{t(labels[j])}</Link>)}
        </div>
      </footer>
      {i !== 2 && (
        <a
          className="float"
          title="WhatsApp"
          aria-label="WhatsApp"
          href={wa(
            t("Hello SJPP, I need assistance with |നമസ്കാരം, സഹായം വേണം • ") +
              t(i ? labels[i] : labels[2]),
          )}
        >
          <MessageCircle size={29} />
        </a>
      )}
    </ctx.Provider>
  );
}
function Home() {
  const { t } = useSite();
  const [district, choose] = S(10);
  const areas = t(options.district).split(",");
  const [geo, setGeo] = S(null);
  E(() => {
    fetch("/districts.json")
      .then((r) => r.json())
      .then(setGeo)
      .catch(() => {});
  }, []);
  const query =
    t(
      "Hello SJPP, could you tell me about services in |നമസ്കാരം, ലഭ്യമായ സഹായങ്ങൾ അറിയണം. ജില്ല • ",
    ) + areas[district];
  return (
    <>
      <section className="welcome">
        <div className="opening">
          <small>{t("Sadharan Janatha Parivar Party|സാധാരണ ജനതാ പരിവാർ പാർട്ടി")}</small>
          <h1>{t("Work and welfare|തൊഴിലും ക്ഷേമവും")}<br/><em>{t("in Kerala|കേരളത്തിൽ")}</em></h1>
          <p>{t("Join SJP to apply for employment or student support. You can browse government schemes without joining.|തൊഴിൽ, വിദ്യാർത്ഥി സഹായങ്ങൾക്ക് അപേക്ഷിക്കാൻ അംഗമാകുക. സർക്കാർ പദ്ധതികൾ കാണാൻ അംഗത്വം ആവശ്യമില്ല.")}</p>
          <MembershipPrice />
          <div className="row">
            <Link className="btn" to="/membership">{t("Become a member|അംഗമാകുക")} <ArrowUpRight size={19}/></Link>
            <Link className="textlink" to="/schemes">{t("Browse schemes|പദ്ധതികൾ കാണുക")} <ArrowRight size={17}/></Link>
          </div>
        </div>
        <div className="district">
          <div className="place">
            <small>{t("District enquiries|ജില്ലാ സഹായം")}</small>
            <h2>{t("Where do you need help?|ഏത് ജില്ലയിലാണ് സഹായം വേണ്ടത്?")}</h2>
            <p>{t("Choose a district to start a WhatsApp enquiry with SJPP.|എസ്‌ജെപിപിക്ക് വാട്സ്ആപ്പ് സന്ദേശം അയയ്ക്കാൻ ജില്ല തിരഞ്ഞെടുക്കുക.")}</p>
            <select
              value={district}
              aria-label={t("District|ജില്ല")}
              onChange={(e) => choose(+e.target.value)}
            >
              {areas.map((d, i) => (
                <option key={i} value={i}>
                  {d}
                </option>
              ))}
            </select>
            <a href={wa(query)} className="btn">
              <MessageCircle size={18} />
              {t("Ask on WhatsApp|വാട്സ്ആപ്പിൽ ചോദിക്കുക")}
            </a>
          </div>
          {geo && (
            <figure>
              <svg
                viewBox="0 0 270 420"
                aria-label={t("Select a district|ജില്ല തിരഞ്ഞെടുക്കുക")}
              >
                {options.district
                  .split("|")[0]
                  .split(",")
                  .map((d, i) => (
                    <path
                      key={d}
                      role="button"
                      aria-label={areas[i]}
                      aria-pressed={i === district}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (["Enter", " "].includes(e.key)) {
                          e.preventDefault();
                          choose(i);
                        }
                      }}
                      onClick={() => choose(i)}
                      d={geo[d]}
                    >
                      <title>{areas[i]}</title>
                    </path>
                  ))}
              </svg>
              <figcaption>
                <a href="https://www.openstreetmap.org/copyright">
                  © OpenStreetMap contributors
                </a>{" "}
                · <a href="/districts.json">ODbL 1.0</a>
              </figcaption>
            </figure>
          )}
        </div>
      </section>
      <section className="guide">
        <div>
          <small>{t("Service directory|സേവനങ്ങൾ")}</small>
          <h2>{t("How can we help?|എന്ത് സഹായമാണ് വേണ്ടത്?")}</h2>
          <p>{t("Prefer to speak to someone?|നേരിട്ട് സംസാരിക്കണോ?")}</p>
          <a className="textlink" href="tel:+918075005115"><Phone size={17}/> +91 80750 05115</a>
        </div>
        <div className="entries">
          {[
            "Anyone aged 18 or older with an active membership can register for jobs at no extra charge.|18 വയസ്സ് തികഞ്ഞ അംഗങ്ങൾക്ക് അധിക ഫീസില്ലാതെ തൊഴിലിന് രജിസ്റ്റർ ചെയ്യാം.",
            "Ask about school supplies and scholarships. Students under 18 register with guardian approval.|പഠനോപകരണങ്ങളും സ്കോളർഷിപ്പുകളും. 18 വയസ്സിൽ താഴെയുള്ളവർക്ക് രക്ഷിതാവിന്റെ സമ്മതം ആവശ്യമാണ്.",
            "Search by topic or applicant group, then check the rules on the official website.|വിഷയമോ അപേക്ഷകരുടെ വിഭാഗമോ തിരഞ്ഞെടുത്ത് ഔദ്യോഗിക സൈറ്റിൽ നിബന്ധനകൾ പരിശോധിക്കാം.",
            "Request help for a household or offer your time as a volunteer in your district.|കുടുംബത്തിന് സഹായം തേടാം. ജില്ലയിൽ സന്നദ്ധപ്രവർത്തനത്തിന് താൽപര്യമുണ്ടെങ്കിൽ അറിയിക്കാം."
          ].map((line,j)=><Link key={j} to={paths[j+2]}>
             <span>0{j+1}</span><div><h3>{t(labels[j+2])}</h3><p>{t(line)}</p></div><ArrowUpRight/>
          </Link>)}
        </div>
      </section>
      <section className="questions">
        <small>{t("Help centre|സഹായ കേന്ദ്രം")}</small>
        <h2>{t("Frequently asked questions|പതിവ് ചോദ്യങ്ങൾ")}</h2>
        <Content i={13} />
      </section>
    </>
  );
}
function Content({ i }) {
  const { t } = useSite();
  return (
    <div className="prose">

      {t(
        {
          1: "Sadharan Janatha Parivar Party, Kerala|സാധാരണ ജനതാ പരിവാർ പാർട്ടി, കേരളം",
          3: "Support for students under 18|18 വയസ്സിൽ താഴെയുള്ള വിദ്യാർത്ഥികൾക്കുള്ള സഹായം",
          5: "Tell us which district you live in and what help you need. We can check what is available locally.|നിങ്ങളുടെ ജില്ലയും ആവശ്യമുള്ള സഹായവും അറിയിക്കുക. പ്രദേശത്ത് എന്ത് സഹായം ലഭ്യമാണെന്ന് പരിശോധിക്കാം.",
          6: "Kerala, India · WhatsApp +91 8075005115|കേരളം, ഇന്ത്യ · വാട്സ്ആപ്പ് +91 8075005115",
          10: "We store membership details, guardian contacts where applicable, payment references, applications and optional résumés for review by authorised staff. Your ID card omits contact details and birth date. Contact the office about corrections or deletion. Bookmarks and language stay on your device.|അംഗത്വ വിവരങ്ങൾ, രക്ഷിതാവിന്റെ ഫോൺ നമ്പർ, രസീത് നമ്പർ, അപേക്ഷകൾ, ബയോഡാറ്റ എന്നിവ അംഗീകൃത ഉദ്യോഗസ്ഥർക്ക് പരിശോധിക്കാൻ സൂക്ഷിക്കുന്നു. ഐഡി കാർഡിൽ ഫോൺ നമ്പറും ജനനത്തീയതിയും ഉണ്ടാകില്ല. തിരുത്താനോ നീക്കാനോ ഓഫീസിനെ ബന്ധപ്പെടുക.",
          11: "Membership requires payment of the fee shown when applying. Under-18 applicants need guardian approval. Active members aged 18 or older can register for jobs at no extra charge. Registration does not guarantee employment. Never send passwords or payments over chat.|അപേക്ഷിക്കുമ്പോൾ കാണിക്കുന്ന ഫീസ് അടയ്ക്കണം. 18 വയസ്സിൽ താഴെയുള്ളവർക്ക് രക്ഷിതാവിന്റെ സമ്മതം വേണം. 18 വയസ്സ് തികഞ്ഞ അംഗങ്ങൾക്ക് തൊഴിൽ രജിസ്ട്രേഷൻ സൗജന്യമാണ്. ജോലി ഉറപ്പില്ല. ചാറ്റിൽ പണമോ പാസ്‌വേഡോ അയക്കരുത്.",
          12: "SJPP is an independent organisation and is not a government body. Scheme information is guidance only. Apply through official channels and confirm current rules with the relevant authority.|എസ്‌ജെപിപി സ്വതന്ത്ര സംഘടനയാണ്, സർക്കാർ സ്ഥാപനമല്ല. പദ്ധതി വിവരങ്ങൾ മാർഗനിർദേശത്തിന് മാത്രം. അധികാരികളുമായി വ്യവസ്ഥകൾ പരിശോധിച്ച് ഔദ്യോഗികമായി അപേക്ഷിക്കുക.",
          15: "404 · Page not found · പേജ് കണ്ടെത്തിയില്ല",
        }[i] || "",
      )}
      {i === 1 && (
        <>
          <h2>{t("What SJPP does|എസ്‌ജെപിപിയുടെ പ്രവർത്തനം")}</h2>
          <p>{t("We take employment registrations and answer questions about student support and local volunteering. If you’re looking for a government benefit, our directory links to the department that handles it.|തൊഴിൽ രജിസ്ട്രേഷനും വിദ്യാർത്ഥികൾക്കുള്ള സഹായം, സന്നദ്ധപ്രവർത്തനം എന്നിവയെക്കുറിച്ചുള്ള അന്വേഷണങ്ങളും ഇവിടെ നടത്താം. സർക്കാർ ആനുകൂല്യങ്ങൾക്കായി ബന്ധപ്പെട്ട വകുപ്പിന്റെ വെബ്സൈറ്റ് പദ്ധതികളുടെ പട്ടികയിൽ ലഭിക്കും.")}</p>
          <p>{t("SJPP is an independent political party. Employers decide whom to hire. Government departments decide who qualifies for benefits.|എസ്‌ജെപിപി ഒരു സ്വതന്ത്ര രാഷ്ട്രീയ പാർട്ടിയാണ്. നിയമനം തൊഴിലുടമയും ആനുകൂല്യങ്ങൾക്കുള്ള അർഹത ബന്ധപ്പെട്ട സർക്കാർ വകുപ്പും തീരുമാനിക്കുന്നു.")}</p>
          <Link className="textlink" to="/contact">{t(labels[6])} <ArrowRight size={18}/></Link>
        </>
      )}
      {[3, 5].includes(i) && (
        <>
          <h3>{t("Planned support|ആസൂത്രണം ചെയ്ത സഹായങ്ങൾ")}</h3>
          <ul>
            {t(
              i === 3
                ? "Educational support,School supplies,Scholarship awareness,Career counselling,Digital literacy,Academic mentoring|പഠനസഹായം,പഠനോപകരണങ്ങൾ,സ്കോളർഷിപ്പ് ബോധവത്കരണം,കരിയർ മാർഗനിർദേശം,ഡിജിറ്റൽ സാക്ഷരത,പഠന മാർഗനിർദേശം"
                : "Food distribution,Medical coordination,Blood donation awareness,Senior support,Disaster relief,Volunteering,School kits,Disability support,Community cleanups,Digital help,Clothing drives,Family welfare guidance|ഭക്ഷണ വിതരണം,ചികിത്സാ സഹായം,രക്തദാന ബോധവത്കരണം,വയോജന സഹായം,ദുരിതാശ്വാസം,സന്നദ്ധ സേവനം,പഠനോപകരണങ്ങൾ,ഭിന്നശേഷി സഹായം,ശുചീകരണം,ഡിജിറ്റൽ സഹായം,വസ്ത്ര വിതരണം,കുടുംബക്ഷേമം",
            )
              .split(",")
              .map((a) => (
                <li key={a}>{a}</li>
              ))}
          </ul>

        </>
      )}
      {i === 6 && (
        <>
          <p>
            {t(
              "Include your district and your question. Leave out passwords and ID numbers. You can review your message before sending it.|ജില്ലയും ചോദ്യവും ചുരുക്കി എഴുതുക. പാസ്‌വേഡോ തിരിച്ചറിയൽ നമ്പറോ ചേർക്കരുത്. അയയ്ക്കുന്നതിന് മുമ്പ് സന്ദേശം പരിശോധിക്കാം.",
            )}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              location.href = wa(
                String(new FormData(e.currentTarget).get("message")),
              );
            }}
          >
            <textarea
              required
              name="message"
              placeholder={t("Your enquiry|ചോദ്യം")}
            />
            <button className="btn">
              {t("Continue on WhatsApp|വാട്സ്ആപ്പിൽ തുടരുക")}
            </button>
          </form>
        </>
      )}
      {i === 13 &&
        [
          "What is the registration fee?|രജിസ്ട്രേഷൻ ഫീസ് എത്രയാണ്?",
          "Who can register?|ആർക്ക് രജിസ്റ്റർ ചെയ്യാം?",
          "Is a job guaranteed?|ജോലി ഉറപ്പാണോ?",
          "How do I check status?|നില എങ്ങനെ അറിയാം?",
        ].map((q, j) => (
          <details key={q}>
            <summary>{t(q)}</summary>
            {t(
              [
                "Employment registration is free for active adult members. The current membership fee is shown on the membership page.|പ്രായപൂർത്തിയായ അംഗങ്ങൾക്ക് തൊഴിൽ രജിസ്ട്രേഷൻ സൗജന്യമാണ്. അംഗത്വ ഫീസ് അംഗത്വ പേജിൽ കാണാം.",
                "Anyone aged 18 or older can apply for adult membership. Students under 18 need guardian approval.|18 വയസ്സ് തികഞ്ഞവർക്ക് മുതിർന്നവരുടെ അംഗത്വം ലഭിക്കും. വിദ്യാർത്ഥികൾക്ക് 18 വയസ്സിൽ താഴെയാണെങ്കിൽ രക്ഷിതാവിന്റെ സമ്മതം വേണം.",
                "No. Placement depends on vacancies.|ഇല്ല. നിയമനം ഒഴിവുകളെ ആശ്രയിക്കും.",
                "Open My account to check payment approval and service requests.|അംഗത്വവും അപേക്ഷയുടെ നിലയും എന്റെ അക്കൗണ്ടിൽ പരിശോധിക്കുക.",
              ][j],
            )}
          </details>
        ))}
      {i === 15 && <Link to="/">Home · ഹോം</Link>}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <LanguageProvider />
  </BrowserRouter>,
);
