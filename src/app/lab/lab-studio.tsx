"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./lab.module.css";

const words = ["მამამ", "შვილს", "დაგვიანებული", "პასუხი", "დაუბრუნა"] as const;
const progressKey = "qaragma-lab-explored";
const scoreKey = "qaragma-lab-score";
const reviewKey = "qaragma-lab-review-complete";

type Word = (typeof words)[number];
type Mission = 1 | 2 | 3;

interface Analysis {
  score: number;
  tone: "natural" | "marked" | "difficult";
  label: string;
  body: string;
}

function createPermutations(items: readonly Word[]): Word[][] {
  const result: Word[][] = [];

  const visit = (remaining: Word[], prefix: Word[]) => {
    if (remaining.length === 0) {
      result.push(prefix);
      return;
    }

    remaining.forEach((item, index) => {
      visit(
        [...remaining.slice(0, index), ...remaining.slice(index + 1)],
        [...prefix, item],
      );
    });
  };

  visit([...items], []);
  return result;
}

function variantNumber(order: readonly Word[], permutationIndex: Map<string, number>) {
  return permutationIndex.get(order.join("|")) ?? 1;
}

function scoreOrder(order: readonly Word[]): number {
  const positions = new Map(order.map((word, index) => [word, index]));
  const canonicalDistance = order.reduce(
    (score, word, index) => score + Math.abs(index - words.indexOf(word)),
    0,
  );
  const relationViolations = [
    ["მამამ", "შვილს"],
    ["შვილს", "პასუხი"],
    ["პასუხი", "დაუბრუნა"],
  ].filter(([first, second]) => positions.get(first as Word)! > positions.get(second as Word)!).length;
  const adjectivePenalty = positions.get("დაგვიანებული") === 0 ? 4 : 0;
  const verbPenalty = positions.get("დაუბრუნა") === words.length - 1 ? 0 : 16;

  return Math.max(
    0,
    Math.min(100, 100 - canonicalDistance * 4 - relationViolations * 5 - adjectivePenalty - verbPenalty),
  );
}

function analyzeOrder(order: readonly Word[]): Analysis {
  const score = scoreOrder(order);
  const lateIndex = order.indexOf("დაგვიანებული");
  const lateWord = order[lateIndex - 1];
  const verbLast = order.at(-1) === "დაუბრუნა";

  if (score >= 90) {
    return {
      score,
      tone: "natural",
      label: "სწორი წყობა",
      body: `სიტყვა „დაგვიანებული“ ${lateWord ? `წარმოდგენას ${lateWord} და ` : ""}ზმნასთან ახლოს დგას და ლოგიკურ მახვილს იზიდავს. ${verbLast ? "ზმნა წინადადების ბოლოს რჩება, ამიტომ წყობა ბუნებრივია და იკითხება დარღვევის გარეშე." : "ზმნის გადანაცვლება ტონს მონიშნავს, მაგრამ აზრობრივი კავშირი შენარჩუნებულია."}`,
    };
  }

  if (score >= 65) {
    return {
      score,
      tone: "marked",
      label: "მონიშნული წყობა",
      body: `წესრიგი ${score}%-ით ბუნებრივ ზღვართანაა. სიტყვათმოქმედების ფოკუსი და ${verbLast ? "ფინალური ზმნა" : "ზმნის ახალი ადგილი"} წინადადებას ემფატურ, თუმცა უფრო დატვირთულ ტონს აძლევს.`,
    };
  }

  return {
    score,
    tone: "difficult",
    label: "ძნელი გასაგები",
    body: `სინტაქსური ურთიერთობები კვლავ ამოცნობადია, მაგრამ ${score}%-იანი ბუნებრიობა მოწმობს, რომ სიტყვების განცალკევება აზრობრივ წაკითხვას აფერხებს. დაუახლოვე მამას შვილი, პასუხი და ზმნა.`,
  };
}

function GripIcon() {
  return (
    <svg width="14" height="20" viewBox="0 0 14 20" fill="currentColor" aria-hidden="true">
      <circle cx="3" cy="3" r="1.5" />
      <circle cx="11" cy="3" r="1.5" />
      <circle cx="3" cy="10" r="1.5" />
      <circle cx="11" cy="10" r="1.5" />
      <circle cx="3" cy="17" r="1.5" />
      <circle cx="11" cy="17" r="1.5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="m4 10.5 3.5 3.5L16 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5.2 6.2A6 6 0 1 1 4 12.3M5.2 6.2V2.8M5.2 6.2h-3.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function HintIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M6.6 14h6.8M7.5 17h5M7 11.5C5.8 10.6 5 9.1 5 7.5a5 5 0 1 1 10 0c0 1.6-.8 3.1-2 4v2.5H7v-2.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="m10 2.5 2.2 4.6 5.1.7-3.7 3.6.9 5.1-4.5-2.4-4.5 2.4.9-5.1-3.7-3.6 5.1-.7L10 2.5Z" fill="currentColor" />
    </svg>
  );
}

const phonemeData = [
  { letter: "კ", alternatives: ["კ", "ქ"], explanation: "მეორე რიგის მკვეთრი /კ/ სიტყვის საწყისი შეჩერების ბირთვია." },
  { letter: "ა", alternatives: ["ა", "ე"], explanation: "/ა/ ქმნის „კაც-“-ის ფუძის ხმოვან სისტემას." },
  { letter: "ც", alternatives: ["ც", "ჯ"], explanation: "/ც/-ის /ჯ/-ით შეცვლა ძირს უთხრის ფუძის თავდაპირველ მნიშვნელობას." },
  { letter: "ი", alternatives: ["ი", "ა", ""], explanation: "ნომინატიური ფორმის დასასრული სიტყვას „კაცი“ სრულ სახეს აძლევს." },
];

export function LabStudio() {
  const [mission, setMission] = useState<Mission>(2);
  const [order, setOrder] = useState<Word[]>([...words]);
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const draggedTile = useRef<number | null>(null);
  const [explored, setExplored] = useState<Set<string>>(() => new Set());
  const [score, setScore] = useState(0);
  const [checked, setChecked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [phonemes, setPhonemes] = useState([0, 0, 0, 0]);
  const [activePhoneme, setActivePhoneme] = useState(0);
  const [phonemeComplete, setPhonemeComplete] = useState(false);
  const [reviewComplete, setReviewComplete] = useState(false);
  const hintDialog = useRef<HTMLDialogElement>(null);

  const permutations = useMemo(() => createPermutations(words), []);
  const permutationIndex = useMemo(
    () =>
      new Map(
        permutations.map((permutation, index) => [
          permutation.join("|"),
          index + 1,
        ]),
      ),
    [permutations],
  );
  const analysis = useMemo(() => analyzeOrder(order), [order]);
  const currentVariant = variantNumber(order, permutationIndex);
  const phonemeWord = phonemes
    .map((choice, index) => phonemeData[index].alternatives[choice])
    .join("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = JSON.parse(window.localStorage.getItem(progressKey) ?? "[]") as unknown;
        if (Array.isArray(saved)) {
          setExplored((current) => {
            const merged = new Set(current);
            saved.forEach((key) => {
              if (typeof key === "string" && permutationIndex.has(key)) merged.add(key);
            });
            return merged;
          });
        }
        const savedScore = Number(window.localStorage.getItem(scoreKey) ?? 0);
        if (Number.isFinite(savedScore) && savedScore >= 0) {
          setScore(savedScore);
        }
        setReviewComplete(window.localStorage.getItem(reviewKey) === "true");
      } catch (error) {
        console.warn("Could not restore explored lab permutations.", error);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [permutationIndex]);

  useEffect(() => {
    const dialog = hintDialog.current;
    if (showHint && dialog && !dialog.open) dialog.showModal();
    if (!showHint && dialog?.open) dialog.close();
  }, [showHint]);

  const updateOrder = (nextOrder: Word[]) => {
    setOrder(nextOrder);
    setSelectedTile(null);
    setChecked(false);
  };

  const moveTile = (from: number, to: number) => {
    if (from === to) return;
    const nextOrder = [...order];
    const [word] = nextOrder.splice(from, 1);
    nextOrder.splice(to, 0, word);
    updateOrder(nextOrder);
  };

  const selectOrSwap = (index: number) => {
    if (selectedTile === null) {
      setSelectedTile(index);
      return;
    }
    if (selectedTile === index) {
      setSelectedTile(null);
      return;
    }
    const nextOrder = [...order];
    [nextOrder[selectedTile], nextOrder[index]] = [nextOrder[index], nextOrder[selectedTile]];
    updateOrder(nextOrder);
  };

  const checkArrangement = () => {
    const key = order.join("|");
    const nextExplored = new Set(explored);
    let nextScore = score;
    if (!nextExplored.has(key)) {
      nextExplored.add(key);
      nextScore += Math.max(10, Math.round(analysis.score / 2));
    }
    setScore(nextScore);
    setExplored(nextExplored);
    setChecked(true);
    try {
      window.localStorage.setItem(progressKey, JSON.stringify([...nextExplored]));
      window.localStorage.setItem(scoreKey, String(nextScore));
    } catch (error) {
      console.warn("Could not persist explored lab permutations.", error);
    }
  };

  const resetArrangement = () => {
    updateOrder([...words]);
    setChecked(false);
  };

  const changeMission = (nextMission: Mission) => {
    setMission(nextMission);
    setChecked(false);
  };

  const recordReview = () => {
    if (reviewComplete) return;
    const nextScore = score + 20;
    setReviewComplete(true);
    setScore(nextScore);
    try {
      window.localStorage.setItem(reviewKey, "true");
      window.localStorage.setItem(scoreKey, String(nextScore));
    } catch (error) {
      console.warn("Could not persist the lab review.", error);
    }
  };

  const hintText =
    mission === 1
      ? "დააწკაპუნე თითოეულ ფონემაზე და დააკვირდი, როგორ იცვლება სიტყვა „კაცი“. ბოლოს გამოიყენე „საწყისი ფორმა“ შედეგის აღსადგენად."
      : mission === 2
        ? "სიტყვა „დაგვიანებული“ საპასუხო სიტუაციის კორეზე მიუთითებს. სცადე ის ზმნასთან და სიტყვა „პასუხთან“ უფრო ახლოს განათავსო."
        : "შეადარე სამი რეცენზენტის არგუმენტი და შემდეგ ჩაწერე შენი შეფასება ერთი შეხებით.";

  return (
    <section className={styles.shell} aria-label="სინტაქსისა და ევოლუციის სტუდია">
      <div className={styles.headerBar}>
        <nav className={styles.stepper} aria-label="ლაბორატორიის მისიები">
          {[
            { number: 1 as const, label: "ფონემები" },
            { number: 2 as const, label: "სინტაქსი" },
            { number: 3 as const, label: "რეცენზენტები" },
          ].map((step, index) => (
            <div className={styles.stepWrap} key={step.number}>
              <button
                type="button"
                className={`${styles.step} ${mission === step.number ? styles.stepActive : ""} ${mission > step.number ? styles.stepDone : ""}`}
                onClick={() => changeMission(step.number)}
                aria-current={mission === step.number ? "step" : undefined}
              >
                <span className={styles.stepCircle}>{mission > step.number ? <CheckIcon /> : step.number}</span>
                <span><strong>მისია {step.number}/3</strong><small>{step.label}</small></span>
              </button>
              {index < 2 && <i className={styles.stepLine} aria-hidden="true" />}
            </div>
          ))}
        </nav>
        <div className={styles.headerActions}>
          <span className={styles.scoreBadge}><StarIcon /><strong>ქულა: {score}</strong></span>
          <button type="button" className={styles.hintButton} onClick={() => setShowHint(true)}>
            <HintIcon />მინიშნება
          </button>
        </div>
      </div>

      <div className={styles.columns}>
        <div className={styles.mainColumn}>
          <section className={styles.gameBoard}>
            <div className={styles.missionTabs} role="tablist" aria-label="მისიის არჩევა">
              <button role="tab" type="button" aria-selected={mission === 1} onClick={() => changeMission(1)}>მისია 1 · ფონემები</button>
              <button role="tab" type="button" aria-selected={mission === 2} onClick={() => changeMission(2)}>მისია 2 · სინტაქსი</button>
              <button role="tab" type="button" aria-selected={mission === 3} onClick={() => changeMission(3)}>მისია 3 · რეცენზენტები</button>
            </div>

            {mission === 2 && (
              <>
                <div className={styles.boardTitle}>
                  <div><span>MISSION 02 · SYNTAX ARCHITECT</span><h1>სინტაქსური არქიტექტორი</h1></div>
                  <span className={styles.counterBadge}>120 PERMUTATIONS</span>
                </div>

                <div className={styles.promptBox}>
                  <span>დავალება:</span> გადააადგილე სიტყვები ისე, რომ ლოგიკური მახვილი დაესვას სიტყვაზე „<b>დაგვიანებული</b>“ (120 შესაძლო კომბინაციიდან).
                </div>

                <div className={styles.wordTray}>
                  <div className={styles.trayHeader}><span>გადაათრიე ან აირჩიე ორი სიტყვა პოზიციის გასაცვლელად</span><span>DRAG &amp; DROP · TAP</span></div>
                  <div className={styles.wordStrip}>
                    {order.map((word, index) => (
                      <div className={styles.wordSlot} key={word}>
                        <button
                          type="button"
                          className={`${styles.wordTile} ${word === "დაგვიანებული" ? styles.focusTile : ""} ${selectedTile === index ? styles.selectedTile : ""}`}
                          draggable
                          onDragStart={(event) => {
                            draggedTile.current = index;
                            event.dataTransfer.effectAllowed = "move";
                            event.dataTransfer.setData("text/plain", word);
                          }}
                          onDragOver={(event) => {
                            event.preventDefault();
                            event.dataTransfer.dropEffect = "move";
                          }}
                          onDrop={(event) => {
                            event.preventDefault();
                            if (draggedTile.current !== null) {
                              moveTile(draggedTile.current, index);
                            }
                            draggedTile.current = null;
                          }}
                          onDragEnd={() => {
                            draggedTile.current = null;
                          }}
                          onClick={() => selectOrSwap(index)}
                          aria-pressed={selectedTile === index}
                          aria-label={`${word}, პოზიცია ${index + 1}. აირჩიე მეორე სიტყვა გასაცვლელად`}
                        >
                          <GripIcon /><span>{word}</span>
                        </button>
                        <small>{String(index + 1).padStart(2, "0")}</small>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={styles.currentSentence} aria-live="polite">
                  <span>მიმდინარე წყობა</span>
                  <p>{order.map((word) => word === "დაგვიანებული" ? <b key={word}>{word}</b> : <span key={word}>{word}</span>)}.</p>
                </div>

                <div className={styles.actionRow}>
                  <button type="button" className={styles.primaryButton} onClick={checkArrangement}><CheckIcon />შემოწმება</button>
                  <button type="button" className={styles.secondaryButton} onClick={resetArrangement}><ResetIcon />თავიდან დაწყება</button>
                </div>
              </>
            )}

            {mission === 1 && (
              <>
                <div className={styles.boardTitle}>
                  <div><span>MISSION 01 · PHONEME LAB</span><h1>ფონემების სკალპელი</h1></div>
                  <span className={styles.counterBadge}>4 PHONEMES</span>
                </div>
                <div className={styles.promptBox}>
                  <span>დავალება:</span> შეცვალე ან ამოიღე ფონემა და დააკვირდი, როგორ იცვლება სიტყვის „კაცი“ მნიშვნელობის ბირთვი.
                </div>
                <div className={styles.phonemeWorkspace}>
                  <div className={styles.phonemeStrip}>
                    {phonemeData.map((phoneme, index) => (
                      <button
                        type="button"
                        key={phoneme.letter}
                        className={`${styles.phonemeTile} ${activePhoneme === index ? styles.activePhoneme : ""} ${phonemes[index] === phoneme.alternatives.length - 1 && phoneme.alternatives.at(-1) === "" ? styles.removedPhoneme : ""}`}
                        onClick={() => {
                          setActivePhoneme(index);
                          setPhonemes((current) =>
                            current.map((value, position) =>
                              position === index
                                ? (value + 1) % phonemeData[index].alternatives.length
                                : value,
                            ),
                          );
                          setPhonemeComplete(true);
                        }}
                        aria-label={`${phoneme.letter} ფონემის შეცვლა. მიმდინარე ფორმა: ${phonemeData[index].alternatives[phonemes[index]] || "ამოღებულია"}`}
                      >
                        <span>{phonemeData[index].alternatives[phonemes[index]] || "∅"}</span>
                        <small>{index + 1}</small>
                      </button>
                    ))}
                  </div>
                  <div className={styles.phonemePreview}>
                    <span>შედეგი</span>
                    <strong>{phonemeWord || "..."}</strong>
                    <p>{phonemes.every((choice) => choice === 0) ? "სიტყვა „კაცი“ ოთხ ფონემაში ინარჩუნებს სრულ მნიშვნელობას." : `${phonemeWord || "ცარიელი ფორმა"} — ფონემის ცვლილებამ ფუძის ჟღერადობა და მნიშვნელობა შეცვალა.`}</p>
                  </div>
                  <div className={styles.phonemeAnalysis}>
                    <b>{phonemeData[activePhoneme].letter}</b>
                    <p>{phonemeData[activePhoneme].explanation}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setPhonemes([0, 0, 0, 0]);
                        setPhonemeComplete(false);
                      }}
                    >
                      საწყისი ფორმა
                    </button>
                  </div>
                </div>
              </>
            )}

            {mission === 3 && (
              <>
                <div className={styles.boardTitle}>
                  <div><span>MISSION 03 · LANGUAGE REVIEW</span><h1>სიტყვის რეცენზია</h1></div>
                  <span className={styles.counterBadge}>3 REVIEWERS</span>
                </div>
                <div className={styles.promptBox}>
                  <span>დავალება:</span> შეაფასე სიტყვა „რებრენდინგი“ სამი რეცენზენტის ხედვით და გადაწყვიტე, როდის არის მისი გამოყენება გასაგები.
                </div>
                <div className={styles.reviewBoard}>
                  {[
                    ["ე", "ენათმეცნიერი", "ფუნქციურად შესაძლებელია, მაგრამ „განახლება“ უფრო გამჭვირვალე ქართული ეკვივალენტია."],
                    ["ს", "სტუდენტი", "საჭიროა კონტექსტი: „რებრენდინგი“ ცნობადია, თუმცა ალტერნატიული ფორმა გასაგებია."],
                    ["ს", "სოცქსელი", "სიტყვა გავრცელებულია პროფესიაში, ამიტომ გამოყენება აუდიტორიაზეა დამოკიდებული."],
                  ].map(([letter, title, text]) => (
                    <article className={styles.reviewCard} key={title}>
                      <span>{letter}</span>
                      <div><h2>{title}</h2><p>{text}</p></div>
                    </article>
                  ))}
                  <button
                    type="button"
                    className={styles.primaryButton}
                    onClick={recordReview}
                    disabled={reviewComplete}
                  >
                    <CheckIcon />{reviewComplete ? "რეცენზია ჩაწერილია" : "რეცენზიის ჩაწერა"}
                  </button>
                </div>
              </>
            )}
          </section>

          {mission === 2 && (
            <section className={`${styles.analysisCard} ${styles[analysis.tone]}`}>
              <div className={styles.feedbackIcon}><CheckIcon /></div>
              <div className={styles.feedbackContent}>
                <div className={styles.feedbackBadges}>
                  <span><i />{checked ? analysis.label : "შიდა ანალიზი"}</span>
                  <strong>{checked ? `+${Math.max(10, Math.round(analysis.score / 2))} ქულა` : "ბუნებრიობა"}</strong>
                  <em>{analysis.score}%</em>
                </div>
                <h2>
                  ენათმეცნიერული ანალიზი — {analysis.label} (ვარიანტი #{currentVariant} / {permutations.length})
                </h2>
                <p>{analysis.body}</p>
              </div>
            </section>
          )}
        </div>

        <aside className={styles.sidePanel}>
          <section className={styles.phonemeCard}>
            <div className={styles.cardHeader}><h2>მისია 1 · ფონემები</h2><span><i />{phonemeComplete ? "დასრულებული" : "ინტერაქტიული"}</span></div>
            <div className={styles.letterTokens}>
              {phonemeData.map((phoneme, index) => (
                <button
                  type="button"
                  key={phoneme.letter}
                  className={index === activePhoneme ? styles.activeLetter : undefined}
                  onClick={() => {
                    setMission(1);
                    setActivePhoneme(index);
                  }}
                  aria-label={`ფონემა ${phoneme.letter}`}
                >
                  {phoneme.letter}
                </button>
              ))}
            </div>
            <p>სიტყვა „კაცი“ 4 ფონემად იყოფა. დააწკაპუნე თითოეულ ასოზე ცვლილების შესამოწმებლად.</p>
          </section>

          <section className={styles.reviewersCard}>
            <div className={styles.cardHeader}><h2>მისია 3 · რეცენზენტები</h2><span className={styles.soonPill}>{reviewComplete ? "დასრულებული" : "ინტერაქტიული"}</span></div>
            <div className={styles.reviewers}>
              {[
                ["ე", "ენათმეცნიერი", "ნორმისა და ეტიმოლოგიის შეფასება", "green"],
                ["ს", "სტუდენტი", "გასაგებობისა და სიმარტივის შეფასება", "red"],
                ["ს", "სოცქსელი", "გავრცელებისა და ტრენდის შეფასება", "amber"],
              ].map(([letter, title, copy, color]) => (
                <button type="button" className={styles.reviewer} key={title} onClick={() => setMission(3)}>
                  <span className={styles[color]}>{letter}</span>
                  <div><strong>{title}</strong><p>{copy}</p></div>
                </button>
              ))}
            </div>
          </section>

          <section className={styles.progressCard}>
            <div className={styles.cardHeader}><h2>მიმდინარეობა</h2><strong>{explored.size} / 120</strong></div>
            <div className={styles.progressTrack} role="progressbar" aria-valuemin={0} aria-valuemax={120} aria-valuenow={explored.size} aria-label={`გამოკვლეულია ${explored.size} 120 კომბინაციიდან`}>
              <i style={{ width: `${(explored.size / 120) * 100}%` }} />
            </div>
            <p>გამოკვლეულია {explored.size} წყობა 120 შესაძლო კომბინაციიდან.</p>
          </section>
        </aside>
      </div>

      <dialog
        ref={hintDialog}
        className={styles.hintDialog}
        aria-labelledby="hint-title"
        onClose={() => setShowHint(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") event.currentTarget.close();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setShowHint(false);
        }}
      >
        <div className={styles.hintHeading}>
          <h2 id="hint-title">მინიშნება</h2>
          <button type="button" onClick={() => setShowHint(false)} aria-label="მინიშნების დახურვა">×</button>
        </div>
        <p>{hintText}</p>
        <button type="button" onClick={() => setShowHint(false)}>გასაგებია</button>
      </dialog>
    </section>
  );
}
