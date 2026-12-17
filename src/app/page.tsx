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
    count: "250+ სიტყვა · 5 ფენა",
    href: "/translator",
    demo: "translation",
  },
  {
    number: "02",
    tag: "ლექსიკა",
    title: "ბასტიონი: ბარბარიზმების დაცვა",
    description:
      "ესროლე ბარბარიზმებს, დაიცავი ადაპტირებული ნასესხობები და სწორი ქართული ფორმები რეალურ დროში აღადგინე.",
    count: "10 სამიზნე · 3 ნასესხობა",
    href: "/arcade",
    demo: "types",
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
            <p className="hero-description">ქარაგმებისა და არქაული ორთოგრაფიის PDF-დან თანამედროვე ქართულ დოკუმენტამდე — ერთი მთავარი ლინგვისტური სტუდია და ინტერაქტიული ბარბარიზმების თამაში.</p>
            <RoleSelector />
            <div className="hero-actions">
              <Link className="button button-primary" href="/translator" prefetch={false}>PDF და ტექსტის თარგმნა <span aria-hidden="true">→</span></Link>
              <Link className="button button-secondary" href="/arcade" prefetch={false}>ბასტიონში თამაში</Link>
            </div>
            <div className="stats">
              <div><strong>03</strong><span>მარშრუტი</span></div>
              <div><strong>10</strong><span>ნორმატიული სამიზნე</span></div>
              <div><strong>250+</strong><span>ლექსიკური წყვილი</span></div>
            </div>
          </div>
          <TranslationPreview />
        </section>

        <section className="missions container" aria-labelledby="missions-title">
          <div className="section-heading">
            <span className="mono-label">{"// TOOLS · 02"}</span>
            <h2 id="missions-title">ორი ფოკუსირებული გზა ქართულ ენაში</h2>
            <p>მთარგმნელი არქაული ტექსტს თანამედროვე ქართულად გადააქვს, ბასტიონი კი სწორ ნორმატიულ ფორმებს თამაშით ამაგრებს.</p>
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
