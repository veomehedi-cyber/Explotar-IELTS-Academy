import Link from "next/link";
import { Icon, type IconName } from "@/components/Icons";
import SectionHead from "@/components/SectionHead";
import { SITE } from "@/lib/data/site";
import { NOTICES } from "@/lib/data/notices";
import { TECHNOLOGIES } from "@/lib/data/technologies";
import { BN_ORD, SEMESTERS, INDUSTRIAL_SEMESTER } from "@/lib/data/academic";
import { JOB_SOURCES } from "@/lib/data/career";
import { bnDay, bnMonth, bnNum } from "@/lib/bn";

const QUICK: { href: string; label: string; icon: IconName; hl?: boolean }[] = [
  { href: "/results", label: "মিডটার্ম রেজাল্ট", icon: "result", hl: true },
  { href: "/notices", label: "নোটিশ বোর্ড", icon: "notice" },
  { href: "/syllabus", label: "মিডটার্ম সিলেবাস", icon: "syllabus" },
  { href: "/teachers", label: "শিক্ষকমণ্ডলী", icon: "teachers" },
  { href: "/career", label: "ক্যারিয়ার ও চাকরি", icon: "career" },
  { href: "/hostel", label: "হোস্টেল", icon: "hostel" },
];

const WHY: { icon: IconName; title: string; text: string }[] = [
  { icon: "lab", title: "হাতে-কলমে শিক্ষা", text: "প্রতিটি টেকনোলজির জন্য আলাদা ল্যাব ও ওয়ার্কশপে ব্যবহারিক প্রশিক্ষণ।" },
  { icon: "teachers", title: "অভিজ্ঞ শিক্ষকমণ্ডলী", text: "প্রকৌশল পটভূমির প্রশিক্ষিত ও নিবেদিত শিক্ষকরা পাঠদান করেন।" },
  { icon: "scholarship", title: "স্বল্প খরচ ও উপবৃত্তি", text: "সরকারি প্রতিষ্ঠান হওয়ায় কম খরচে পড়াশোনা, সাথে উপবৃত্তির সুযোগ।" },
  { icon: "career", title: "উজ্জ্বল ক্যারিয়ার", text: "সরকারি ও বেসরকারি খাতে চাকরি এবং উচ্চশিক্ষার পথ খোলা।" },
];

export default function Home() {
  return (
    <>
      {/* ===== হিরো ===== */}
      <section className="hero" aria-label="পরিচিতি">
        <div className="hero-photo" role="img" aria-label="বগুড়া পলিটেকনিক ইনস্টিটিউটের একাডেমিক ও প্রশাসনিক ভবন" />
        <div className="hero-shade" />
        <div className="hero-grid" />
        <div className="wrap">
          <div className="hero-in">
            <div className="motto"><i />{SITE.motto.join(" · ")}</div>
            <h1>{SITE.nameBn}</h1>
            <div className="en">{SITE.nameEn.toUpperCase()}</div>
            <p>দেশের অন্যতম বৃহৎ সরকারি কারিগরি শিক্ষাপ্রতিষ্ঠান। চার বছর মেয়াদি ডিপ্লোমা শিক্ষার মাধ্যমে আমরা দক্ষ, দায়িত্বশীল ও আত্মনির্ভর প্রকৌশলী গড়ে তুলি।</p>
            <div className="cta">
              <Link href="/admission" className="btn btn-gold">ভর্তি সংক্রান্ত তথ্য <Icon name="arrow" size="sm" /></Link>
              <Link href="/technologies" className="btn btn-ghost">টেকনোলজিসমূহ</Link>
            </div>
          </div>
        </div>
        <div className="callout"><span>একাডেমিক ও প্রশাসনিক ভবন</span></div>
      </section>

      {/* ===== দ্রুত লিংক ===== */}
      <div className="quick">
        <div className="wrap">
          <nav className="quick-grid" aria-label="দ্রুত লিংক">
            {QUICK.map((q, i) => (
              <Link key={q.href} href={q.href} className={q.hl ? "hl" : ""}>
                <span className="num">{String(i + 1).padStart(2, "0")}</span>
                <Icon name={q.icon} />
                {q.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* ===== নোটিশ + রেজাল্ট ===== */}
      <section>
        <div className="wrap grid-2">
          <div className="card marks">
            <SectionHead index="01" label="NOTICE BOARD" title="সর্বশেষ নোটিশ" aside={<Link href="/notices" className="btn btn-line">সকল নোটিশ</Link>} />
            <div>
              {NOTICES.slice(0, 5).map((n) => (
                <div className="notice" key={n.id}>
                  <div className="date"><b>{bnDay(n.date)}</b><small>{bnMonth(n.date)}</small></div>
                  <div>
                    <h4>{n.title} {n.isNew ? <span className="badge badge-new">নতুন</span> : null}</h4>
                    <div className="meta"><span className="badge badge-cat">{n.category}</span>{n.office}</div>
                  </div>
                  <a className="dl" href="#" aria-label={`${n.title} ডাউনলোড`}><Icon name="download" size="sm" />PDF</a>
                </div>
              ))}
            </div>
          </div>

          <div className="result-box">
            <div className="rb-head">
              <span className="mono">RESULT · MIDTERM</span>
              <Icon name="result" size="lg" />
            </div>
            <h3>মিডটার্ম পরীক্ষার ফলাফল</h3>
            <p>রোল নম্বর আর পর্ব দিয়ে নিজের মিডটার্ম পরীক্ষার বিষয়ভিত্তিক নম্বর দেখুন।</p>
            <form action="/results" method="get" className="rb-form">
              <div className="field">
                <label htmlFor="h-roll">ROLL<b>রোল নম্বর</b></label>
                <input id="h-roll" name="roll" className="input" inputMode="numeric" placeholder="যেমন ১০০০০১" required />
              </div>
              <div className="field">
                <label htmlFor="h-sem">SEMESTER<b>পর্ব</b></label>
                <select id="h-sem" name="semester" className="select" defaultValue="4">
                  {SEMESTERS.map((s) => <option key={s} value={s}>{BN_ORD[s]} পর্ব</option>)}
                </select>
              </div>
              <button className="btn btn-gold" type="submit">ফলাফল দেখুন <Icon name="arrow" size="sm" /></button>
            </form>
            <Link href="/syllabus" className="rb-link"><Icon name="syllabus" size="md" />মিডটার্ম সিলেবাস দেখুন</Link>
          </div>
        </div>
      </section>

      {/* ===== কেন এখানে ===== */}
      <section className="band">
        <div className="wrap">
          <SectionHead index="02" label="WHY BPI" title="কেন বগুড়া পলিটেকনিক ইনস্টিটিউট" aside="ভর্তির আগে যা জানা প্রয়োজন" />
          <div className="grid-4">
            {WHY.map((w) => (
              <div className="card feat" key={w.title}>
                <Icon name={w.icon} size="lg" />
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </div>
            ))}
          </div>
          <ol className="steps">
            {[
              ["যোগ্যতা যাচাই", "এসএসসি বা সমমান পরীক্ষায় উত্তীর্ণ"],
              ["অনলাইনে আবেদন", "বিটিইবির ভর্তি পোর্টালের মাধ্যমে"],
              ["মেধাতালিকা", "ফলাফল দেখে টেকনোলজি নির্ধারণ"],
              ["ভর্তি সম্পন্ন", "কাগজপত্র জমা ও ফি পরিশোধ"],
            ].map(([t, d], i) => (
              <li key={t}><b>{bnNum(i + 1)}</b><h4>{t}</h4><p>{d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== টেকনোলজি ===== */}
      <section>
        <div className="wrap">
          <SectionHead index="03" label="TECHNOLOGIES" title="আমাদের টেকনোলজিসমূহ" aside="চার বছর মেয়াদি ডিপ্লোমা কোর্স। প্রতিটির পাঠ্যক্রম, ল্যাব ও ক্যারিয়ারের তথ্য আলাদা পাতায়।" />
          <div className="grid-3">
            {TECHNOLOGIES.map((t, i) => (
              <Link href={`/technologies/${t.slug}`} key={t.slug} className="card marks card-link tech-card">
                <div className="tc-top">
                  <span className="tc-icon"><Icon name={t.icon} /></span>
                  <span className="code">{String(i + 1).padStart(2, "0")} / {t.code}</span>
                </div>
                <h3>{t.name}</h3>
                <p>{t.short}</p>
                <span className="more">বিস্তারিত <Icon name="arrow" size="sm" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== পর্বের স্কেল ===== */}
      <section className="band">
        <div className="wrap">
          <SectionHead index="04" label="ACADEMIC SCALE" title="৮ পর্ব, ৪ বছর" aside={<Link href="/academic" className="btn btn-line">পর্বভিত্তিক বিষয় দেখুন</Link>} />
          <div className="ruler">
            {SEMESTERS.map((s) => (
              <Link href={`/academic?semester=${s}`} key={s} className={`ruler-seg${s === INDUSTRIAL_SEMESTER ? " ia" : ""}`}>
                <span className="tick" />
                <b>{BN_ORD[s]}</b>
                <small>{s === INDUSTRIAL_SEMESTER ? "ইন্ডাস্ট্রিয়াল অ্যাটাচমেন্ট" : `পর্ব · বছর ${bnNum(Math.ceil(s / 2))}`}</small>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== ক্যারিয়ার ===== */}
      <section className="band-dark">
        <div className="wrap">
          <SectionHead index="05" label="CAREER & PLACEMENT" title="ডিপ্লোমা শেষে কোন পথে" aside="টেকনোলজি অনুযায়ী চাকরির সুযোগ, সার্কুলারের উৎস ও উচ্চশিক্ষা" />
          <div className="grid-3">
            {TECHNOLOGIES.slice(0, 3).map((t) => (
              <div className="career-card" key={t.slug}>
                <h3><Icon name={t.icon} size="md" />{t.name}</h3>
                <ul>{t.careers.map((c) => <li key={c.title}>{c.title}<small>{c.sector}</small></li>)}</ul>
              </div>
            ))}
          </div>
          <div className="sources">
            <h3>চাকরির সার্কুলার কোথায় পাবেন</h3>
            <div className="grid-4">
              {JOB_SOURCES.slice(0, 4).map((j) => (
                <a key={j.name} href={j.url} target="_blank" rel="noopener noreferrer" className="source">
                  <span className="mono">{j.tag}</span>
                  <b>{j.name}</b>
                  <small>{j.host}</small>
                </a>
              ))}
            </div>
          </div>
          <div style={{ marginTop: 28 }}><Link href="/career" className="btn btn-gold">সব টেকনোলজির ক্যারিয়ার গাইড <Icon name="arrow" size="sm" /></Link></div>
        </div>
      </section>

      {/* ===== যোগাযোগ ===== */}
      <section>
        <div className="wrap grid-2">
          <div className="map-frame card marks">
            <iframe
              title="বগুড়া পলিটেকনিক ইনস্টিটিউটের অবস্থান"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&z=15&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div>
            <SectionHead index="06" label="LOCATION" title="আমাদের ঠিকানা" />
            <div className="contact-list">
              <div><Icon name="pin" /><span><small>ঠিকানা</small><b>{SITE.address}</b></span></div>
              <div><Icon name="phone" /><span><small>ফোন</small><b>{SITE.phone}</b></span></div>
              <div><Icon name="mail" /><span><small>ইমেইল</small><b>{SITE.email}</b></span></div>
              <div><Icon name="clock" /><span><small>অফিস সময়</small><b>{SITE.officeHours}</b></span></div>
            </div>
            <Link href="/contact" className="btn btn-line" style={{ marginTop: 20 }}>যোগাযোগ ও সাধারণ জিজ্ঞাসা</Link>
          </div>
        </div>
      </section>
    </>
  );
}
