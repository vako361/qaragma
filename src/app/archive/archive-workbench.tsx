"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import styles from "./archive.module.css";

type ConverterMode = "orthography" | "karagma";

interface LetterEntry {
  glyph: string;
  name: string;
  detailName: string;
  phonetic: string;
  codepoint: string;
  role: string;
  history: string;
  removal: string;
  examples: string[];
}

interface ConversionRule {
  from: string;
  to: string;
  glyph: string;
  explanation: string;
}

interface Conversion {
  output: string;
  segments: ConversionSegment[];
  count: number;
}

interface ConversionSegment {
  text: string;
  rule?: ConversionRule;
}

const letters: LetterEntry[] = [
  {
    glyph: "ჱ",
    name: "ჰაე",
    detailName: "ჰე / ე-მერვე",
    phonetic: "[e / eː]",
    codepoint: "U+10F1",
    role: "ბოლოკიდური ე-ს ძველი გრაფიკული ფორმა სახელთა და ზმნათა დაბოლოებაში.",
    history:
      "ასო ხელნაწერებში სიტყვის ბოლოს და ნომინალური ფორმების სასრული ხმოვანის გადმოსაცემად იხმარებოდა.",
    removal:
      "XIX საუკუნის ორთოგრაფიულ გამარტივებაში საზოგადოებამ გადაწყვიტა ამ რედუქცირებული და ხშირად ხმოვანი შუალედით გადმოცემული ნიშნის ნაცვლად საზოგადოებრივი წერისთვის ე გამოიყენოს.",
    examples: ["ქრისტჱ", "მეფჱ", "ქართული ენაჲ"],
  },
  {
    glyph: "ჲ",
    name: "იე",
    detailName: "იე / იოტა",
    phonetic: "[j / ji]",
    codepoint: "U+10F2",
    role: "ხმოვნებს შორის და სიტყვის ბოლოს მდგარი იოტისმაგვარი ბგერის ნიშანი.",
    history:
      "ძველ ქართულს იყენებდა ჲ-ს ხმოვანთა გვერდითა და დასაწყისში იოტისმაგვარი ელემენტის გრაფიკული დასაფიქსირებლად.",
    removal:
      "ქართველთა შორის წერა-კითხვის გამავრცელებელი საზოგადოების ფონეტიკურ რეფორმაში ამ ცალკე ნიშანი თანამედროვე ი-თი ჩანაცვლდა.",
    examples: ["ენაჲ", "სხუაჲ", "იერუსალჲმ"],
  },
  {
    glyph: "ჳ",
    name: "ვიე",
    detailName: "ვიე",
    phonetic: "[w / wi]",
    codepoint: "U+10F3",
    role: "უ/ვ ბგერათა ძველი გრაფიკული ვარიანტი ხელნაწერებში.",
    history:
      "ჳ ასოს ძველ ტექსტებში უ-სა და ვ-ს მახლობელი ლაბიალური ბგერის აღსანიშნად იყენებდნენ.",
    removal:
      "წერის ერთიანი, თანამედროვე ბგერამარკერულ სისტემაზე გადასვლისას მისი ფუნქცია ვ-მ და უ-მ გადაინაწილა.",
    examples: ["ჳელი", "ჳითი", "ძუელ → ძველ / ძველი"],
  },
  {
    glyph: "ჴ",
    name: "ჴარ",
    detailName: "ჴარი / ხარი",
    phonetic: "[x / qʰ]",
    codepoint: "U+10F4",
    role: "ხ-სგან განსხვავებული უკანაენისმიერი ბგერა: ჴელი, ჴმა.",
    history:
      "ჴ ძველ და საშუალო ქართულში ხ-სგან განსხვავებულ, უფრო უკანაყმოვანებური წარმოთქმის თანხმოვანს აღნიშნავდა.",
    removal:
      "როდესაც გამოთქმის დიფერენციაცია დამაკარგა და საზოგადოებამ ორთოგრაფია თანამედროვე ქართულ ფონოლოგიას შეუსაბამა, ნიშანი სიმბოლურადაც შეუერთდა ხ-ს.",
    examples: ["ჴელი", "ჴმა", "ჴელმწიფჱ"],
  },
  {
    glyph: "ჵ",
    name: "ჰოე",
    detailName: "ჰოე",
    phonetic: "[o / ჰო]",
    codepoint: "U+10F5",
    role: "მოწოდებისა და შორისდებულის გამომხატველი ასო ძველ ტექსტებში.",
    history:
      "ჵ ძირითადად მოწოდებასა და შორისდებულის შენიშნას გამოხატავდა; მას წმინდა ანბანურ მნიშვნელობასთან ერთად სიღნალო ფუნქციაც ჰქონდა.",
    removal:
      "XIX საუკუნეში მისი ემოციური და რიტორიკული გამოყენება დამოუკიდებელ ანბანურ ერთეულად აღარ ჩაითვალა და ჩვეულებრივი ორთოგრაფიისგან გამოვიდა.",
    examples: ["ჵ!", "ჰოი → ჵ", "ჵ, უფალო"],
  },
];

const orthographyRules: ConversionRule[] = [
  {
    from: "ხელმწიფე",
    to: "ჴელმწიფჱ",
    glyph: "ჴჱ",
    explanation:
      "ხ-ს ისტორიული ჴ ენაცვლება და ფინალური -ე ძველი წერით ჱ-ით აღინიშნება.",
  },
  {
    from: "ქრისტე",
    to: "ქრისტჱ",
    glyph: "ჱ",
    explanation:
      "სახელობითი ბრუნვის ბოლოკიდური -ე ძველ წერაში ჱ-ით გადმოიცემოდა.",
  },
  {
    from: "ენაი",
    to: "ენაჲ",
    glyph: "ჲ",
    explanation:
      "სახელის ბოლოკიდური -ი ძველ ფორმაში იოტისმაგვარი -ჲ-თი იწერებოდა.",
  },
  {
    from: "ველი",
    to: "ჳელი",
    glyph: "ჳ",
    explanation:
      "ფორმა „ჳელი“ ძველი ორთოგრაფიის უ/ვ-ს გრაფიკულ ვარიანტს აჩვენებს.",
  },
  {
    from: "ჩვენ",
    to: "ჩუენ",
    glyph: "უე",
    explanation:
      "ძველი ორთოგრაფია სიტყვაში ვ-ს ნაცვლად უ-ს კავშიროვან ფორმას იცავდა.",
  },
  {
    from: "ჰოი",
    to: "ჵ",
    glyph: "ჵ",
    explanation:
      "მოწოდებითი „ჰოი“ ძველ ტექსტებში ერთნიშნიანი ჰოით — ჵ — გამოიხატებოდა.",
  },
];

const karagmaRules: ConversionRule[] = [
  {
    from: "ღმერთი",
    to: "ღ~ი",
    glyph: "ღ~ი",
    explanation:
      "საკრალური სიტყვების ქარაგმა შუასიტყვიერ ასოებს სესხის ხაზით იცავდა.",
  },
  {
    from: "ჩვენ",
    to: "ჩ~ნ",
    glyph: "ჩ~ნ",
    explanation:
      "„ჩვენ“ ხელნაწერში ხშირი ფორმის გამოვლენისას ჩ~ნ-ით შემოკლდა.",
  },
  {
    from: "რამეთუ",
    to: "რ~",
    glyph: "რ~",
    explanation:
      "დაკავშირებითი „რამეთუ“ ქარაგმით რ~-მდე შემოკლდა.",
  },
  {
    from: "არამედ",
    to: "ა~დ",
    glyph: "ა~დ",
    explanation:
      "„არამედ“ დასაწყისსა და ბოლოს ასოების დატოვებით ა~დ-ად იწერებოდა.",
  },
  {
    from: "გიორგი",
    to: "გ~ი",
    glyph: "გ~ი",
    explanation:
      "საკუთარი სახელი „გიორგი“ ხელნაწერში გ~ი ფორმით შემოკლდებოდა.",
  },
  {
    from: "იოანე",
    to: "ი~ე",
    glyph: "ი~ე",
    explanation:
      "სახელ „იოანე“-ს შუა ასოები თაღოვანი ქარაგმით იცვლებოდა.",
  },
  {
    from: "თეოდორე",
    to: "თ~ე",
    glyph: "თ~ე",
    explanation:
      "სახელი „თეოდორე“ თ~ე-თი შემოკლდა და ქარაგმა გამოტოვებას აღნიშნავდა.",
  },
];

const presets: Array<{
  label: string;
  mode: ConverterMode;
  text: string;
}> = [
  {
    label: "ძველი ასოები",
    mode: "orthography",
    text: "ქრისტე, ენაი ქართული, ხელმწიფე",
  },
  {
    label: "ყველა ნიშანი",
    mode: "orthography",
    text: "ქრისტე ენაი ველი ხელმწიფე ჩვენ ჰოი",
  },
  {
    label: "ქარაგმა",
    mode: "karagma",
    text: "ღმერთი ჩვენ რამეთუ არამედ გიორგი იოანე თეოდორე",
  },
];

const initialText = presets[0].text;
const georgianRange = "[\\u10A0-\\u10FF]";
const beforeBoundary = `(?<!${georgianRange})`;
const afterBoundary = `(?!${georgianRange})`;

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function convertText(text: string, mode: ConverterMode): Conversion {
  const rules = mode === "orthography" ? orthographyRules : karagmaRules;
  const alternatives = rules
    .map((rule) => escapeRegex(rule.from))
    .sort((first, second) => second.length - first.length)
    .join("|");
  const matcher = new RegExp(
    `${beforeBoundary}(?:${alternatives})${afterBoundary}`,
    "gu",
  );
  const segments: ConversionSegment[] = [];
  let output = "";
  let cursor = 0;
  let count = 0;
  let match = matcher.exec(text);

  while (match) {
    const source = match[0];
    const rule = rules.find((item) => item.from === source);
    if (!rule) {
      match = matcher.exec(text);
      continue;
    }

    const unchanged = text.slice(cursor, match.index);
    if (unchanged) segments.push({ text: unchanged });
    segments.push({ text: rule.to, rule });
    output += unchanged + rule.to;
    cursor = match.index + source.length;
    count += 1;
    match = matcher.exec(text);
  }

  const remaining = text.slice(cursor);
  if (remaining) segments.push({ text: remaining });
  output += remaining;

  return { output, segments, count };
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
    >
      <path
        d="M4 11h13M12 6l5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return <span aria-hidden="true">×</span>;
}

function RenderedConversion({ conversion }: { conversion: Conversion }) {
  if (conversion.segments.length === 0) {
    return <span className={styles.emptyOutput}>შეიყვანე ქართული ტექსტი...</span>;
  }

  return (
    <>
      {conversion.segments.map((segment, index) => {
        if (!segment.rule) return <span key={index}>{segment.text}</span>;
        return (
          <span
            className={styles.transformedWord}
            title={segment.rule.explanation}
            key={`${segment.rule.from}-${index}`}
          >
            {Array.from(segment.text).map((character, charIndex) =>
              character === "~" || "ჱჲჳჴჵ".includes(character) ? (
                <span
                  className={styles.changedGlyph}
                  key={`${character}-${charIndex}`}
                >
                  {character}
                </span>
              ) : (
                <span key={`${character}-${charIndex}`}>{character}</span>
              ),
            )}
          </span>
        );
      })}
    </>
  );
}

function LetterCard({
  entry,
  index,
  selected,
  onSelect,
}: {
  entry: LetterEntry;
  index: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      className={styles.letterCard}
      aria-haspopup="dialog"
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className={styles.cardTop}>
        <span>{entry.codepoint}</span>
        <span>{String(index + 1).padStart(2, "0")}/05</span>
      </span>
      <span className={styles.glyphTile}>{entry.glyph}</span>
      <span className={styles.nameRow}>
        <strong>{entry.name}</strong>
        <small>{entry.phonetic}</small>
      </span>
      <span className={styles.cardRole}>{entry.role}</span>
      <span className={styles.exampleChip}>
        <small>მაგ.</small>
        <strong>{entry.examples[0]}</strong>
      </span>
    </button>
  );
}

export function ArchiveWorkbench() {
  const [selectedLetter, setSelectedLetter] = useState<number | null>(null);
  const [text, setText] = useState(initialText);
  const [mode, setMode] = useState<ConverterMode>("orthography");
  const [showExplanations, setShowExplanations] = useState(true);
  const [copyStatus, setCopyStatus] = useState("");
  const historyDialog = useRef<HTMLDialogElement>(null);
  const conversion = useMemo(() => convertText(text, mode), [mode, text]);
  const activeRules = useMemo(
    () =>
      conversion.segments
        .flatMap((segment) => (segment.rule ? [segment.rule] : []))
        .filter(
          (rule, index, rules) =>
            rules.findIndex((candidate) => candidate.from === rule.from) ===
            index,
        ),
    [conversion.segments],
  );

  useEffect(() => {
    const dialog = historyDialog.current;
    if (!dialog) return;
    if (selectedLetter !== null && !dialog.open) dialog.showModal();
    if (selectedLetter === null && dialog.open) dialog.close();
  }, [selectedLetter]);

  const choosePreset = (preset: (typeof presets)[number]) => {
    setMode(preset.mode);
    setText(preset.text);
    setCopyStatus(`ჩაიტვირთა: ${preset.label}.`);
  };

  const copyOutput = async () => {
    if (!conversion.output) {
      setCopyStatus("კოპირებისთვის ტექსტი ჯერ ცარიელია.");
      return;
    }

    try {
      await navigator.clipboard.writeText(conversion.output);
      setCopyStatus("შედეგი დაკოპირდა.");
    } catch (error) {
      console.warn("Could not copy converted archive text.", error);
      setCopyStatus("შედეგის კოპირება ვერ მოხერხდა.");
    }
  };

  const resetConverter = () => {
    setMode("orthography");
    setText(initialText);
    setCopyStatus("გადამყვანი საწყის მდგომარეობაზე დაბრუნდა.");
  };

  const shownLetter =
    selectedLetter === null ? null : letters[selectedLetter];

  return (
    <>
      <section className={styles.header}>
        <span className={styles.eyebrow}>
          {"// ARCHIVE · HISTORICAL ORTHOGRAPHY"}
        </span>
        <h1>დაკარგული ასოების არქივი</h1>
        <p>ქართული ანბანიდან ამოღებული 5 ასო-ნიშანი და ძველი ორთოგრაფია</p>
      </section>

      <section className={styles.lettersSection} aria-label="დაკარგული ასოები">
        {letters.map((letter, index) => (
          <LetterCard
            key={letter.codepoint}
            entry={letter}
            index={index}
            selected={selectedLetter === index}
            onSelect={() => setSelectedLetter(index)}
          />
        ))}
      </section>

      <section className={styles.converterWrap} aria-labelledby="converter-title">
        <div className={styles.converter}>
          <header className={styles.converterHeader}>
            <div className={styles.converterTitle}>
              <span>CONVERTER · MODERN → OLD GEORGIAN</span>
              <h2 id="converter-title">ორთოგრაფიული გადამყვანი</h2>
            </div>
            <div className={styles.matchBadge}>
              <i />
              {conversion.count}{" "}
              ჩანაცვლება
            </div>
          </header>

          <div className={styles.panels}>
            <div className={styles.panel}>
              <div className={styles.panelLabel}>
                <span>თანამედროვე ქართული ტექსტი</span>
                <div className={styles.presetButtons}>
                  {presets.map((preset) => (
                    <button
                      type="button"
                      key={preset.label}
                      onClick={() => choosePreset(preset)}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className={styles.inputBox}>
                <textarea
                  value={text}
                  onChange={(event) => {
                    setText(event.target.value);
                    setCopyStatus("");
                  }}
                  aria-label="თანამედროვე ქართული ტექსტი"
                  placeholder="ჩაწერე ქართული ტექსტი..."
                  spellCheck={false}
                />
                <div className={styles.boxMeta}>
                  <span>{Array.from(text).length} სიმბოლო</span>
                  <span>MODERN</span>
                </div>
              </div>
            </div>

            <div className={styles.convertArrow} aria-hidden="true">
              <ArrowIcon />
            </div>

            <div className={styles.panel}>
              <div className={styles.panelLabel}>
                <span>ძველი ორთოგრაფია</span>
                <div className={styles.modeButtons} aria-label="გადამყვანის რეჟიმი">
                  <button
                    type="button"
                    aria-pressed={mode === "orthography"}
                    onClick={() => setMode("orthography")}
                  >
                    ასოები
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === "karagma"}
                    onClick={() => setMode("karagma")}
                  >
                    ქარაგმა
                  </button>
                </div>
              </div>
              <div className={styles.outputBox}>
                <div className={styles.outputText}>
                  <RenderedConversion conversion={conversion} />
                </div>
                <div className={styles.boxMeta}>
                  <div className={styles.glyphSummary}>
                    {conversion.segments
                      .filter((segment) => segment.rule)
                      .map((segment, index) => (
                        <span key={`${segment.rule?.glyph}-${index}`}>
                          {segment.rule?.glyph}
                        </span>
                      ))
                      .slice(0, 5)}
                  </div>
                  <div className={styles.outputActions}>
                    <button type="button" onClick={resetConverter}>
                      აღდგენა
                    </button>
                    <button type="button" onClick={copyOutput}>
                      კოპირება
                    </button>
                    <span>OLD</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            className={styles.toggleRow}
            role="switch"
            aria-checked={showExplanations}
            onClick={() => setShowExplanations((current) => !current)}
          >
            <span className={styles.switchTrack} aria-hidden="true">
              <span />
            </span>
            <span>მორფოლოგიური განმარტების ჩვენება</span>
            <small>{showExplanations ? "ჩართულია" : "გამორთულია"}</small>
          </button>

          <div
            className={styles.explanations}
            aria-hidden={!showExplanations}
            data-visible={showExplanations}
          >
            {activeRules.map((rule) => (
              <article className={styles.explanationCard} key={rule.from}>
                <span className={styles.explanationGlyph}>{rule.glyph}</span>
                <div>
                  <strong>
                    {rule.from} → {rule.to}
                  </strong>
                  <p>{rule.explanation}</p>
                </div>
              </article>
            ))}
            {activeRules.length === 0 && (
              <div className={styles.noTransformation}>
                არჩეული ტექსტისთვის ისტორიული ჩანაცვლება არ მოიძებნა.
              </div>
            )}
          </div>
          <p className={styles.copyStatus} role="status" aria-live="polite">
            {copyStatus}
          </p>
        </div>
      </section>

      <dialog
        ref={historyDialog}
        className={styles.historyDialog}
        aria-labelledby="letter-title"
        onClose={() => setSelectedLetter(null)}
        onKeyDown={(event) => {
          if (event.key === "Escape") event.currentTarget.close();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        {shownLetter && (
          <div className={styles.historyDialogInner}>
            <button
              type="button"
              className={styles.closeDialog}
              aria-label="დახურვა"
              onClick={() => historyDialog.current?.close()}
            >
              <CloseIcon />
            </button>
            <div className={styles.dialogHeading}>
              <span className={styles.dialogGlyph}>{shownLetter.glyph}</span>
              <div>
                <span>{shownLetter.codepoint}</span>
                <h2 id="letter-title">{shownLetter.detailName}</h2>
                <p>{shownLetter.phonetic}</p>
              </div>
            </div>
            <div className={styles.dialogFacts}>
              <article>
                <span>ისტორიული როლი</span>
                <p>{shownLetter.history}</p>
              </article>
              <article>
                <span>რეფორმა</span>
                <p>{shownLetter.removal}</p>
                <small>
                  XIX საუკუნე · ქართველთა შორის წერა-კითხვის გამავრცელებელი
                  საზოგადოება
                </small>
              </article>
              <article>
                <span>წარმომავლობის მაგალითები</span>
                <div className={styles.dialogExamples}>
                  {shownLetter.examples.map((example) => (
                    <code key={example}>{example}</code>
                  ))}
                </div>
              </article>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
