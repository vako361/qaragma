import Link from "next/link";
import { RoleSelector } from "@/components/role-selector";
import { SiteFooter } from "@/components/site-footer";

const missions = [
  {
    number: "01",
    tag: "PDF + ტექსტი",
    title: "ძველი ქართულიდან თანამედროვე ქართულზე",
    description:
      "ატვირთე ძველი ქართული PDF ან ჩასვი ტექსტი: ქარაგმები, არქაული ასოები, ზმნისწინები და კლასიკური ლექსიკა ბუნებრივ თანამედროვე ქართულად გადაიქცევა.",
    count: "197 სიტყვა · 5 ფენა",
    href: "/translator",
    demo: "translation",
  },
  {
    number: "02",
    tag: "ლექსიკა",
    title: "ბასტიონი: ბარბარიზმების დაცვა",
    description:
      "ესროლე ბარბარიზმებს, დაიცავი ადაპტირებული ნასესხობები და სწორი ქართული ფორმები რეალურ დროში აღადგინე.",
    count: "6 ბარბარიზმი · 3 ნასესხობა",
    href: "/arcade",
    demo: "types",
  },
  {
    number: "03",
    tag: "სინტაქსი",
    title: "მისია 2: სინტაქსური არქიტექტორი",
    description:
      "120 სიტყვათწყობის კომბინაცია: გადაადგილე სიტყვები და იპოვე ადგილი, სადაც ლოგიკური მახვილი ჟღერს ყველაზე ზუსტად.",
    count: "120 კომბინაცია",
    href: "/lab",
    demo: "words",
  },
  {
    number: "04",
    tag: "ლექსიკა",
    title: "მისია 3: სიტყვის სანქცირება",
    description:
      "ნეოლოგიზმები და ნასესხობები: როგორც რედაქტორი, გადაწყვიტე, რომელი სიტყვა იმსახურებს ადგილს ქართულ ენაში.",
    count: "8 შემთხვევა",
    href: "/decoder",
    demo: "types",
  },
  {
    number: "05",
    tag: "არქივი",
    title: "დაკარგული ასოები და ქარაგმები",
    description:
      "გაიცანი ხუთი ისტორიული ასო და გადააქციე თანამედროვე ფორმები ხელნაწერულ ქარაგმებად, ნაბიჯ-ნაბიჯ განმარტებით.",
    count: "5 ასო · 7 ქარაგმა",
    href: "/archive",
    demo: "letters",
  },
] as const;

function TranslationPreview() {
  return (
    <div className="word-preview">
      <div className="preview-header">
        <span className="mono-label">OLD_GEORGIAN.TRANSLATE</span>
        <span className="live-badge"><i />ლოკალური PDF</span>
      </div>
      <div className="word-title">
        <span>ქარაგმიანი წყარო</span>
        <strong>ღ~ი ჩ~ნ თანა არს</strong>
      </div>
      <div className="morphemes">
        {[
          ["ღ~ი", "ქარაგმა", "prefix"],
          ["ჩ~ნ", "ქარაგმა", "root"],
          ["თანა", "ლექსიკა", "suffix"],
        ].map(([text, label, style]) => (
          <div className="morpheme" key={label}>
            <span className={`morpheme-tile ${style}`}>{text}</span>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="phonemes">
        <span className="mono-label">MODERN KA</span>
        <div className="phoneme-row">
          {Array.from("ღმერთი").map((letter, index) => (
            <div className="phoneme" key={index}>
              <span>{letter}</span>
              <small>{String(index + 1).padStart(2, "0")}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="meaning">
        <span className="mono-label">TRANSLATION</span>
        <p>ღმერთი ჩვენთან არის — PDF ტექსტი იშლება, ფენებად ითარგმნება და ჩამოსატვირთ დოკუმენტად იქმნება.</p>
      </div>
    </div>
  );
}

function MissionDemo({ demo }: { demo: (typeof missions)[number]["demo"] }) {
  if (demo === "translation") {
    return <div className="demo-strip demo-translation"><span>ღ~ი</span><span>→</span><strong>ღმერთი</strong><small>PDF</small></div>;
  }
  if (demo === "letters") {
    return <div className="demo-strip demo-letters"><span>ჲ</span><span>ჱ</span><span>ჳ</span><span>ჴ</span><span>ჵ</span></div>;
  }
  if (demo === "words") {
    return <div className="demo-strip demo-words"><span>მამამ</span><span>დაგვიანებული</span><span>პასუხი</span></div>;
  }
  return <div className="demo-strip demo-types"><span>ნეოლოგიზმი</span><span>ნასესხობა</span></div>;
}

export default function Home() {
  return (
    <>
      <main>
        <section className="hero container">
          <div className="hero-text">
            <div className="hero-badge"><i />ქართული ენის ინტერაქტიული რესურსი</div>
            <h1>ძველი ქართული, <span>თანამედროვე ხმით</span></h1>
            <p className="hero-description">PDF-იდან ქარაგმებისა და არქაული ორთოგრაფიის აღმოჩენიდან თანამედროვე ქართულ დოკუმენტამდე — ქარაგმა აერთიანებს ტექსტის თარგმნას, ანოტაციებს და ენის ინტერაქტიულ ლაბორატორიას.</p>
            <RoleSelector />
            <div className="hero-actions">
              <Link className="button button-primary" href="/translator" prefetch={false}>PDF და ტექსტის თარგმნა <span aria-hidden="true">→</span></Link>
              <Link className="button button-secondary" href="/lab" prefetch={false}>ლაბორატორია</Link>
              <Link className="button button-secondary" href="/decoder" prefetch={false}>დეკოდერის ნახვა</Link>
              <Link className="button button-secondary" href="/archive" prefetch={false}>არქივის ნახვა</Link>
            </div>
            <div className="stats">
              <div><strong>05</strong><span>მოდული</span></div>
              <div><strong>120</strong><span>კომბინაცია</span></div>
              <div><strong>197</strong><span>ლექსიკური წყვილი</span></div>
            </div>
          </div>
          <TranslationPreview />
        </section>

        <section className="missions container" aria-labelledby="missions-title">
          <div className="section-heading">
            <span className="mono-label">{"// TOOLS · 05"}</span>
            <h2 id="missions-title">ხუთი გზა ძველი და ახალი ქართული ენისკენ</h2>
            <p>თითოეული სტუდია ენის განსხვავებულ შრეს ამოწმებს: ხელნაწერის ქარაგმიდან ლექსიკამდე, სინტაქსსა და სიტყვათწყობამდე.</p>
          </div>
          <div className="mission-grid">
            {missions.map((mission) => (
              <Link href={mission.href} prefetch={false} className={`mission-card ${mission.number === "01" ? "mission-card-featured" : ""}`} key={mission.number}>
                <div className="mission-top"><span className="mission-number">{mission.number}</span><span className="mission-tag">{mission.tag}</span></div>
                <h3>{mission.title}</h3>
                <p>{mission.description}</p>
                <MissionDemo demo={mission.demo} />
                <div className="mission-footer"><span>{mission.count}</span><strong>დაწყება <span aria-hidden="true">→</span></strong></div>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
