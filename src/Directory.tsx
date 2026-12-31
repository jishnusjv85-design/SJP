import React, { useState as S } from "react";
import { useSite, wa } from "./routes";
import { Bookmark, Share2, X } from "lucide-react";
import * as D from "@radix-ui/react-dialog";
const cats =
  "All categories,Business loans,Women’s empowerment,Agriculture,Education,Scholarships,Housing,Healthcare,Employment,Insurance,Pension,Senior citizens,Disability,Small business,Self-employment,Rural development,Social welfare,Financial inclusion,Renewable energy|എല്ലാ വിഭാഗങ്ങളും,ബിസിനസ് വായ്പ,വനിതാ ശാക്തീകരണം,കൃഷി,വിദ്യാഭ്യാസം,സ്കോളർഷിപ്പ്,ഭവനം,ആരോഗ്യം,തൊഴിൽ,ഇൻഷുറൻസ്,പെൻഷൻ,വയോജനങ്ങൾ,ഭിന്നശേഷി,ചെറുകിട സംരംഭം,സ്വയംതൊഴിൽ,ഗ്രാമവികസനം,സാമൂഹ്യക്ഷേമം,സാമ്പത്തിക ഉൾപ്പെടുത്തൽ,പുനരുപയോഗ ഊർജം";
const tags =
  "All applicants,Student,Farmer,Woman,Senior citizen,Person with disability,Youth,Self-help group,Micro enterprise,Urban,Rural,Low income,Informal worker|എല്ലാവരും,വിദ്യാർത്ഥി,കർഷകൻ,വനിത,മുതിർന്ന പൗരൻ,ഭിന്നശേഷിക്കാർ,യുവജനങ്ങൾ,സ്വയംസഹായ സംഘം,സൂക്ഷ്മ സംരംഭം,നഗരം,ഗ്രാമം,കുറഞ്ഞ വരുമാനം,അസംഘടിത തൊഴിലാളി";
const data =
  `PMMY;Business credit for micro enterprises|സൂക്ഷ്മ സംരംഭങ്ങൾക്ക് വായ്പ;1 13 14;8;financialservices;1
Stand-Up India;Greenfield business loans for women or SC/ST founders. Confirm availability first.|വനിതകൾക്കും പട്ടികജാതി വർഗക്കാർക്കും പുതിയ സംരംഭത്തിന് വായ്പ. ലഭ്യത പരിശോധിക്കുക.;1 2;3;financialservices;4
PMEGP;Credit-linked subsidy for eligible new enterprises|പുതിയ സംരംഭങ്ങൾക്ക് വായ്പയുമായി ബന്ധിപ്പിച്ച സബ്സിഡി;8 14;6 8;msme;2
PM-KISAN;Income support for eligible landholding farmer families|ഭൂമിയുള്ള അർഹരായ കർഷക കുടുംബങ്ങൾക്ക് വരുമാന സഹായം;3;2 10;pmkisan;3
Kisan Credit Card;Farm credit for cultivation and allied activities|കൃഷിക്കും അനുബന്ധ പ്രവർത്തനങ്ങൾക്കും വായ്പ;3 17;2;financialservices;3
PM Vishwakarma;Training and tools for traditional artisans in listed trades|പട്ടികയിലുള്ള പരമ്പരാഗത കരകൗശല തൊഴിലാളികൾക്ക് പരിശീലനവും ഉപകരണങ്ങളും;8 14;12;pmvishwakarma;1
PM SVANidhi;Working capital for eligible street vendors|തെരുവ് കച്ചവടക്കാർക്ക് പ്രവർത്തന മൂലധനം;1 13;9 12;mohua;0
PMAY-Urban;Housing assistance for eligible urban households|നഗര കുടുംബങ്ങൾക്ക് ഭവന സഹായം;6;9 11;pmay-urban;4
PMAY-Gramin;Housing support for rural families without adequate housing|അടച്ചുറപ്പുള്ള വീടില്ലാത്ത ഗ്രാമീണ കുടുംബങ്ങൾക്ക് ഭവന സഹായം;6 15;10 11;pmayg.dord;3
Ayushman Bharat PM-JAY;Hospital care cover for eligible beneficiaries at empanelled hospitals|അംഗീകൃത ആശുപത്രികളിൽ അർഹർക്ക് ചികിത്സാ പരിരക്ഷ;7 11;4 11;nha;6
PM Ujjwala Yojana;LPG connections for eligible women in households without LPG|എൽപിജി ഇല്ലാത്ത അർഹ കുടുംബങ്ങളിലെ വനിതകൾക്ക് കണക്ഷൻ;2 16;3 11;www.pmuy;6
Atal Pension Yojana;Contributory retirement pension for eligible account holders|അർഹരായ അക്കൗണ്ട് ഉടമകൾക്ക് അംശദായ പെൻഷൻ;10;12;financialservices;4
PM Suraksha Bima Yojana;Accident insurance including specified disability benefits for enrolled account holders|അംഗങ്ങൾക്ക് അപകടവും നിർദിഷ്ട വൈകല്യങ്ങളും ഉൾപ്പെടുന്ന ഇൻഷുറൻസ്;9 12;12 5;financialservices;2
PM Jeevan Jyoti Bima Yojana;Renewable life insurance for eligible bank or post office account holders|ബാങ്ക് അല്ലെങ്കിൽ പോസ്റ്റ് ഓഫീസ് അക്കൗണ്ടുള്ളവർക്ക് ലൈഫ് ഇൻഷുറൻസ്;9;12;financialservices;0
Sukanya Samriddhi Yojana;Savings account for a girl child opened by a guardian|പെൺകുട്ടിക്കായി രക്ഷിതാവ് തുറക്കുന്ന സമ്പാദ്യ അക്കൗണ്ട്;2 17;3;indiapost;5
National Scholarship Portal;Scholarship applications for students meeting individual award criteria|നിബന്ധനകൾ പാലിക്കുന്ന വിദ്യാർത്ഥികൾക്ക് സ്കോളർഷിപ്പ് അപേക്ഷകൾ;4 5;1;scholarships;5
DAY-NRLM;Livelihood support through rural women’s groups|ഗ്രാമീണ വനിതാ കൂട്ടായ്മകളിലൂടെ ഉപജീവന സഹായം;2 15;3 7 10;rural;3
SHG Bank Loan;Bank credit for qualifying self-help groups|അർഹമായ സ്വയംസഹായ സംഘങ്ങൾക്ക് ബാങ്ക് വായ്പ;1 17;7;rural;1
PM Surya Ghar;Rooftop solar assistance for eligible residential electricity consumers|ഗാർഹിക വൈദ്യുതി ഉപഭോക്താക്കൾക്ക് സൗരോർജ സഹായം;18;9 10;pmsuryaghar;2
PM Kaushal Vikas Yojana;Skills training for eligible job seekers|തൊഴിലന്വേഷകർക്ക് നൈപുണ്യ പരിശീലനം;4 8;6;msde;2
Startup India;Recognition and business resources for qualifying startups|യോഗ്യതയുള്ള സ്റ്റാർട്ടപ്പുകൾക്ക് അംഗീകാരവും മാർഗനിർദേശവും;13 14;8;www.startupindia;4
PM Jan Dhan Yojana;Basic banking access for people without a bank account|ബാങ്ക് അക്കൗണ്ട് ഇല്ലാത്തവർക്ക് അടിസ്ഥാന ബാങ്കിങ്;17;11 12;pmjdy;0`
    .split("\n")
    .map((r) => r.split(";"));
export function Directory({ only }) {
  const { t, saved, save } = useSite(),
    [q, Q] = S(""),
    [c, C] = S("0"),
    [a, A] = S("0");
  const filter = (s, v, set) => (
    <select
      aria-label={t(s).split(",")[0]}
      value={v}
      onChange={(e) => set(e.target.value)}
    >
      {t(s)
        .split(",")
        .map((x, i) => (
          <option value={i} key={i}>
            {x}
          </option>
        ))}
    </select>
  );
  const cards = data
    .map(([name, desc, cat, tag, domain, img], i) => {
      if (
        (only && !saved.includes(i)) ||
        !(name + desc).toLowerCase().includes(q.trim().toLowerCase()) ||
        (+c && !cat.split(" ").includes(c)) ||
        (+a && !tag.split(" ").includes(a))
      )
        return null;
      const url =
        "https://" + domain + (domain.endsWith(".in") ? "" : ".gov.in");
      const category = t(cats).split(",")[Number(cat.split(" ")[0])];
      return (
        <div className="card" key={name}>
          <small>{category}</small>
          <h3>{name}</h3>
          <p>{t(desc)}</p>
          <div className="row">
            <D.Root>
              <D.Trigger>
                <u>{t("Details|വിവരങ്ങൾ")}</u>
              </D.Trigger>
              <D.Portal>
                <D.Overlay className="shade" />
                <D.Content className="dialog">
                  <D.Close>
                    <X />
                  </D.Close>
                  <D.Title>{name}</D.Title>
                  <D.Description>
                    {t("Central scheme guidance|കേന്ദ്ര പദ്ധതി മാർഗനിർദേശം")}
                  </D.Description>
                  <small>{category}</small>
                  <p>{t(desc)}</p>
                  <p>{t("Check the eligibility rules, required documents and closing date on the official portal. Save your reference number after applying.|അർഹത, ആവശ്യമായ രേഖകൾ, അവസാന തീയതി എന്നിവ ഔദ്യോഗിക സൈറ്റിൽ പരിശോധിക്കുക. അപേക്ഷിച്ചതിനുശേഷം റഫറൻസ് നമ്പർ സൂക്ഷിക്കുക.")}</p>
                  <p>{new URL(url).hostname}</p>
                  <div className="row">
                    <a className="btn" href={url} target="_blank">
                      {t("Official portal|ഔദ്യോഗിക പോർട്ടൽ")}
                    </a>
                    <a href="https://www.myscheme.gov.in/" target="_blank">
                      {t("Find application instructions|അപേക്ഷാ നിർദേശങ്ങൾ")}
                    </a>
                  </div>
                  <div className="row tools">
                    <button onClick={() => window.print()}>
                      {t("Print guide|പ്രിന്റ് ചെയ്യുക")}
                    </button>
                    <a
                      href={wa(
                        t(
                          "I would like to report an update to |മാറ്റം അറിയിക്കാനുണ്ട് • ",
                        ) + name,
                      )}
                    >
                      {t("Report outdated information|തിരുത്തൽ അറിയിക്കുക")}
                    </a>
                  </div>
                </D.Content>
              </D.Portal>
            </D.Root>
            <button
              aria-label={t("Save|സൂക്ഷിക്കുക")}
              aria-pressed={saved.includes(i)}
              onClick={() =>
                save(
                  saved.includes(i)
                    ? saved.filter((x) => x !== i)
                    : [...saved, i],
                )
              }
            >
              <Bookmark fill={saved.includes(i) ? "currentColor" : "none"} />
            </button>
            <a
              href={
                "https://wa.me/?text=" +
                encodeURIComponent(name + " " + t(desc) + " " + url)
              }
              aria-label="WhatsApp"
            >
              <Share2 />
            </a>
          </div>
        </div>
      );
    })
    .filter(Boolean);
  return (
    <>
      {only ? (
        <LinkBack />
      ) : (
        <a href="?saved">
          {t("Saved schemes|സൂക്ഷിച്ച പദ്ധതികൾ")} ({saved.length})
        </a>
      )}
      <p>
        {t(
          "Guidance only. Check current eligibility and application windows with the official provider.|മാർഗനിർദേശം മാത്രം. നിലവിലെ യോഗ്യതയും അപേക്ഷാ സമയവും ഔദ്യോഗികമായി പരിശോധിക്കുക.",
        )}
      </p>
      <div className="finder">
        <h3>{t("Search the directory|പദ്ധതികൾ തിരയുക")}</h3>
        <input
          type="search"
          placeholder={t("Search schemes|പദ്ധതികൾ തിരയുക")}
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
        <div className="fields">
          {filter(cats, c, C)}
          {filter(tags, a, A)}
        </div>
        <div className="row">
          <strong>
            {cards.length} {t("results|ഫലങ്ങൾ")}
          </strong>
          <button
            onClick={() => {
              Q("");
              C("0");
              A("0");
            }}
          >
            <u>{t("Clear filters|ഫിൽട്ടറുകൾ നീക്കുക")}</u>
          </button>
        </div>
      </div>
      {cards.length ? (
        <div className="cards">{cards}</div>
      ) : (
        t("No matching schemes.|പദ്ധതികൾ കണ്ടെത്തിയില്ല.")
      )}
    </>
  );
}
function LinkBack() {
  const { t } = useSite();
  return <a href="/schemes">{t("Browse all schemes|എല്ലാ പദ്ധതികളും കാണുക")}</a>;
}
