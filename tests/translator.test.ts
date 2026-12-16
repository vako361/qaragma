import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, test } from "node:test";
import fontkit from "@pdf-lib/fontkit";
import { PDFDict, PDFDocument, PDFName } from "pdf-lib";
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
