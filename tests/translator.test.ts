import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, test } from "node:test";
import fontkit from "@pdf-lib/fontkit";
import { PDFDict, PDFDocument, PDFName } from "pdf-lib";
import { ARCADE_ENEMIES, ARCADE_FRIENDLIES } from "../src/lib/arcadeTargets";
import {
  decodeLegacyGeorgian,
  type LegacyGeorgianEncodingMode,
} from "../src/lib/legacyGeorgianDecoder";
import {
  OLD_GEORGIAN_LEXICON,
  translateDocumentPages,
  translateOldGeorgian,
} from "../src/lib/oldGeorgianTranslator";
import { extractPdfTextPages } from "../src/lib/pdfTextExtraction";
import { generateTranslatedPdfBytes } from "../src/lib/translatedPdf";

interface TranslationCase {
  title: string;
  input: string;
  expected: string;
}

const report: Array<{ title: string; input: string; output: string }> = [];

const legacyExcerpt = `qaragmebis gaxsna
Zvel beWdur daviTnSi qaragmebiT dabeWdili sityvebis nimuSebi: R o$~ - RmerTo; u K~isa - uflisa; u K~o - ufalo; r& - rameTu; ad& - aramed; x & - xolo; d b~a - dideba; f~d - friad; v~a - viTarca; w~e - winaSe; y~d - yovlad; w~sa - wmidasa; uk&e - ukunisamde.
a) ad - aramed, adbdes - adidebdes, an - amen, anglzi - angelozi, akxa - akurTxa
glbaY - galobaY, gnbY - gonebaY, bWni - bWeni`;

test("ბასტიონის ნორმატიული სამიზნეები და მეგობრული ნასესხობები სრულია", () => {
  assert.deepEqual(ARCADE_ENEMIES, [
    { word: "ვშეურაცხყოფ", correction: "შეურაცხვყოფ" },
    { word: "უარყვია", correction: "უარუყვია" },
    { word: "ტეხავს", correction: "ტეხს" },
    { word: "გლეჯავს", correction: "გლეჯს" },
    { word: "რებრენდინგი", correction: "განახლება" },
    { word: "დედლაინი", correction: "ბოლო ვადა" },
    { word: "შოპინგი", correction: "საყიდლები" },
    { word: "ათი წლის უკან", correction: "ათი წლის წინ" },
    { word: "თეთრათ", correction: "თეთრად" },
    { word: "2002 წელში", correction: "2002 წელს" },
  ]);
  assert.deepEqual(ARCADE_FRIENDLIES, ["ოთახი", "საათი", "ბალიში"]);
});

const translationCases: TranslationCase[] = [
  {
    title: "ჰაგიოგრაფიული / წამებითი უჩვეულო პროზა",
    input:
      "ქრისტჱ, მჴედარმან ჰრქუა: ვითარმედ ღმრთისა ძალაჲ არს.",
    expected:
      "ქრისტე, მხედარმა უთხრა: რომ ღვთის ძალა არის.",
  },
  {
    title: "ისტორიული მატიანე",
    input:
      "მეფემან ქუეყანისა მჴედართა წინაშე ჰრქუა მუნ: „წარვიდა“.",
    expected:
      "მეფემ ქვეყნის მხედრების წინ უთხრა იქ: „წავიდა“.",
  },
  {
    title: "ფილოსოფიურ-თეოლოგიური პროზა",
    input: "რამეთუ ს~ლი ღ~თისა თჳნიერ უწყის.",
    expected: "რადგან სული ღვთის გარდა იცის.",
  },
  {
    title: "მძიმე ქარაგმების სია",
    input:
      "ღ~ი ჩ~ნ რ~ რ~ა ა~დ ვ~ა ქ~ე; ი~ე; ს~ლი; წ~ჲ; მ~ფე; გ~ი; დ~თ.",
    expected:
      "ღმერთი ჩვენ რადგან რათა მაგრამ როგორც ქრისტე; იესო; სული; წმინდა; მეფე; გიორგი; დავით.",
  },
  {
    title: "ასომთავრული Unicode ტექსტი",
    input: "ႫႤႴႤႫႠႬ ႫႳႬ ႣႠႣႢႠ.",
    expected: "მეფემ იქ ადგა.",
  },
  {
    title: "ნუსხური Unicode ტექსტი",
    input: "ⴋⴄⴔⴡ ⴙⴓⴄⴌ.",
    expected: "მეფე ჩვენ.",
  },
  {
    title: "მრავალაბზაციანი ტექსტი, პუნქტუაცია და რიცხვები",
    input: "1. რამეთუ ენაჲ არს.\n\n2. 42 კაცმან მუნ წარვიდა!",
    expected:
      "1. რადგან ენა არის.\n\n2. 42 კაცმა იქ წავიდა!",
  },
  {
    title: "თანამედროვე ქართული — ნულოვანი ცრუ-შეცვლა",
    input:
      "მანქანა ქალაქის ქუჩაში მიდის და განათლება მნიშვნელოვანია.",
    expected:
      "მანქანა ქალაქის ქუჩაში მიდის და განათლება მნიშვნელოვანია.",
  },
];

for (const translationCase of translationCases) {
  test(`თარგმანი: ${translationCase.title}`, () => {
    const result = translateOldGeorgian(translationCase.input);
    assert.equal(result.text, translationCase.expected);
    assert.equal(
      result.stats.sourceCharacters,
      translationCase.input.length,
      "საწყისი სიმბოლოების რაოდენობა უნდა დადგინდეს შეცვლამდე",
    );
    report.push({
      title: translationCase.title,
      input: translationCase.input,
      output: result.text,
    });
  });
}

test("ქარაგმების კომბინირებადი ტიტლო და ყველა საჭირო ფორმა ფართოვდება", () => {
  const input =
    "ღ\u0483თივ ღ\u0483თისა ა\u0483დ თ\u0483ნ რ\u0483ა ა\u0483ნ ი\u0483ე ნათლისმცემელი";
  const result = translateOldGeorgian(input);

  assert.equal(
    result.text,
    "ღვთივ ღვთის მაგრამ ერთად რათა ამინ იოანე ნათლისმცემელი",
  );
});

test("არქაული ასოები და პროდუქტიული სუფიქსები საერთო წესებით იცვლება", () => {
  const input =
    "ჴელი ჱ; მოქმედა კაცმან, ღმერთმან, მეფემან და დედამან. ქალაქჲსა და ქუეყანაჲ. მისათჳს ცოდუა და სიტყუა.";
  const expected =
    "ხელი ე; მოქმედა კაცმა, ღმერთმა, მეფემ და დედამ. ქალაქის და ქვეყანა. მისთვის ცოდვა და სიტყვა.";

  assert.equal(translateOldGeorgian(input).text, expected);
});

test("ზმნისწინები იცავენ თანამედროვე განათლება/აღმოსავლეთი სიტყვებს", () => {
  const input =
    "აღვიდა, განვლო, შთავიდა, წარვიდა, გარდაიღო. აღმოსავლეთი და განათლება უცვლელია.";
  const expected =
    "ავიდა, გავლო, ჩავიდა, წავიდა, გადაიღო. აღმოსავლეთი და განათლება უცვლელია.";

  assert.equal(translateOldGeorgian(input).text, expected);
  assert.equal(
    translateOldGeorgian("ამან, მანქანა").text,
    "ამან, მანქანა",
  );
});

test("ლექსიკონი შეიცავს 250-ზე მეტ დამოუკიდებელ ზოგად ჩანაწერს", () => {
  assert.ok(
    OLD_GEORGIAN_LEXICON.length >= 250,
    `მოსალოდნელი იყო 250+ ჩანაწერი, მიღებულია ${OLD_GEORGIAN_LEXICON.length}`,
  );
});

test("AcadNusx: სრული qaragmebi.pdf გამონათქვამი უნიკოდში და ქართულ თარგმანში გადადის", () => {
  const decoded = decodeLegacyGeorgian(legacyExcerpt);
  const translated = translateOldGeorgian(legacyExcerpt).text;

  assert.equal(decoded.convertedFromLegacy, true);
  assert.ok(decoded.detectedWordCount >= 40);
  assert.doesNotMatch(decoded.text, /qaragmebis|Zvel|daviTnSi|RmerTo|rameTu|bWeni/u);
  for (const expected of [
    "ქარაგმების გახსნა",
    "ძველ ბეჭდურ დავითნში",
    "ღმერთო",
    "უფლისა",
    "უფალო",
    "რამეთუ",
    "არამედ",
    "ხოლო",
    "დიდება",
    "გალობაჲ",
    "ბჭენი",
  ]) {
    assert.ok(decoded.text.includes(expected), `დაკარგული დეკოდირებული ფორმა: ${expected}`);
  }

  assert.doesNotMatch(translated, /[A-Za-z]/u);
  for (const expected of [
    "ქარაგმების გახსნა",
    "ძველ ბეჭდურ დავითნში",
    "ღმერთო",
    "უფლისა",
    "უფალო",
    "რადგან",
    "მაგრამ",
    "ხოლო",
    "დიდება",
    "გალობა",
    "ბჭენი",
  ]) {
    assert.ok(translated.includes(expected), `დაკარგული ნათარგმნი ფორმა: ${expected}`);
  }

  report.push({
    title: "AcadNusx სრული რედაქტირებული ფრაგმენტი",
    input: legacyExcerpt,
    output: `დეკოდირებული:\n${decoded.text}\n\nნათარგმნი:\n${translated}`,
  });
});

test("AcadNusx-ის ავტო დეკოდერი არ ცვლის შერეულ უნიკოდურ ქართულ სტრიქონს", () => {
  const unicodeFooter =
    "შედგენისას გამოყენებულია ძველი საღვთისმსახურო ნაბეჭდი წიგნები";
  const input = `${legacyExcerpt}\n${unicodeFooter}`;
  const decoded = decodeLegacyGeorgian(input);

  assert.ok(decoded.text.startsWith("ქარაგმების გახსნა"));
  assert.ok(decoded.text.endsWith(unicodeFooter));
  assert.ok(decoded.text.includes(unicodeFooter));
});

test("დადუსტებული legacy სეგმენტში ქართული ქარაგმის ნიშნები ტიტლოში ნორმალიზდება", () => {
  const input = "Zvel beWdur\nრ& - რამეთუ; ღ$ - ღმერთი";
  const decoded = decodeLegacyGeorgian(input);

  assert.equal(decoded.text, "ძველ ბეჭდურ\nრ~ - რამეთუ; ღ~ - ღმერთი");
});

test("AcadNusx auto mode ინარჩუნებს ინგლისურს, URL-ს, ელფოსტასა და ფაილის სახელს", () => {
  const input = [
    "qaragmebi.pdf",
    "https://example.com/qaragmebis/gaxsna",
    "contact@example.com",
    "Hello world from Tbilisi",
  ].join("\n");
  const decoded = decodeLegacyGeorgian(input);

  assert.deepEqual(decoded, {
    text: input,
    convertedFromLegacy: false,
    detectedWordCount: 0,
  });
  for (const mode of ["auto", "on", "off"] as LegacyGeorgianEncodingMode[]) {
    assert.equal(decodeLegacyGeorgian(input, mode).text, input);
  }
});

test("დეკოდირებული ქართული NotoSansGeorgian-ით PDF-ში ბაიტებამდე ინერგება", async () => {
  const fontBytes = new Uint8Array(
    await readFile(
      new URL("../public/fonts/NotoSansGeorgian-Regular.ttf", import.meta.url),
    ),
  );
  const pages = translateDocumentPages([
    "qaragmebis gaxsna\nR o$~ - RmerTo; u K~isa - uflisa; bWni - bWeni",
  ]);
  const bytes = await generateTranslatedPdfBytes(pages, { fontBytes });
  const parsed = await PDFDocument.load(bytes);
  const text = (await extractPdfTextPages(bytes)).join("\n");

  assert.equal(new TextDecoder("ascii").decode(bytes.subarray(0, 5)), "%PDF-");
  assert.ok(
    parsed.context
      .enumerateIndirectObjects()
      .some(([, object]) => object instanceof PDFDict && object.has(PDFName.of("FontFile2"))),
  );
  assert.match(text, /ქარაგმების გახსნა/u);
  assert.match(text, /ღმერთო/u);
  assert.match(text, /უფლისა/u);
  assert.match(text, /ბჭენი/u);
  assert.doesNotMatch(text, /[A-Za-z]{2,}/u);

  report.push({
    title: "AcadNusx PDF output",
    input: pages[0].source,
    output: text,
  });
});

test("PDF E2E: extraction → translation → embedded-Georgian output", async () => {
  const fontBytes = new Uint8Array(
    await readFile(
      new URL("../public/fonts/NotoSansGeorgian-Regular.ttf", import.meta.url),
    ),
  );
  const sourceDocument = await PDFDocument.create();
  sourceDocument.registerFontkit(fontkit);
  const font = await sourceDocument.embedFont(fontBytes, { subset: true });
  const sourcePages = [
    "მეფემან ჰრქუა ქუეყანისა",
    "სული წმიდაჲ არს",
  ];

  for (const source of sourcePages) {
    const page = sourceDocument.addPage([595.28, 841.89]);
    page.drawText(source, { x: 54, y: 760, font, size: 14 });
  }

  const sourceBytes = await sourceDocument.save();
  const extracted = await extractPdfTextPages(sourceBytes);
  assert.deepEqual(extracted, sourcePages);

  const pages = translateDocumentPages(extracted);
  assert.deepEqual(
    pages.map((page) => page.translated.text),
    ["მეფემ უთხრა ქვეყნის", "სული წმინდა არის"],
  );

  const translatedBytes = await generateTranslatedPdfBytes(pages, {
    fontBytes,
  });
  assert.equal(
    new TextDecoder("ascii").decode(translatedBytes.subarray(0, 5)),
    "%PDF-",
  );

  const parsedOutput = await PDFDocument.load(translatedBytes);
  const fontFileKey = PDFName.of("FontFile2");
  const hasEmbeddedGeorgianFont = parsedOutput.context
    .enumerateIndirectObjects()
    .some(([, object]) => object instanceof PDFDict && object.has(fontFileKey));
  assert.ok(
    hasEmbeddedGeorgianFont,
    "PDF-ის FontDescriptor-ში ქართული TrueType stream უნდა იყოს ჩაშენებული",
  );

  const roundTripPages = await extractPdfTextPages(translatedBytes);
  assert.equal(roundTripPages.length, 2);
  const roundTripText = roundTripPages.join("\n");
  assert.match(roundTripText, /მეფემ უთხრა ქვეყნის/u);
  assert.match(roundTripText, /სული წმინდა არის/u);

  report.push({
    title: "PDF E2E",
    input: `${sourcePages.length} გვერდი: ${sourcePages.join(" | ")}`,
    output: `${roundTripPages.length} გვერდი: ${roundTripText.replaceAll("\n", " | ")}`,
  });
});

after(() => {
  console.log("\n=== ძველი ქართული → თანამედროვე ქართული: ავტომატური ანგარიში ===");
  for (const item of report) {
    console.log(`\n[${item.title}]`);
    console.log(`შესავალი: ${JSON.stringify(item.input)}`);
    console.log(`შედეგი:   ${JSON.stringify(item.output)}`);
  }
  console.log(
    `\nPDF pipeline: %PDF signature, გვერდების რაოდენობა, /FontFile2 და ქართული glyph round-trip შემოწმებულია.`,
  );
});
