import Link from "next/link";
import { RoleSelector } from "@/components/role-selector";
import { SiteFooter } from "@/components/site-footer";

const missions = [
  {
    number: "01",
    tag: "ლექსიკა",
    title: "ბასტიონი: ბარბარიზმების დაცვა",
    description:
      "ესროლე ბარბარიზმებს, დაიცავი ადაპტირებული ნასესხობები და სწორი ქართული ფორმები რეალურ დროში აღადგინე.",
    count: "6 ბარბარიზმი · 3 ნასესხობა",
    href: "/arcade",
    demo: "types",
  },
  {
    number: "02",
    tag: "სინტაქსი",
    title: "მისია 2: სინტაქსური არქიტექტორი",
    description:
      "120 სიტყვათწყობის კომბინაცია: გადაადგილე სიტყვები და იპოვე ადგილი, სადაც ლოგიკური მახვილი ჟღერს ყველაზე ზუსტად.",
    count: "120 კომბინაცია",
    href: "/lab",
    demo: "words",
  },
  {
    number: "03",
    tag: "ლექსიკა",
    title: "მისია 3: სიტყვის სანქცირება",
    description:
      "ნეოლოგიზმები და ნასესხობები: როგორც რედაქტორი, გადაწყვიტე, რომელი სიტყვა იმსახურებს ადგილს ქართულ ენაში.",
    count: "8 შემთხვევა",
    href: "/decoder",
    demo: "types",
  },
] as const;

function WordPreview() {
  return (
    <div className="word-preview">
      <div className="preview-header">
        <span className="mono-label">WORD.ANATOMY</span>
        <span className="live-badge"><i />ინტერაქტიული</span>
      </div>
      <div className="word-title">
        <span>სიტყვის აგებულება</span>
        <strong>მოსწავლე</strong>
      </div>
      <div className="morphemes">
        {[
          ["მო-", "პრეფიქსი", "prefix"],
          ["სწავლ", "ფუძე", "root"],
          ["-ე", "სუფიქსი", "suffix"],
        ].map(([text, label, style]) => (
          <div className="morpheme" key={label}>
            <span className={`morpheme-tile ${style}`}>{text}</span>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="phonemes">
        <span className="mono-label">ფონემები · 8</span>
        <div className="phoneme-row">
          {Array.from("მოსწავლე").map((letter, index) => (
            <div className="phoneme" key={index}>
              <span>{letter}</span>
              <small>{String(index + 1).padStart(2, "0")}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="meaning">
        <span className="mono-label">MEANING</span>
        <p>პირი, რომელიც სწავლობს — ნაწარმოებია ფუძისგან „სწავლ-“. სცადე მორფემების გადაადგილება!</p>
      </div>
    </div>
  );
}

function MissionDemo({ demo }: { demo: (typeof missions)[number]["demo"] }) {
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
            <h1>ქართული ენა, როგორც <span>ცოცხალი კოდი</span></h1>
            <p className="hero-description">ქარაგმა ინტერაქტიული სივრცეა, სადაც ქართულ სიტყვას ფონემებად და მორფემებად შლი, სინტაქსს თამაშით სწავლობ, ბარბარიზმებს კი ლიტერატურული ნორმით ცვლი — როგორც ენის კოდის მკვლევარი.</p>
            <RoleSelector />
            <div className="hero-actions">
              <Link className="button button-primary" href="/lab" prefetch={false}>ლაბორატორიაში შესვლა <span aria-hidden="true">→</span></Link>
              <Link className="button button-secondary" href="/decoder" prefetch={false}>დეკოდერის ნახვა</Link>
              <Link className="button button-secondary" href="/archive" prefetch={false}>არქივის ნახვა</Link>
            </div>
            <div className="stats">
              <div><strong>04</strong><span>მოდული</span></div>
              <div><strong>120</strong><span>კომბინაცია</span></div>
              <div><strong>05</strong><span>დაკარგული ასო</span></div>
            </div>
          </div>
          <WordPreview />
        </section>

        <section className="missions container" aria-labelledby="missions-title">
          <div className="section-heading">
            <span className="mono-label">{"// MISSIONS · 03"}</span>
            <h2 id="missions-title">სამი მისია ლინგვისტურ ლაბორატორიაში</h2>
            <p>თითოეული მისია ენის სხვადასხვა შრეს ამოწმებს: ბგერას, წყობას და სიტყვის ბედს. გაიარე ისინი თანმიმდევრულად ან აირჩიე სასურველი.</p>
          </div>
          <div className="mission-grid">
            {missions.map((mission) => (
              <Link href={mission.href} prefetch={false} className="mission-card" key={mission.number}>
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
