import {
  decodeLegacyGeorgian,
  type LegacyGeorgianDecodeResult,
  type LegacyGeorgianEncodingMode,
} from "./legacyGeorgianDecoder";

export type TranslationLayer =
  | "ქარაგმა"
  | "ასო-ბგერა"
  | "ზმნისწინი"
  | "მორფოლოგია"
  | "ლექსიკა";

export interface TranslationChange {
  from: string;
  to: string;
  layer: TranslationLayer;
  note: string;
}

export interface TranslationResult {
  text: string;
  changes: TranslationChange[];
  legacyEncoding: LegacyGeorgianDecodeResult;
  stats: {
    sourceCharacters: number;
    translatedCharacters: number;
    changeCount: number;
  };
}

export interface TranslationPage {
  number: number;
  source: string;
  translated: TranslationResult;
}

export interface TranslationOptions {
  legacyEncoding?: LegacyGeorgianEncodingMode;
}

const georgianLetters = "[\\u10A0-\\u10FF]";
const wordCharacterClass = "[\\u10A0-\\u10FF~\\u0483]";
const beforeBoundary = `(?<!${wordCharacterClass})`;
const afterBoundary = `(?!${wordCharacterClass})`;
const wordStem = "[\\u10D0-\\u10FF]";
const georgianConsonants =
  "ბგდვზთკლმნპჟრსტუფქღყშჩცძწჭხჯჰ";
const georgianVowels = "აეიოუ";

const asomtavruliMap: Record<string, string> = {
  "Ⴀ": "ა", "Ⴁ": "ბ", "Ⴂ": "გ", "Ⴃ": "დ", "Ⴄ": "ე", "Ⴅ": "ვ", "Ⴆ": "ზ",
  "Ⴇ": "თ", "Ⴈ": "ი", "Ⴉ": "კ", "Ⴊ": "ლ", "Ⴋ": "მ", "Ⴌ": "ნ", "Ⴍ": "ო",
  "Ⴎ": "პ", "Ⴏ": "ჟ", "Ⴐ": "რ", "Ⴑ": "ს", "Ⴒ": "ტ", "Ⴓ": "უ", "Ⴔ": "ფ",
  "Ⴕ": "ქ", "Ⴖ": "ღ", "Ⴗ": "ყ", "Ⴘ": "შ", "Ⴙ": "ჩ", "Ⴚ": "ც", "Ⴛ": "ძ",
  "Ⴜ": "წ", "Ⴝ": "ჭ", "Ⴞ": "ხ", "Ⴟ": "ჯ", "Ⴠ": "ჰ", "Ⴡ": "ჱ", "Ⴢ": "ჲ",
  "Ⴣ": "ჳ", "Ⴤ": "ჴ", "Ⴥ": "ჵ",
};

const nuskhuriMap: Record<string, string> = {
  "ⴀ": "ა", "ⴁ": "ბ", "ⴂ": "გ", "ⴃ": "დ", "ⴄ": "ე", "ⴅ": "ვ", "ⴆ": "ზ",
  "ⴇ": "თ", "ⴈ": "ი", "ⴉ": "კ", "ⴊ": "ლ", "ⴋ": "მ", "ⴌ": "ნ", "ⴍ": "ო",
  "ⴎ": "პ", "ⴏ": "ჟ", "ⴐ": "რ", "ⴑ": "ს", "ⴒ": "ტ", "ⴓ": "უ", "ⴔ": "ფ",
  "ⴕ": "ქ", "ⴖ": "ღ", "ⴗ": "ყ", "ⴘ": "შ", "ⴙ": "ჩ", "ⴚ": "ც", "ⴛ": "ძ",
  "ⴜ": "წ", "ⴝ": "ჭ", "ⴞ": "ხ", "ⴟ": "ჯ", "ⴠ": "ჰ", "ⴡ": "ჱ", "ⴢ": "ჲ",
  "ⴣ": "ჳ", "ⴤ": "ჴ", "ⴥ": "ჵ",
};

const karagmaRules: ReadonlyArray<readonly [string, string]> = [
  ["ღ~თისაგან", "ღვთისგან"],
  ["ღ~თისა", "ღვთისა"],
  ["ღ~თივ", "ღვთივ"],
  ["ღ~ი", "ღმერთი"],
  ["ჩ~ნ", "ჩვენ"],
  ["თ~ნ", "თანა"],
  ["რ~ა", "რათა"],
  ["რ~", "რადგან"],
  ["ა~დ", "არამედ"],
  ["ვ~ა", "ვითარცა"],
  ["ა~ნ", "ამინ"],
  ["ქ~ე", "ქრისტე"],
  ["ი~ე", "იესო"],
  ["ს~ლი", "სული"],
  ["წ~ჲ", "წმინდა"],
  ["წ~ი", "წმინდა"],
  ["მ~ფე", "მეფე"],
  ["მ~ე", "მეფე"],
  ["მ~თი", "მთავარი"],
  ["გ~ი", "გიორგი"],
  ["დ~თ", "დავით"],
  ["ძ~ე", "ძმა"],
  ["ყ~ლი", "ყოველი"],
];

const historicalWordRules: ReadonlyArray<readonly [string, string]> = [
  ["ღმრთისა", "ღვთის"],
  ["ღმრთისაგან", "ღვთისგან"],
  ["ღმრთი", "ღვთი"],
  ["ღმრთ", "ღვთ"],
  ["ქუეყანისა", "ქვეყნის"],
  ["ქუეყანაჲ", "ქვეყანა"],
  ["ქუეყანა", "ქვეყანა"],
  ["თჳნიერ", "გარდა"],
  ["მჴედართა", "მხედრების"],
  ["მჴედრისა", "მხედრის"],
  ["ცხორებაჲ", "ცხოვრება"],
  ["სიტყუაჲ", "სიტყვა"],
  ["სიტყუა", "სიტყვა"],
  ["ჩუენ", "ჩვენ"],
  ["თქუენ", "თქვენ"],
  ["ჴელმწიფჱ", "ხელმწიფე"],
  ["ჴელი", "ხელი"],
  ["ჴმაჲ", "ხმა"],
  ["საშჱ", "საშა"],
  ["კარვჱ", "კარავი"],
  ["მთვარჱ", "მთვარე"],
  ["დღჱ", "დღე"],
  ["ქრისტჱ", "ქრისტე"],
  ["მეფჱ", "მეფე"],
  ["მოწაფჱ", "მოწაფე"],
  ["წმიდაჲ", "წმინდა"],
  ["ენაჲ", "ენა"],
  ["მამაჲ", "მამა"],
  ["წყაროჲ", "წყარო"],
  ["სამეუფოჲ", "სამეფო"],
  ["სამეფოჲ", "სამეფო"],
  ["მკჳდრი", "მკვიდრი"],
];

const archaicVerbRules: ReadonlyArray<readonly [string, string]> = [
  ["ჰრქუა", "უთხრა"],
  ["ჰრქჳა", "უთხრა"],
  ["ჰრქუეს", "უთხრეს"],
  ["ჰრქუან", "უთხრეს"],
  ["ჰფარავს", "იფარავს"],
  ["ჰფარავნ", "იფარავენ"],
  ["ჰკითხა", "იკითხა"],
  ["ჰყვა", "თქვა"],
  ["მიუგო", "უპასუხა"],
  ["მიუგეს", "უპასუხეს"],
  ["აღითქვა", "თქვა"],
  ["აღითქუა", "თქვა"],
  ["აღდგენ", "ადგება"],
  ["აღვიდის", "ავა"],
  ["აღვიდა", "ავიდა"],
  ["აღვიდეს", "ავიდნენ"],
  ["აღიყვანა", "აიყვანა"],
  ["განვიდეს", "წავიდნენ"],
  ["განვიდდა", "გავიდა"],
  ["შთაიგონა", "ჩაიშალა"],
  ["შთაეშვა", "ჩაეშვა"],
  ["წარვიდა", "წავიდა"],
  ["წარაგზავნა", "გაგზავნა"],
  ["წარიტანა", "წაიყვანა"],
  ["გარდავიდა", "გადაიარა"],
  ["გარდავლო", "გადალახა"],
  ["მოიწია", "მოვიდა"],
  ["მო-ვიდის", "მოვა"],
  ["აღ-ვიდის", "ავა"],
  ["დასცა", "დასცეს"],
  ["დაგვარდა", "დაეცა"],
  ["იღო", "მიიღო"],
  ["უწყის", "იცის"],
  ["უწყოდა", "იცოდა"],
];

export const OLD_GEORGIAN_LEXICON = [
  ["რამეთუ", "რადგან"],
  ["ვითარმედ", "რომ"],
  ["ვითარცა", "როგორც"],
  ["რაჟამს", "როცა"],
  ["ოდეს", "როდესაც"],
  ["სადაიგი", "სადაც"],
  ["სადა-იგი", "სადაც"],
  ["რომელი-იგი", "რომელიც"],
  ["რათამცა", "რადგანაც"],
  ["უკუეთუ", "თუ"],
  ["არამედ", "მაგრამ"],
  ["გარნა", "მაგრამ"],
  ["არაწ", "ისე არა"],
  ["აწ", "ახლა"],
  ["აქა", "აქ"],
  ["მუნ", "იქ"],
  ["მერმე", "შემდეგ"],
  ["ვიდრე", "სანამ"],
  ["ჰმად", "სანამ"],
  ["მაშინ", "მაშინვე"],
  ["ვინმე", "სადმე"],
  ["სადამე", "სადღაც"],
  ["ფრიად", "ძალიან"],
  ["მთაწმინდად", "დიდად"],
  ["მკვიდრად", "სიმშვიდით"],
  ["მარჯვნედ", "სიმტკიცით"],
  ["უთა", "თვით"],
  ["კუალად", "კვლავ"],
  ["მწრაფლ", "სწრაფად"],
  ["მალად", "მალე"],
  ["მაღლად", "მაღლა"],
  ["დიდად", "ძლიერად"],
  ["თავსით", "თავით"],
  ["წინათ", "თავდაპირველად"],
  ["ზედა", "ზევით"],
  ["ზემო", "ზემოთ"],
  ["ქუეშე", "ქვეშ"],
  ["შინა", "შიგნით"],
  ["გარეშე", "გარდა"],
  ["გამო", "გასამხნევებლად"],
  ["ამიერ", "აქედან"],
  ["იმიერ", "იქიდან"],
  ["ამიერითგან", "ამიერიდან"],
  ["მიერი", "მხრიდან"],
  ["მიერით", "მხარეს"],
  ["თანა", "ერთად"],
  ["წინაშე", "წინ"],
  ["თვით", "თავად"],
  ["პირველად", "თავდაპირველად"],
  ["სრულიად", "სრულად"],
  ["ყოვლად", "სრულიად"],
  ["რისა", "რის"],
  ["ვისი", "ვისი"],
  ["ვისა", "ვის"],
  ["მისა", "მის"],
  ["ჩემისა", "ჩემს"],
  ["შენისა", "შენს"],
  ["თჳსით", "თავად"],
  ["თვინიერ", "გარდა"],
  ["ეგე", "ის"],
  ["ესე", "ეს"],
  ["იგი", "იგი"],
  ["სხუაჲ", "სხვა"],
  ["სხუანი", "სხვები"],
  ["სხუათა", "სხვების"],
  ["გარე", "სხვა"],
  ["ყოველი", "ყველა"],
  ["რაოდენი", "რამდენიც"],
  ["არავინ", "ვერცერთი"],
  ["არარაჲ", "არაფერი"],
  ["რომელნი", "რომლებიც"],
  ["ვითარ", "როგორც"],
  ["რაობით", "რადგან"],
  ["მეორე", "სხვა"],
  ["მნებავს", "მინდა"],
  ["გნებავს", "გინდა"],
  ["უნებს", "სურს"],
  ["სცეს", "უნდა"],
  ["სცადა", "ცდილობდა"],
  ["დაესაჯა", "გაუსამართლა"],
  ["იჯმნა", "მიუსაჯა"],
  ["ჯერ-არს", "საჭიროა"],
  ["ჯერ-იყო", "საჭირო იყო"],
  ["იღწოდა", "ცდილობდა"],
  ["იხილა", "დაინახა"],
  ["მოიხილა", "დაათვალიერა"],
  ["ახილვა", "დაინახა"],
  ["შეაჩვენა", "აცნობა"],
  ["ილოცა", "ლოცულობდა"],
  ["ღაღად-ყო", "ხმამაღლა თქვა"],
  ["იწყო", "დაიწყო"],
  ["დაიწყო", "დაიწყო"],
  ["მოუვიდა", "მიადგა"],
  ["მოიყვანა", "მოიყვანა"],
  ["წარვალს", "წამიყვანს"],
  ["შევიდა", "შევიდა"],
  ["განველდა", "გავიდა"],
  ["დადგა", "ადგა"],
  ["დაუდგა", "დაუდგა"],
  ["დაიწყეს", "იწყეს"],
  ["დასცა", "დასცა"],
  ["აღსრულდა", "შესრულდა"],
  ["აღასრულა", "შეასრულა"],
  ["შესძინა", "შეძინა"],
  ["დაიძლია", "დაიმორჩილა"],
  ["დაიხსნა", "იხსნა"],
  ["დავსწერეთ", "დავწერეთ"],
  ["დავიჭირეთ", "დავამკვიდრეთ"],
  ["მოსცა", "მისცა"],
  ["მიჰგვარა", "მიჰყავდა"],
  ["იბრძოდა", "ბრძულობდა"],
  ["არქუა", "უთხრა"],
  ["მითხრობ", "ვამბობ"],
  ["თქვა", "თქვა"],
  ["ჰრქუეს", "უთხრეს"],
  ["არს", "არის"],
  ["იყვნეს", "იყვნენ"],
  ["იყო", "იყო"],
  ["იხილე", "ნახე"],
  ["დედაკაცი", "ქალი"],
  ["ასული", "ქალიშვილი"],
  ["ყრმა", "ყმაწვილი"],
  ["მონაჲ", "მონა"],
  ["მონა", "მონა"],
  ["ნათესავი", "ნათესავი"],
  ["მეუღლე", "მეუღლე"],
  ["მოძღვარი", "მოძღვარი"],
  ["მოძღუარი", "მოძღვარი"],
  ["თანამდებ", "თანამჯდომარე"],
  ["მცა", "გაცილებული"],
  ["ერგასული", "მსახური"],
  ["მსახური", "მსახური"],
  ["დედოფალი", "დედოფალი"],
  ["მეფე", "მეფე"],
  ["მეფენი", "მეფეები"],
  ["მთავარი", "მმართველი"],
  ["მთავარნი", "მმართველები"],
  ["ერისთავი", "ერისთავი"],
  ["ერისთავნი", "ერისთავები"],
  ["სპასპეტი", "ჯარის უფროსი"],
  ["მხედარი", "მხედარი"],
  ["მხედრები", "მხედრები"],
  ["ხალხი", "ხალხი"],
  ["ჯორი", "ცხენი"],
  ["მტრედი", "მტრედი"],
  ["მტერი", "მტერი"],
  ["მძლეველი", "გამარჯვებული"],
  ["ბრძენი", "გონიერი"],
  ["ბილწი", "უწმინდური"],
  ["უგუნური", "სულელი"],
  ["მართალი", "სამართლიანი"],
  ["მართებულნი", "მართებულები"],
  ["ჭეშმარიტ", "ჭეშმარიტი"],
  ["განცდილი", "გამოცდილი"],
  ["ღირსი", "ღირსეული"],
  ["წმიდა", "წმინდა"],
  ["უფალი", "უფალი"],
  ["უფალო", "უფალო"],
  ["ღმერთი", "ღმერთი"],
  ["ანგელოზი", "ანგელოზი"],
  ["ანგელოზნი", "ანგელოზები"],
  ["ქადაგება", "ქადაგება"],
  ["მოწამება", "წამება"],
  ["მოწამე", "წამებული"],
  ["წამება", "წამება"],
  ["სარწმუნოება", "რწმენა"],
  ["ღვაწლი", "ღვაწლი"],
  ["ლოცვა", "ლოცვა"],
  ["მარხვა", "მარხვა"],
  ["საყდარი", "ტახტი"],
  ["დარბაზი", "სასახლე"],
  ["ქალაქი", "ქალაქი"],
  ["ქალაქთა", "ქალაქების"],
  ["სამეფო", "სამეფო"],
  ["საზღუარი", "საზღვარი"],
  ["დასავალი", "სამხრეთი"],
  ["მზახამთარი", "აღმოსავლეთი"],
  ["ქუეყანა", "ქვეყანა"],
  ["სოფლელი", "სოფელი"],
  ["საბრძანებელი", "საცხოვრებელი"],
  ["საფარველი", "თავშესაფარი"],
  ["მკვიდრი", "დასახლებული"],
  ["მკჳდრი", "მკვიდრი"],
  ["კარვი", "კარავი"],
  ["კარვაჲ", "კარავი"],
  ["მთაჲ", "მთა"],
  ["ქვაბი", "გორი"],
  ["ბნელმეტი", "ბნელი"],
  ["ჴუედრეული", "ბნელი ძალა"],
  ["ნათელი", "სინათლე"],
  ["მნათობი", "ციური სხეული"],
  ["მთოვარე", "მთვარე"],
  ["ცაჲ", "ცა"],
  ["ცათა", "ცის"],
  ["ქარი", "ქარი"],
  ["წვიმა", "წვიმა"],
  ["წყალი", "წყალი"],
  ["ხმელი", "მშრალი მიწა"],
  ["ქუეყნისა", "ქვეყნის"],
  ["ქართლისა", "ქართლის"],
  ["საქართველო", "საქართველო"],
  ["სჯული", "კანონი"],
  ["წესი", "წესი"],
  ["წესთაებრ", "წესისამებრ"],
  ["ბრძანება", "ბრძანება"],
  ["ბრძანებაჲ", "ბრძანება"],
  ["შეწყალება", "შეშევება"],
  ["წყალობა", "წყალობა"],
  ["ქცევა", "ქცევა"],
  ["აღსრულება", "სრულყოფა"],
  ["აღთქმა", "აღთქმა"],
  ["განცხადება", "გამჟღავნება"],
  ["მცნება", "ბრძანება"],
  ["სასჯელი", "განაჩენი"],
  ["დასჯა", "დასაჯა"],
  ["სიტყვიერი", "სიტყვიერი"],
  ["სიტყვა", "სიტყვა"],
  ["სიტყუანი", "სიტყვები"],
  ["წიგნი", "წიგნი"],
  ["წიგნთა", "წიგნების"],
  ["საქმე", "საქმე"],
  ["საქმეჲ", "საქმე"],
  ["საქმენი", "საქმეები"],
  ["სიცოცხლე", "სიცოცხლე"],
  ["ცხოვრებაჲ", "ცხოვრება"],
  ["სიკუდილი", "სიკვდილი"],
  ["გონება", "გონება"],
  ["სიმართლე", "სიმართლე"],
  ["სიბრძნე", "სიბრძნე"],
  ["ძალა", "ძალა"],
  ["ძმანი", "ძმები"],
  ["შვილი", "შვილი"],
  ["ძე", "ვაჟი"],
  ["ჯუარი", "ჯვარი"],
  ["ჯუარისა", "ჯვრის"],
  ["სულქველი", "დამხმარე"],
  ["ჴორცი", "ხორცი"],
  ["საღამო", "საღამო"],
  ["ცისკარი", "დილა"],
  ["დღენი", "დღეები"],
  ["ღამენი", "ღამეები"],
  ["წელნი", "წლები"],
  ["ჟამი", "დრო"],
  ["წუთით", "მომენტში"],
  ["პირელი", "პირველი"],
  ["უკანასკნელი", "ბოლო"],
  ["მაჰმად", "მაშინ"],
  ["დასაბამითგან", "თავიდანვე"],
  ["ნუგეშინის-ცემად", "გასამხნევებლად"],
  ["ამათგან", "მათგან"],
  ["მათის", "მათი"],
  ["მისთვის", "მისთვის"],
  ["სულთ-მოსახ", "ბოდიშის მომთხოვნი"],
  ["აქვეყნებ", "გამოხატავს"],
  ["ვინაჲცა", "სადაც"],
  ["განათლებული", "გაგანათლებული"],
] as const;

const prefixVerbRules = [
  {
    from: "აღ",
    to: "ა",
    stems: ["ვიდ", "დგა", "იღო", "იღეს", "იყვან", "იწერა", "ითქვ", "ქცე"],
  },
  {
    from: "გან",
    to: "გა",
    stems: ["ვლო", "კურნ", "თავისუფლ", "წმენდ", "ზიდ", "ვრცელ"],
  },
  {
    from: "შთა",
    to: "ჩა",
    stems: ["ვიდ", "ვლ", "ეშვ", "დგ", "აგონ", "იწერ"],
  },
  {
    from: "წარ",
    to: "წა",
    stems: ["ვიდ", "ვლ", "იღ", "იტან", "აგზავნ", "ავლ", "ესწ"],
  },
  {
    from: "გარდა",
    to: "გადა",
    stems: ["ვიდა", "ვლო", "იღო", "იტან", "ახტ"],
  },
] as const;

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function wordPattern(value: string) {
  return new RegExp(`${beforeBoundary}${escapeRegex(value)}${afterBoundary}`, "gu");
}

interface MutableTranslationState {
  text: string;
  changes: TranslationChange[];
}

function recordChange(
  state: MutableTranslationState,
  from: string,
  to: string,
  layer: TranslationLayer,
  note: string,
) {
  if (from !== to) state.changes.push({ from, to, layer, note });
}

function replaceWords(
  state: MutableTranslationState,
  values: ReadonlyArray<readonly [string, string]>,
  layer: TranslationLayer,
  note: string,
) {
  const sorted = [...values].sort(
    (left, right) => right[0].length - left[0].length,
  );

  for (const [from, to] of sorted) {
    state.text = state.text.replace(wordPattern(from), () => {
      recordChange(state, from, to, layer, note);
      return to;
    });
  }
}

function normalizeScripts(state: MutableTranslationState) {
  state.text = Array.from(state.text, (character) => {
    const replacement =
      asomtavruliMap[character] ?? nuskhuriMap[character] ?? character;
    if (replacement !== character) {
      const script = asomtavruliMap[character] ? "ასომთავრული" : "ნუსხური";
      recordChange(
        state,
        character,
        replacement,
        "ასო-ბგერა",
        `${script} ნიშანი თანამედროვე მხედრულში გადაიწერა.`,
      );
    }
    return replacement;
  }).join("");
}

function expandKaragmas(state: MutableTranslationState) {
  const note =
    "ქარაგმა — ხელნაწერის შემოკლება — სრული ძველქართული ფორმით გაიშალა.";
  const sorted = [...karagmaRules].sort(
    (left, right) => right[0].length - left[0].length,
  );

  const contextualIoane =
    /(?<![\u10A0-\u10FF~\u0483])ი(?:~|\u0483)ე(?=\s+ნათლისმცემელ)/gu;
  state.text = state.text.replace(contextualIoane, (from) => {
    recordChange(state, from, "იოანე", "ქარაგმა", note);
    return "იოანე";
  });

  for (const [from, to] of sorted) {
    const tildeAware = escapeRegex(from).replace(
      "~",
      "(?:~|\\u0483)",
    );
    const pattern = new RegExp(
      `${beforeBoundary}${tildeAware}${afterBoundary}`,
      "gu",
    );
    state.text = state.text.replace(pattern, (match) => {
      recordChange(state, match, to, "ქარაგმა", note);
      return to;
    });
  }
}

function modernizeGraphemes(state: MutableTranslationState) {
  replaceWords(
    state,
    historicalWordRules,
    "ასო-ბგერა",
    "არქაული გრაფემა ან ისტორიული ორთოგრაფია თანამედროვე ეკვივალენტით ჩანაცვლდა.",
  );

  const purposeSuffixWithArchaicLetter = new RegExp(
    `${beforeBoundary}(${wordStem}+)ისათჳს${afterBoundary}`,
    "gu",
  );
  state.text = state.text.replace(
    purposeSuffixWithArchaicLetter,
    (match, stem: string) => {
      const replacement = `${stem}ისთვის`;
      recordChange(
        state,
        match,
        replacement,
        "მორფოლოგია",
        "არქაული -ისათჳს დანიშნულების სუფიქსი თანამედროვე -ისთვის ფორმით გადაიწერა.",
      );
      return replacement;
    },
  );

  const diphthongGenitive = new RegExp(
    `${beforeBoundary}(${wordStem}+)ჲსა${afterBoundary}`,
    "gu",
  );
  state.text = state.text.replace(
    diphthongGenitive,
    (match, stem: string) => {
      const replacement = `${stem}ის`;
      recordChange(
        state,
        match,
        replacement,
        "მორფოლოგია",
        "ნათესაობითის არქაული -ჲსა სუფიქსი თანამედროვე -ის ფორმით ჩანაცვლდა.",
      );
      return replacement;
    },
  );

  const glide =
    new RegExp(`([${georgianConsonants}])უ(?=[${georgianVowels}])`, "gu");
  state.text = state.text.replace(glide, (_match, consonant: string) => {
    recordChange(
      state,
      `${consonant}უ`,
      `${consonant}ვ`,
      "ასო-ბგერა",
      "თანხმოვნის შემდეგი ისტორიული უ ხმოვნიან დიფთონგში ვ-თ ნორმალიზდა.",
    );
    return `${consonant}ვ`;
  });

  state.text = state.text.replace(/([აეიოუ])ჲ/gu, (match, vowel: string) => {
    recordChange(
      state,
      match,
      vowel,
      "ასო-ბგერა",
      "ხმოვანთან დართული არქაული ჲ ამ ფორმაში აღარ გამოითქმის.",
    );
    return vowel;
  });

  const archaicLetters = [
    ["ჲ", "ი"],
    ["ჱ", "ე"],
    ["ჳ", "ვ"],
    ["ჴ", "ხ"],
    ["ჵ", "ჰოი"],
  ] as const;
  for (const [from, to] of archaicLetters) {
    state.text = state.text.replaceAll(from, (match) => {
      recordChange(
        state,
        match,
        to,
        "ასო-ბგერა",
        "ძველი ანბანის ნიშანი შესაბამისი თანამედროვე ასოთი ჩანაცვლდა.",
      );
      return to;
    });
  }
}

function modernizeMorphology(state: MutableTranslationState) {
  const purposeSuffix = new RegExp(
    `${beforeBoundary}(${wordStem}+)ისათვის${afterBoundary}`,
    "gu",
  );
  state.text = state.text.replace(
    purposeSuffix,
    (match, stem: string) => {
      const replacement = `${stem}ისთვის`;
      recordChange(
        state,
        match,
        replacement,
        "მორფოლოგია",
        "არქაული დანიშნულების სუფიქსი -ისათჳს თანამედროვე -ისთვის ფორმით გადაიწერა.",
      );
      return replacement;
    },
  );

  const genitiveSuffix = new RegExp(
    `${beforeBoundary}(${wordStem}{1,})ისა${afterBoundary}`,
    "gu",
  );
  state.text = state.text.replace(
    genitiveSuffix,
    (match, stem: string) => {
      if (match === "უფლისა") return match;
      const replacement = `${stem}ის`;
      recordChange(
        state,
        match,
        replacement,
        "მორფოლოგია",
        "გაფართოებული ნათესაობითი -ისა თანამედროვე -ის ფორმაში შევიდა.",
      );
      return replacement;
    },
  );

  const ergativeSuffix = new RegExp(
    `${beforeBoundary}(${wordStem}{2,})მან${afterBoundary}`,
    "gu",
  );
  state.text = state.text.replace(
    ergativeSuffix,
    (match, stem: string) => {
      const replacement = stem.endsWith("ე")
        ? `${stem.slice(0, -1)}ემ`
        : georgianVowels.includes(stem.at(-1) ?? "")
          ? `${stem}მ`
          : `${stem}მა`;
      recordChange(
        state,
        match,
        replacement,
        "მორფოლოგია",
        "არქაული ერგატიული -მან ფუძის ხმოვან/თანხმოვან ბუნებასთან შესაბამისი თანამედროვე ფორმით ჩანაცვლდა.",
      );
      return replacement;
    },
  );
}

function modernizeVerbs(state: MutableTranslationState) {
  for (const rule of prefixVerbRules) {
    const stems = rule.stems.map(escapeRegex).join("|");
    const pattern = new RegExp(
      `${beforeBoundary}${rule.from}((?:${stems})${georgianLetters}*)${afterBoundary}`,
      "gu",
    );
    state.text = state.text.replace(pattern, (match, stem: string) => {
      const replacement = `${rule.to}${stem}`;
      recordChange(
        state,
        match,
        replacement,
        "ზმნისწინი",
        "არქაული ზმნისწინი თანამედროვე ფორმით ჩანაცვლდა; მხოლოდ ცნობილ ზმნურ ფუძეებზე.",
      );
      return replacement;
    });
  }
}

export function translateOldGeorgian(
  source: string,
  options: TranslationOptions = {},
): TranslationResult {
  const legacyEncoding = decodeLegacyGeorgian(
    source,
    options.legacyEncoding ?? "auto",
  );
  const state: MutableTranslationState = {
    text: legacyEncoding.text.normalize("NFC"),
    changes: [],
  };

  normalizeScripts(state);
  expandKaragmas(state);
  replaceWords(
    state,
    archaicVerbRules,
    "ზმნისწინი",
    "ხანმეტ-ჰაემეტური ან ძველი ზმნური ფორმა ბუნებრივ თანამედროვე ეკვივალენტით გადაიწერა.",
  );
  modernizeGraphemes(state);
  modernizeMorphology(state);
  modernizeVerbs(state);
  replaceWords(
    state,
    OLD_GEORGIAN_LEXICON,
    "ლექსიკა",
    "კლასიკური სიტყვა ან ფრაზა ბუნებრივი თანამედროვე ეკვივალენტით ჩანაცვლდა.",
  );

  return {
    text: state.text,
    changes: state.changes,
    legacyEncoding,
    stats: {
      sourceCharacters: source.length,
      translatedCharacters: state.text.length,
      changeCount: state.changes.length,
    },
  };
}

export function translateDocumentPages(
  sources: string[],
  options: TranslationOptions = {},
): TranslationPage[] {
  return sources.map((source, index) => ({
    number: index + 1,
    source,
    translated: translateOldGeorgian(source, options),
  }));
}

export function joinTranslatedPages(pages: TranslationPage[]) {
  return pages.map((page) => page.translated.text).join("\n\n");
}
