"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type ReactNode,
} from "react";
import {
  joinTranslatedPages,
  translateDocumentPages,
  type TranslationChange,
  type TranslationPage,
} from "@/lib/oldGeorgianTranslator";
import { generateTranslatedPdf } from "@/lib/translatedPdf";
import styles from "./translator.module.css";

type InputMode = "pdf" | "text";
type ViewerMode = "pdf" | "pages";

const presets = [
  {
    title: "შუშანიკის წამება",
    text: "წმიდაჲ მოწამე შუშანიკ მამათა წინაშე დადგა. რამეთუ მეფემან ჰრქუა მას: „ვინ ხარ შენ?“ ხოლო მან მიუგო: „ქრისტჱ შემწე არს ჩემი“. ყოველი კაცმან მოისმინა სიტყვაჲ მისი და ფრიად განსაცდელი იყო.",
  },
  {
    title: "გრიგოლ ხანძთელის ცხოვრება",
    text: "ოდეს ღირსმან გრიგოლ ჰრქუა სიტყვა და მოწაფეთა მიუგო, მაშინ მოქალაქეთა შორის ჩუენ ვიდეთ. მუნ იყო დედაკაცი, რომელი-იგი ფრიად გონიერ იყო. აწ უკვე ყოველი საქმე ღ~ისა ნებით იქმნების-მეთქი.",
  },
  {
    title: "ქართლის ცხოვრება",
    text: "ქუეყანაჲ ქართლისა მრავალთაგან იყო დასახლებული. მეფემან და მთავართა სჯული დადვეს, რათა ყოველმან უწყოდა სამართალი. მერმე ჯუარი დაიდგა, მეფე აღვიდა საყდარსა და ქალაქისა კარვაჲ დაიცვა.",
  },
  {
    title: "სახარებისეული ქარაგმები",
    text: "ღ~ი სიტყვაჲ იყო დასაბამითგან. ქ~ე ჰრქუა მათ: „თ~ნ ჩემით იყვენით“. ს~ლი წმიდაჲ გარდამოვიდა, ხოლო ჩ~ნ გუესმოდა მისა. რ~ იგი ნათელი იყო, ა~დ ბნელი ვერ ეწია მას.",
  },
] as const;

const layerNames = [
  "ქარაგმა",
  "ასო-ბგერა",
  "ზმნისწინი",
  "მორფოლოგია",
  "ლექსიკა",
] as const;

const layerDescription: Record<(typeof layerNames)[number], string> = {
  "ქარაგმა": "შემოკლებული ხელნაწერული ფორმა",
  "ასო-ბგერა": "არქაული ასო ან ორთოგრაფია",
  "ზმნისწინი": "ძველი ზმნური პრეფიქსი",
  "მორფოლოგია": "საბრუნავი ან არქაული დაბოლოება",
  "ლექსიკა": "კლასიკური სიტყვა ან ფრაზა",
};

function Icon({
  name,
  size = 18,
}: {
  name: "upload" | "file" | "copy" | "download" | "spark" | "clipboard" | "trash";
  size?: number;
}) {
  const paths: Record<typeof name, ReactNode> = {
    upload: <><path d="M12 16V4m0 0L7 9m5-5 5 5" /><path d="M5 15v4h14v-4" /></>,
    file: <><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5M10 12h6M10 16h6" /></>,
    copy: <><rect x="8" y="8" width="11" height="11" rx="2" /><path d="M16 8V5H5v11h3" /></>,
    download: <><path d="M12 3v13m0 0-5-5m5 5 5-5" /><path d="M5 20h14" /></>,
    spark: <><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" /></>,
    clipboard: <><path d="M9 5H6v16h12V5h-3" /><rect x="9" y="3" width="6" height="4" rx="1" /></>,
    trash: <><path d="M5 7h14M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6" /></>,
  };
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function AnnotatedText({
  text,
  changes,
  annotations,
}: {
  text: string;
  changes: TranslationChange[];
  annotations: boolean;
}) {
  if (!annotations) return <>{text}</>;

  const uniqueTargets = Array.from(
    new Map(
      changes
        .filter((change) => change.to && text.includes(change.to))
        .map((change) => [change.to, change]),
    ).entries(),
  ).sort((left, right) => right[0].length - left[0].length);

  if (!uniqueTargets.length) return <>{text}</>;
  const pattern = new RegExp(
    `(${uniqueTargets.map(([target]) => escapeRegex(target)).join("|")})`,
    "gu",
  );
  const matches = new Map(uniqueTargets);
  return (
    <>
      {text.split(pattern).map((part, index) => {
        const change = matches.get(part);
        if (!change) return part;
        return (
          <mark
            key={`${part}-${index}`}
            data-layer={change.layer}
            title={`${change.from} → ${change.to} · ${change.note}`}
          >
            {part}
          </mark>
        );
      })}
    </>
  );
}

function PagePreview({
  page,
  annotations,
}: {
  page: TranslationPage;
  annotations: boolean;
}) {
  return (
    <article className={styles.documentPage}>
      <header>
        <span>ქარაგმა</span>
        <small>გვერდი {page.number}</small>
      </header>
      <div className={styles.documentBody}>
        {page.translated.text.split(/\n/u).map((line, index) => (
          <p key={`${page.number}-${index}`}>
            <AnnotatedText
              text={line || "\u00a0"}
              changes={page.translated.changes}
              annotations={annotations}
            />
          </p>
        ))}
      </div>
      <footer>
        <span>თანამედროვე ქართული</span>
        <span>{String(page.number).padStart(2, "0")}</span>
      </footer>
    </article>
  );
}

function readableFileSize(size: number) {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function TranslatorStudio() {
  const [inputMode, setInputMode] = useState<InputMode>("text");
  const [viewerMode, setViewerMode] = useState<ViewerMode>("pages");
  const [text, setText] = useState<string>(presets[0].text);
  const [pdfSources, setPdfSources] = useState<string[]>([]);
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [pdfArtifact, setPdfArtifact] = useState<{
    signature: string;
    url: string;
  } | null>(null);
  const [annotations, setAnnotations] = useState(false);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const sourceText = inputMode === "pdf" ? pdfSources.join("\n\f\n") : text;
  const pages = useMemo(
    () =>
      translateDocumentPages(
        inputMode === "pdf"
          ? pdfSources
          : sourceText
              .split(/\f/u)
              .map((page) => page.trim())
              .filter(Boolean),
      ),
    [inputMode, pdfSources, sourceText],
  );
  const translatedText = useMemo(() => joinTranslatedPages(pages), [pages]);
  const pdfUrl =
    pdfArtifact?.signature === translatedText ? pdfArtifact.url : null;
  const allChanges = useMemo(
    () => pages.flatMap((page) => page.translated.changes),
    [pages],
  );
  const visiblePages = pages.length;
  const baseDownloadName = fileName
    ? `${fileName.replace(/\.pdf$/iu, "")}-modern-ka.pdf`
    : "karagma-translation.pdf";

  useEffect(() => {
    if (!translatedText) return;

    let cancelled = false;
    let createdUrl = "";

    const timeout = window.setTimeout(async () => {
      setIsGenerating(true);
      try {
        const blob = await generateTranslatedPdf(pages);
        if (cancelled) return;
        createdUrl = URL.createObjectURL(blob);
        setPdfArtifact({ signature: translatedText, url: createdUrl });
      } catch (error) {
        if (!cancelled) {
          setNotice(
            error instanceof Error
              ? error.message
              : "PDF-ის შექმნისას უცნობი შეცდომა მოხდა.",
          );
        }
      } finally {
        if (!cancelled) setIsGenerating(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [pages, translatedText]);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  async function extractPdf(file: File) {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setNotice("გთხოვ, აირჩიე PDF ფორმატის ფაილი.");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setNotice("უსაფრთხო მუშაობისთვის აირჩიე მაქსიმუმ 25 MB PDF.");
      return;
    }

    setIsExtracting(true);
    setNotice("");
    setFileName(file.name);
    setFileSize(file.size);

    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(await file.arrayBuffer()),
        useSystemFonts: true,
      });
      const pdf = await loadingTask.promise;
      const extracted: string[] = [];

      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        let pageText = "";
        let line = "";

        for (const item of content.items) {
          if (!("str" in item)) continue;
          line += `${item.str.replaceAll("\u0000", "")} `;
          if (item.hasEOL) {
            pageText += `${line.trim()}\n`;
            line = "";
          }
        }
        pageText += line.trim();
        extracted.push(pageText.trim());
      }

      setPdfSources(extracted);
      setInputMode("pdf");
      if (extracted.every((page) => !page.trim())) {
        setNotice(
          "ამ PDF-ში მონიშნული ტექსტი ვერ მოიძებნა — სავარაუდოდ, ეს დასკანერებული სურათებია. ახლავე ჩატვირთე ნიმუში ან გამოიყენე ტექსტის ჩანართი.",
        );
      } else {
        setNotice("");
      }
    } catch (error) {
      setNotice(
        error instanceof Error
          ? `PDF-ის დამუშავება ვერ მოხერხდა: ${error.message}`
          : "PDF-ის დამუშავება ვერ მოხერხდა.",
      );
    } finally {
      setIsExtracting(false);
    }
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) void extractPdf(file);
    event.target.value = "";
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) void extractPdf(file);
  }

  function loadSample(index = 0) {
    setText(presets[index].text);
    setInputMode("text");
    setNotice("");
    window.setTimeout(() => document.getElementById("translator-source")?.focus(), 0);
  }

  async function pasteText() {
    try {
      const pasted = await navigator.clipboard.readText();
      if (!pasted.trim()) {
        setNotice("ბუფერში ტექსტი არ არის.");
        return;
      }
      setText(pasted);
      setInputMode("text");
      setNotice("");
    } catch {
      setNotice("ბუფერზე წვდომა ვერ მოხერხდა. ჩასვი ტექსტი კლავიატურით (Ctrl+V / Cmd+V).");
    }
  }

  async function copyTranslation() {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      setNotice("");
    } catch {
      setNotice("ტექსტის კოპირება ვერ მოხერხდა. მონიშნე შედეგი და დააკოპირე ხელით.");
    }
  }

  const scannedPdf = inputMode === "pdf" && pdfSources.length > 0 && !translatedText;

  return (
    <>
      <section className={styles.hero}>
        <div>
          <span className={styles.eyebrow}>{"// OLD GEORGIAN → MODERN GEORGIAN"}</span>
          <h1>დოკუმენტისა და ტექსტის <span>მთარგმნელი</span></h1>
          <p>
            ასომთავრული, ნუსხური, ქარაგმები და არქაული გრამატიკა — ერთ ლოკალურ სტუდიაში,
            შენს მოწყობილობაზე. ტექსტი სერვერზე არ იგზავნება.
          </p>
        </div>
        <div className={styles.privacyCard}>
          <span className={styles.privacyIcon}><Icon name="spark" size={22} /></span>
          <div><strong>100% local</strong><p>PDF და ტექსტი მხოლოდ ბრაუზერში მუშავდება</p></div>
        </div>
      </section>

      <section className={styles.workspace} aria-label="თარგმანის სტუდია">
        <div className={styles.panel}>
          <div className={styles.panelHeading}>
            <div><span className={styles.step}>01</span><div><h2>წყარო</h2><p>ატვირთე PDF ან ჩასვი ძველი ქართული</p></div></div>
            <div className={styles.tabs} role="tablist" aria-label="წყაროს ტიპი">
              <button type="button" role="tab" aria-selected={inputMode === "pdf"} onClick={() => setInputMode("pdf")}>PDF</button>
              <button type="button" role="tab" aria-selected={inputMode === "text"} onClick={() => setInputMode("text")}>ტექსტი</button>
            </div>
          </div>

          {inputMode === "pdf" ? (
            <>
              <div
                className={`${styles.dropzone} ${isDragging ? styles.dragging : ""}`}
                onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }}
                onDragOver={(event) => event.preventDefault()}
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node)) setIsDragging(false);
                }}
                onDrop={onDrop}
              >
                <input ref={fileInput} type="file" accept="application/pdf,.pdf" onChange={onFileChange} hidden />
                <span className={styles.uploadIcon}><Icon name="upload" size={26} /></span>
                <h3>{isExtracting ? "ტექსტი იშლება გვერდების მიხედვით…" : "ჩააგდე PDF აქ"}</h3>
                <p>ას selectable text · მაქსიმუმ 25 MB</p>
                <button type="button" className={styles.secondaryButton} disabled={isExtracting} onClick={() => fileInput.current?.click()}>
                  <Icon name="file" /> ფაილის არჩევა
                </button>
              </div>

              {fileName && (
                <div className={styles.fileMeta}>
                  <span className={styles.fileIcon}><Icon name="file" /></span>
                  <div><strong>{fileName}</strong><span>{readableFileSize(fileSize)} · {pdfSources.length} გვერდი</span></div>
                  <button type="button" aria-label="PDF-ის მოცილება" onClick={() => { setPdfSources([]); setFileName(""); setFileSize(0); }}>
                    <Icon name="trash" />
                  </button>
                </div>
              )}

              {pdfSources.length > 0 && (
                <div className={styles.sourcePages}>
                  <div className={styles.subheading}><h3>ამოღებული საწყისი გვერდები</h3><span>{pdfSources.length} გვერდი</span></div>
                  {pdfSources.map((page, index) => (
                    <details key={`${fileName}-${index}`} open={index === 0}>
                      <summary>გვერდი {index + 1}<span>{page.length ? `${page.length} სიმბოლო` : "ტექსტი არ მოიძებნა"}</span></summary>
                      <p>{page || "ამ გვერდზე მონიშნული ტექსტის ფენა არ არის."}</p>
                    </details>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <div className={styles.presetRow} aria-label="კლასიკური ტექსტები">
                {presets.map((preset, index) => (
                  <button type="button" key={preset.title} onClick={() => loadSample(index)}>
                    {preset.title}
                  </button>
                ))}
              </div>
              <div className={styles.textareaWrap}>
                <label htmlFor="translator-source">ძველი ქართული ტექსტი</label>
                <textarea
                  id="translator-source"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="ჩასვი ასომთავრული, ნუსხური, ქარაგმიანი ან მხედრული ძველი ტექსტი…"
                  spellCheck={false}
                />
                <span className={styles.characterCount}>{text.length.toLocaleString("ka-GE")} სიმბოლო</span>
              </div>
              <div className={styles.inputActions}>
                <button type="button" className={styles.ghostButton} onClick={() => void pasteText()}><Icon name="clipboard" /> ჩასმა</button>
                <button type="button" className={styles.ghostButton} onClick={() => setText("")}><Icon name="trash" /> გასუფთავება</button>
                <span>ცვლილება live რეჟიმში ითარგმნება</span>
              </div>
            </>
          )}

          {notice && (
            <div className={styles.notice} role="status">
              <span>{notice}</span>
              {scannedPdf && <button type="button" onClick={() => loadSample(3)}>ნიმუშის ჩატვირთვა</button>}
            </div>
          )}
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeading}>
            <div><span className={styles.step}>02</span><div><h2>თარგმანი</h2><p>PDF დოკუმენტი და ენობრივი ანოტაციები</p></div></div>
            <label className={styles.switchLabel}>
              <span>ცვლილებების განმარტება</span>
              <input type="checkbox" checked={annotations} onChange={(event) => setAnnotations(event.target.checked)} />
              <i aria-hidden="true" />
            </label>
          </div>

          <div className={styles.outputToolbar}>
            <div className={styles.viewerTabs} role="tablist" aria-label="წინასწარი ხედი">
              <button type="button" role="tab" aria-selected={viewerMode === "pdf"} onClick={() => setViewerMode("pdf")}>PDF ხედი</button>
              <button type="button" role="tab" aria-selected={viewerMode === "pages"} onClick={() => setViewerMode("pages")}>გვერდები</button>
            </div>
            <span>{visiblePages} გვერდი · {allChanges.length} ცვლილება</span>
          </div>

          {translatedText ? (
            <div className={styles.viewer}>
              {viewerMode === "pdf" ? (
                pdfUrl ? (
                  <iframe src={pdfUrl} title="გათარგმნილი PDF დოკუმენტი" />
                ) : (
                  <div className={styles.viewerLoading}>PDF დოკუმენტი მზადდება…</div>
                )
              ) : (
                <div className={styles.pageStack}>
                  {pages.map((page) => <PagePreview key={page.number} page={page} annotations={annotations} />)}
                </div>
              )}
            </div>
          ) : (
            <div className={styles.emptyOutput}>
              <Icon name="file" size={34} />
              <h3>{scannedPdf ? "სკანირებულ PDF-ში ტექსტი არ არის" : "თარგმანი აქ გამოჩნდება"}</h3>
              <p>{scannedPdf ? "ჩატვირთე ნიმუში ან გადადი ტექსტის ჩანართზე." : "აირჩიე PDF ან ჩასვი ძველი ქართული ტექსტი."}</p>
            </div>
          )}

          {annotations && allChanges.length > 0 && (
            <div className={styles.annotationLegend}>
              <div className={styles.subheading}><h3>ცვლილებების განმარტება</h3><span>{allChanges.length} ჩანაწერი</span></div>
              <div className={styles.legendItems}>
                {layerNames.filter((layer) => allChanges.some((change) => change.layer === layer)).map((layer) => (
                  <span key={layer} data-layer={layer}><i />{layer}<small>{layerDescription[layer]}</small></span>
                ))}
              </div>
            </div>
          )}

          <div className={styles.downloadBar}>
            <a
              className={`${styles.primaryButton} ${!pdfUrl || isGenerating ? styles.disabled : ""}`}
              href={pdfUrl ?? undefined}
              download={baseDownloadName}
              aria-disabled={!pdfUrl || isGenerating}
              onClick={(event) => {
                if (!pdfUrl || isGenerating) event.preventDefault();
              }}
            >
              <Icon name="download" />
              {isGenerating ? "PDF მზადდება…" : "გათარგმნილი PDF-ის ჩამოტვირთვა"}
            </a>
            <button type="button" className={styles.secondaryButton} disabled={!translatedText} onClick={() => void copyTranslation()}>
              <Icon name="copy" /> {copied ? "დაკოპირდა" : "ტექსტის კოპირება"}
            </button>
          </div>
        </div>
      </section>

      <section className={styles.pipeline} aria-label="თარგმანის შრეები">
        <div className={styles.pipelineHeading}><span className={styles.eyebrow}>{"// FIVE LAYERS"}</span><h2>ერთი ტექსტი, ხუთი ფენა</h2></div>
        <div className={styles.pipelineGrid}>
          {layerNames.map((layer, index) => (
            <article key={layer} data-layer={layer}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{layer}</h3>
              <p>{layerDescription[layer]}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
