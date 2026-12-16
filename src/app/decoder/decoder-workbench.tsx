"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import styles from "./decoder.module.css";

type MatchTone = "error" | "speech" | "adapted";
type Filter = (typeof filters)[number];

interface DetectionRule {
  id: string;
  tone: MatchTone;
  label: string;
  pattern: string;
  explanation: string;
  replacement?: string;
  priority?: number;
}

interface Detection {
  rule: DetectionRule;
  start: number;
  end: number;
  text: string;
}

interface ReferenceCard {
  id: string;
  category: string;
  wrong: string;
  correct: string;
  explanation: string;
  tall: boolean;
}

const georgianRange = "[\\u10A0-\\u10FF]";
const beforeBoundary = `(?<!${georgianRange})`;
const afterBoundary = `(?!${georgianRange})`;

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function bounded(value: string) {
  return `${beforeBoundary}${escapeRegex(value)}${afterBoundary}`;
}

const errorRules: DetectionRule[] = [
  {
    id: "vsheuratskhqop",
    tone: "error",
    label: "რთულფუძიანი ზმნის ფორმა",
    pattern: bounded("ვშეურაცხყოფ"),
    replacement: "შეურაცხვყოფ",
    explanation:
      "რთულფუძიან ზმნაში პირის ნიშანი -ვ- ფუძეთა შორის დგას: შეურაცხ-ვ-ყოფ.",
  },
  {
    id: "uaruqvia",
    tone: "error",
    label: "რთულფუძიანი ზმნის ფორმა",
    pattern: bounded("უარუყვია"),
    replacement: "უარყვია",
    explanation:
      "„უარ-ყოფა“ ერთიან რთულ ფუძედ იკითხება, ამიტომ დამატებითი „უ-“ არ ჩნდება.",
  },
  {
    id: "tekhavs",
    tone: "error",
    label: "უთემისნიშნო ზმნა",
    pattern: bounded("ტეხავს"),
    replacement: "ტეხს",
    explanation:
      "უთემისნიშნო ზმნის აწმყოში თემისნიშანი არ გამოიყენება: ის ტეხს.",
  },
  {
    id: "cutsqavs",
    tone: "error",
    label: "უთემისნიშნო ზმნა",
    pattern: bounded("წყვიტავს"),
    replacement: "წყვეტს",
    explanation:
      "უთემისნიშნო ზმნის აწმყოში თემისნიშანი არ გამოიყენება: ის წყვეტს.",
  },
  {
    id: "ten-years",
    tone: "error",
    label: "დროის შემდეგი კონტექსტი",
    pattern: bounded("ათი წლის უკან"),
    replacement: "ათი წლის წინ",
    explanation:
      "დროის გასული მონაკვეთის აღსანიშნავად ქართული ნორმა თანდებულ „წინ“-ს იყენებს.",
  },
  {
    id: "tet-rat",
    tone: "error",
    label: "ზმნიზედური ფორმა",
    pattern: bounded("თეთრათ"),
    replacement: "თეთრად",
    explanation:
      "ზმნიზედისთვის ნორმატიული ფორმაა „თეთრად“ და არა „თეთრათ“.",
  },
  {
    id: "year-2002",
    tone: "error",
    label: "თარიღის ფორმა",
    pattern: bounded("2002 წელში"),
    replacement: "2002 წელს",
    explanation:
      "წელთან დაკავშირებული დროის გარემოებაში მიღებულია ფორმა „2002 წელს“.",
  },
  {
    id: "avghnishnav",
    tone: "error",
    label: "პრევერბის ორთოგრაფია",
    pattern: bounded("ავღნიშნავ"),
    replacement: "აღვნიშნავ",
    explanation:
      "ნორმატიულ ზმნაში პრევერბის სწორი თანმიმდევრობაა აღვ-: აღვნიშნავ.",
  },
  {
    id: "anvitarebs",
    tone: "error",
    label: "ზმნის ორთოგრაფია",
    pattern: bounded("ანვითარებს"),
    replacement: "ავითარებს",
    explanation:
      "ზმნის ნორმატიული ფორმაა „ავითარებს“; დასაწყისში ზედმეტი -ნ- არ იხმარება.",
  },
  {
    id: "ankhortsielebs",
    tone: "error",
    label: "ზმნის ორთოგრაფია",
    pattern: bounded("ანხორციელებს"),
    replacement: "ახორციელებს",
    explanation:
      "ზმნის ნორმატიული ფორმაა „ახორციელებს“; ფუძემდე ზედმეტი -ნ- არ იწერება.",
  },
];

const speechRules: DetectionRule[] = [
  {
    id: "reported-metki",
    tone: "speech",
    label: "პირდაპირი მეტყველების ნაწილაკი",
    pattern: `${beforeBoundary}(?:${georgianRange}+?-?მეთქი|მეთქი)${afterBoundary}`,
    explanation:
      "სუფიქსი -მეთქი ნათქვამს წარმოადგენს მეორისი, აღწერითი პოზიციიდან და ხშირად აღნიშნავს ირიბ მეტყველებას.",
  },
  {
    id: "reported-tko",
    tone: "speech",
    label: "გადმოცემული მეტყველების ნაწილაკი",
    pattern: `${beforeBoundary}(?:${georgianRange}+?-?თქო|თქო)${afterBoundary}`,
    explanation:
      "სუფიქსი -თქო სხვისი ან მანამდე წარმოთქმული სიტყვების გადმოცემას აღნიშნავს.",
  },
  {
    id: "reported-o",
    tone: "speech",
    label: "მეტყველების ნაწილაკი -ო",
    pattern: `${beforeBoundary}${georgianRange}+ო${afterBoundary}`,
    explanation:
      "სიტყვაზე დართული -ო შეიძლება გადმოცემული მეტყველების ტონალური ნაწილაკი იყოს; კონტექსტი განსაზღვრავს მის ფუნქციას.",
    priority: -1,
  },
  {
    id: "aux-see",
    tone: "speech",
    label: "დეზემანტიზებული დამხმარე კონსტრუქცია",
    pattern: bounded("მოდი ვნახოთ"),
    explanation:
      "კონსტრუქცია „მოდი ვნახოთ“ ნასაუბარ ტექსში ხშირად კარგავს პირდაპირ მნიშვნელობას და ყურადღების გადატანის ფუნქციას იძენს.",
  },
  {
    id: "aux-go",
    tone: "speech",
    label: "დეზემანტიზებული დამხმარე კონსტრუქცია",
    pattern: bounded("უნდა წახვიდე"),
    explanation:
      "კონსტრუქცია „უნდა წახვიდე“ მოდალური ვალდებულების ნაცვლად დეზემანტიზებულ სატაქტო ფორმასაც შეიძლება გამოხატავდეს.",
  },
];

const adaptedRules: DetectionRule[] = [
  {
    id: "room",
    tone: "adapted",
    label: "ადაპტირებული ნასესხობა",
    pattern: bounded("ოთახი"),
    explanation:
      "„ოთახი“ ისტორიულად ნასესხია, მაგრამ ქართულმა ენამ სრულად შეითვისა და ბარბარიზმად არ იკითხება.",
  },
  {
    id: "clock",
    tone: "adapted",
    label: "ადაპტირებული ნასესხობა",
    pattern: bounded("საათი"),
    explanation:
      "„საათი“ სრულად ადაპტირებული ისტორიული ნასესხობაა და თანამედროვე ნორმისთვის ბუნებრივი სიტყვაა.",
  },
  {
    id: "pillow",
    tone: "adapted",
    label: "ადაპტირებული ნასესხობა",
    pattern: bounded("ბალიში"),
    explanation:
      "„ბალიში“ ქართული ენისთვის ადაპტირებული ისტორიული ნასესხობაა, ამიტომ შეცდომად არ აღიქმება.",
  },
];

const detectionRules = [...errorRules, ...speechRules, ...adaptedRules];

const presets = [
  {
    label: "შეცდომების ნიმუში",
    text: "ვშეურაცხყოფ თქვენს სურვილს და ათი წლის უკან ვამბობდი, რომ ეს უარუყვია. ის ტეხავს ლამბას და წყვეტს საუბარს. ტექსტი თეთრათ დავაბრუნე, თუმცა 2002 წელში სხვა წესს ავღნიშნავ. გუნდი პროექტს ანვითარებს და გეგმას ანხორციელებს.",
  },
  {
    label: "საბრძოლო ტექსტი",
    text: "მან თქვა: აბა, წახვედი-მეთქი და მერე მითხრა — მიდიხარ-თქო. მოდი ვნახოთ, რატომ უნდა წახვიდე. ეს უკვე მხოლოდ გადმოცემული მეტყველებაა.",
  },
  {
    label: "ნასესხობების ნიმუში",
    text: "ოთახი, საათი და ბალიში ქართულში ისტორიულად ადაპტირებული სიტყვებია.",
  },
] as const;

const filters = [
  "ყველა",
  "რთულფუძიანი ზმნები",
  "უთემისნიშნო ზმნები",
  "ბარბარიზმები და კალკები",
  "თანდებულები",
] as const;

const referenceCards: ReferenceCard[] = [
  {
    id: "01",
    category: "რთულფუძიანი ზმნები",
    wrong: "ვშეურაცხყოფ",
    correct: "შეურაცხვყოფ",
    explanation:
      "რთულფუძიან ზმნაში პირის ნიშანი -ვ- ფუძეთა შორის დგას: შეურაცხ-ვ-ყოფ. წინ მისი დაყენება („ვშეურაცხყოფ“) ფუძის შიგნით წესს არღვევს.",
    tall: true,
  },
  {
    id: "02",
    category: "უთემისნიშნო ზმნები",
    wrong: "ტეხავს / წყვიტავს",
    correct: "ტეხს / წყვეტს",
    explanation:
      "ამ ზმნების აწმყოში თემისნიშანი არ ჩნდება: ის ტეხს, ის წყვეტს. „ტეხავს“ და „წყვიტავს“ სასაუბრო გავრცელებაა და არა ლიტერატურული ნორმა.",
    tall: true,
  },
  {
    id: "03",
    category: "თანდებულები",
    wrong: "ათი წლის უკან",
    correct: "ათი წლის წინ",
    explanation:
      "დროის გასული მონაკვეთის აღსანიშნავად ქართულში თანდებული „წინ“ გამოიყენება. „უკან“ სხვა ენების კალკია და ნორმატიულად არ ითვლება.",
    tall: true,
  },
  {
    id: "04",
    category: "რთულფუძიანი ზმნები",
    wrong: "უარუყვია",
    correct: "უარყვია",
    explanation:
      "„უარ-ყოფა“ ერთიან რთულ ფუძედ იკითხება, ამიტომ ფუძეებს შორის დამატებითი „უ-“ არ ჩაისმება: უარ-ყვია.",
    tall: true,
  },
  {
    id: "05",
    category: "სინტაქსი და ბრუნვა",
    wrong: "ტემპერატურა დაიწია",
    correct: "ტემპერატურამ დაიწია",
    explanation:
      "ამ ზმნასთან სუბიექტი მოთხრობით ბრუნვაში დგას: ტემპერატურამ დაიწია. სახელობითი ბრუნვა აქ მიუღებელი წყობაა.",
    tall: false,
  },
  {
    id: "06",
    category: "ბარბარიზმები და კალკები",
    wrong: "ჰეშთეგი / დედლაინი",
    correct: "თემსაკვეთი / ბოლო ვადა",
    explanation:
      "უცხო სიტყვებს ქართული შესატყვისი სჯობს ყოველდღიურ და საქმიან ტექსტშიც: „ბოლო ვადა“, „თემსაკვეთი“.",
    tall: false,
  },
];

function analyzeText(value: string): Detection[] {
  const candidates = detectionRules
    .flatMap((rule) => {
      const matches: Detection[] = [];
      const regex = new RegExp(rule.pattern, "gu");
      let match = regex.exec(value);

      while (match) {
        matches.push({
          rule,
          start: match.index,
          end: match.index + match[0].length,
          text: match[0],
        });
        if (match[0].length === 0) regex.lastIndex += 1;
        match = regex.exec(value);
      }

      return matches;
    })
    .sort(
      (first, second) =>
        first.start - second.start ||
        (second.rule.priority ?? 0) - (first.rule.priority ?? 0) ||
        second.end - first.end,
    );

  const accepted: Detection[] = [];
  for (const candidate of candidates) {
    const overlaps = accepted.some(
      (match) => candidate.start < match.end && candidate.end > match.start,
    );
    if (!overlaps) accepted.push(candidate);
  }

  return accepted;
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
    >
      <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="m13 13 3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MarkIcon({ correct }: { correct: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
    >
      {correct ? (
        <path
          d="m3.5 8.2 3 3 6-6.4"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="m4 4 8 8M12 4l-8 8"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

function ComparisonCard({ card }: { card: ReferenceCard }) {
  return (
    <article
      className={`${styles.comparisonCard} ${card.tall ? styles.tallCard : styles.shortCard}`}
    >
      <div className={styles.cardTop}>
        <span className={styles.categoryTag}>{card.category}</span>
        <span className={styles.cardNumber}>#{card.id}</span>
      </div>
      <div className={styles.comparison}>
        <div className={styles.comparisonRow}>
          <span className={styles.comparisonLabel}>შეცდომა</span>
          <span className={styles.errorPill}>
            <MarkIcon correct={false} />
            {card.wrong}
          </span>
        </div>
        <div className={styles.comparisonRow}>
          <span className={styles.comparisonLabel}>ნორმა</span>
          <span className={styles.correctPill}>
            <MarkIcon correct />
            {card.correct}
          </span>
        </div>
      </div>
      <p className={styles.ruleExplanation}>{card.explanation}</p>
    </article>
  );
}

function HighlightedPreview({ text, matches }: { text: string; matches: Detection[] }) {
  const nodes: ReactNode[] = [];
  let cursor = 0;

  matches.forEach((match, index) => {
    if (match.start > cursor) nodes.push(text.slice(cursor, match.start));
    nodes.push(
      <mark
        className={`${styles.highlight} ${styles[match.rule.tone]}`}
        title={match.rule.label}
        key={`${match.rule.id}-${match.start}-${index}`}
      >
        {match.text}
      </mark>,
    );
    cursor = match.end;
  });

  if (cursor < text.length) nodes.push(text.slice(cursor));
  return <>{nodes.length > 0 ? nodes : "ტექსტი ჯერ ცარიელია."}</>;
}

export function DecoderWorkbench() {
  const [filter, setFilter] = useState<Filter>("ყველა");
  const [query, setQuery] = useState("");
  const [analyzerOpen, setAnalyzerOpen] = useState(false);
  const [text, setText] = useState<string>(presets[0].text);
  const [status, setStatus] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const matches = useMemo(() => analyzeText(text), [text]);
  const errors = useMemo(
    () => matches.filter((match) => match.rule.tone === "error"),
    [matches],
  );

  const visibleCards = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("ka");
    return referenceCards.filter((card) => {
      const matchesFilter = filter === "ყველა" || card.category === filter;
      const haystack = `${card.category} ${card.wrong} ${card.correct} ${card.explanation}`.toLocaleLowerCase("ka");
      return matchesFilter && (!normalized || haystack.includes(normalized));
    });
  }, [filter, query]);

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (analyzerOpen && !dialog.open) dialog.showModal();
    if (!analyzerOpen && dialog.open) dialog.close();
  }, [analyzerOpen]);

  const openAnalyzer = () => {
    setStatus("");
    setAnalyzerOpen(true);
  };

  const replaceOne = (match: Detection) => {
    const replacement = match.rule.replacement;
    if (!replacement) return;
    setText(
      (current) =>
        current.slice(0, match.start) + replacement + current.slice(match.end),
    );
    setStatus(`შეიცვალა: „${match.text}“ → „${replacement}“`);
  };

  const fixAll = () => {
    if (errors.length === 0) {
      setStatus("შესაცვლელი შეცდომა ვერ მოიძებნა.");
      return;
    }
    let nextText = text;
    [...errors]
      .sort((first, second) => second.start - first.start)
      .forEach((match) => {
        if (!match.rule.replacement) return;
        nextText =
          nextText.slice(0, match.start) +
          match.rule.replacement +
          nextText.slice(match.end);
      });
    setText(nextText);
    setStatus(`შესწორდა ${errors.length} ჩანაწერი.`);
  };

  const copyText = async () => {
    if (!text) {
      setStatus("ტექსტი ცარიელია — კოპირება ვერ მოხერხდა.");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setStatus("ტექსტი დაკოპირდა.");
    } catch (error) {
      console.warn("Could not copy decoder text.", error);
      setStatus("ტექსტის კოპირება ვერ მოხერხდა.");
    }
  };

  return (
    <>
      <section className={styles.header}>
        <div className={styles.headerText}>
          <span className={styles.eyebrow}>{"// DECODER · ORTHOGRAPHY"}</span>
          <h1>ენობრივი დეკოდერი</h1>
          <p>ყოველდღიური მართლწერისა და სტილისტური ნორმების პრაქტიკუმი</p>
        </div>
        <div className={styles.legend} aria-label="ამოცნობის ნიშნები">
          <span className={styles.legendError}>
            <i /> შეცდომა
          </span>
          <span className={styles.legendSpeech}>
            <i /> გადმოცემული მეტყველება
          </span>
          <span className={styles.legendAdapted}>
            <i /> ადაპტირებული
          </span>
          <span className={styles.legendValid}>
            <i /> ლიტერატურული ფორმა
          </span>
        </div>
      </section>

      <section className={styles.controlsWrap} aria-label="წესების ძიება">
        <div className={styles.controls}>
          <label className={styles.search}>
            <SearchIcon />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="მოძებნე სიტყვა ან წესი..."
              aria-label="სიტყვის ან წესის ძიება"
            />
            <kbd>⌘ K</kbd>
          </label>
          <div className={styles.filters}>
            <span>ფილტრი</span>
            {filters.map((item) => (
              <button
                type="button"
                key={item}
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.comparisonGrid} aria-label="მართლწერის წესები">
        {visibleCards.length > 0 ? (
          visibleCards.map((card) => <ComparisonCard card={card} key={card.id} />)
        ) : (
          <div className={styles.noResults}>
            <strong>წესი ვერ მოიძებნა</strong>
            <p>შეცვალე საძიებო სიტყვა ან არჩეული ფილტრი.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFilter("ყველა");
              }}
            >
              ფილტრის გასუფთავება
            </button>
          </div>
        )}
      </section>

      <section className={styles.resultsFooter} aria-label="ანალიზის შედეგები">
        <span>
          ნაჩვენებია {visibleCards.length} სახელმძღვანელო წესი · ცოცხალ
          ანალიზში {detectionRules.length}
        </span>
        <button type="button" onClick={openAnalyzer}>
          მეტის ჩვენება
        </button>
      </section>

      <dialog
        ref={dialogRef}
        className={styles.analyzerDialog}
        aria-labelledby="analyzer-title"
        onClose={() => setAnalyzerOpen(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") event.currentTarget.close();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className={styles.analyzerShell}>
          <header className={styles.analyzerHeader}>
            <div>
              <span className={styles.analyzerEyebrow}>{"// LIVE GEORGIAN REGEX"}</span>
              <h2 id="analyzer-title">ცოცხალი ტექსტის დეკოდერი</h2>
              <p>ჩაწერე ქართული ტექსტი და შეამოწმე მისი ნორმები რეალურ დროში.</p>
            </div>
            <button
              type="button"
              className={styles.closeDialog}
              aria-label="დახურვა"
              onClick={() => dialogRef.current?.close()}
            >
              ×
            </button>
          </header>

          <div className={styles.presets} aria-label="სანიმუშო ტექსტები">
            <span>სწრაფი ტესტი</span>
            {presets.map((preset) => (
              <button
                type="button"
                key={preset.label}
                onClick={() => {
                  setText(preset.text);
                  setStatus(`ჩაიტვირთა: ${preset.label}.`);
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className={styles.analyzerColumns}>
            <section className={styles.editorPanel}>
              <div className={styles.panelHeading}>
                <div>
                  <span>ტექსტი</span>
                  <strong>რედაქტორი</strong>
                </div>
                <div className={styles.editorActions}>
                  <button type="button" onClick={copyText}>
                    კოპირება
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setText("");
                      setStatus("ტექსტი გასუფთავდა.");
                    }}
                  >
                    გასუფთავება
                  </button>
                </div>
              </div>
              <textarea
                value={text}
                onChange={(event) => {
                  setText(event.target.value);
                  setStatus("");
                }}
                spellCheck={false}
                aria-label="გასაანალიზებელი ქართული ტექსტი"
                placeholder="ჩაწერე ან ჩასვი ქართული ტექსტი..."
              />
              <div className={styles.editorMeta}>
                <span>{text.length} სიმბოლო</span>
                <span>{errors.length} შესაცვლელი ჩანაწერი</span>
              </div>

              <div className={styles.previewHeading}>
                <span>გამორჩეული წინასწარი ხედი</span>
                <button
                  type="button"
                  onClick={fixAll}
                  disabled={errors.length === 0}
                >
                  ყველა შეცდომის გასწორება
                </button>
              </div>
              <div className={styles.highlightPreview}>
                <HighlightedPreview text={text} matches={matches} />
              </div>
            </section>

            <section className={styles.resultsPanel} aria-label="დეტექტირებული ნიშანები">
              <div className={styles.panelHeading}>
                <div>
                  <span>შედეგი</span>
                  <strong>ახსნა და გასწორება</strong>
                </div>
                <span className={styles.matchCount}>{matches.length}</span>
              </div>
              <div className={styles.matchList}>
                {matches.length > 0 ? (
                  matches.map((match, index) => (
                    <article
                      className={`${styles.matchCard} ${styles[`${match.rule.tone}Card`]}`}
                      key={`${match.rule.id}-${match.start}-${index}`}
                    >
                      <div className={styles.matchTop}>
                        <span>{match.rule.label}</span>
                        {match.rule.replacement && (
                          <button type="button" onClick={() => replaceOne(match)}>
                            გაასწორე
                          </button>
                        )}
                      </div>
                      <strong>{match.text}</strong>
                      {match.rule.replacement && (
                        <div className={styles.replacement}>
                          <span>→</span>
                          {match.rule.replacement}
                        </div>
                      )}
                      <p>{match.rule.explanation}</p>
                    </article>
                  ))
                ) : (
                  <div className={styles.emptyMatches}>
                    <MarkIcon correct />
                    <strong>ჩანაწერი არ მოიძებნა</strong>
                    <p>
                      ტექსტში მოთხოვნილი მართლწერის, სტილის ან ნასესხობის
                      ნიშანი არ ფიქსირდება.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>
          <p className={styles.analyzerStatus} role="status" aria-live="polite">
            {status}
          </p>
        </div>
      </dialog>
    </>
  );
}
