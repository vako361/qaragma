export type LegacyGeorgianEncodingMode = "auto" | "on" | "off";

export interface LegacyGeorgianDecodeResult {
  text: string;
  convertedFromLegacy: boolean;
  detectedWordCount: number;
}

const legacyMap: Readonly<Record<string, string>> = {
  a: "ა",
  b: "ბ",
  g: "გ",
  d: "დ",
  e: "ე",
  v: "ვ",
  z: "ზ",
  i: "ი",
  k: "კ",
  l: "ლ",
  m: "მ",
  n: "ნ",
  o: "ო",
  p: "პ",
  r: "რ",
  s: "ს",
  t: "ტ",
  u: "უ",
  f: "ფ",
  q: "ქ",
  y: "ყ",
  c: "ც",
  w: "წ",
  x: "ხ",
  j: "ჯ",
  h: "ჰ",
  T: "თ",
  J: "ჟ",
  R: "ღ",
  S: "შ",
  C: "ჩ",
  Z: "ძ",
  W: "ჭ",
  Y: "ჲ",
  Q: "ჴ",
  P: "პ",
  H: "ჰ",
};

// LitNusx extraction can retain these uppercase glyphs and a kerning marker.
const structuralLegacyCharacters = new Set(["K"]);

const englishWords = new Set([
  "and",
  "are",
  "at",
  "book",
  "by",
  "com",
  "download",
  "email",
  "english",
  "example",
  "file",
  "for",
  "from",
  "hello",
  "https",
  "of",
  "or",
  "page",
  "pdf",
  "text",
  "the",
  "this",
  "to",
  "tbilisi",
  "url",
  "was",
  "with",
  "world",
]);

const strongLegacyRoots =
  /(?:daviTn|qaragm|sityv|rameTu|aramed|viTarca|winaSe|yovlad|uKun|RmerT|sedgen|saRvT|beWdur|zveli|zvel|gaxsna|angeloz)/i;

const protectedLatinPattern =
  /(?:\b(?:https?|ftp):\/\/[^\s<>"')]+|\bwww\.[^\s<>"')]+|\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b|\b[\w-]+\.(?:pdf|docx?|odt|rtf|txt|html?|zip|jpg|jpeg|png)\b)/giu;

const candidateTokenPattern =
  /[A-Za-z]+(?:[~$&%@]+[A-Za-z]*)*(?:[~$&%@]+)?/gu;

const karagmaNormalizationRules: ReadonlyArray<
  readonly [RegExp, string]
> = [
  [/\bR\s*o[~$&%@]+(?=\s*(?:[;,:.)-]|$))/gu, "RmerTo"],
  [/\bu\s*K[~$&%@]+isa\b/gu, "uflisa"],
  [/\bu\s*K[~$&%@]+o\b/gu, "ufalo"],
  [/\bu\s*K[~$&%@]+sa\b/gu, "ufalsa"],
  [/\br[~$&%@]+(?=\s*(?:[;,:.)-]|$))/gu, "rameTu"],
  [/\bad[~$&%@]+(?=\s*(?:[;,:.)-]|$))/gu, "aramed"],
  [/\bx\s*[~$&%@]+(?=\s*(?:[;,:.)-]|$))/gu, "xolo"],
  [/\bd\s*b[~$&%@]+a\b/gu, "dideba"],
  [/\bf[~$&%@]+d\b/gu, "friad"],
  [/\bv[~$&%@]+a\b/gu, "viTarca"],
  [/\bw[~$&%@]+e\b/gu, "winaSe"],
  [/\by[~$&%@]+d\b/gu, "yovlad"],
  [/\bw(?:a)?[~$&%@]+sa\b/gu, "wmidasa"],
  [/\buk[~$&%@]+e\b/gu, "ukunisamde"],
];

function protectStructuredLatin(text: string) {
  const protectedValues: string[] = [];
  const protectedText = text.replace(protectedLatinPattern, (value) => {
    const index = protectedValues.push(value) - 1;
    return `\uE000${index}\uE001`;
  });

  return {
    protectedText,
    restore(value: string) {
      return value.replace(
        /\uE000(\d+)\uE001/gu,
        (_match, index: string) => protectedValues[Number(index)] ?? "",
      );
    },
  };
}

function tokensIn(text: string) {
  return text.match(candidateTokenPattern) ?? [];
}

function looksLikeEnglishLine(line: string) {
  const words = tokensIn(line)
    .map((word) => word.toLowerCase().replace(/[^a-z]/gu, ""))
    .filter(Boolean);
  const englishCount = words.filter((word) => englishWords.has(word)).length;
  const hasSentenceOpening = /^[A-Z][a-z]+(?:\s+[a-z]+){2,}/u.test(line.trim());
  return englishCount >= 2 || (englishCount >= 1 && hasSentenceOpening);
}

function hasLegacySignal(line: string) {
  for (const token of tokensIn(line)) {
    if (/[-~$&%@]/u.test(token) && /[A-Za-z]/u.test(token)) return true;
    if (strongLegacyRoots.test(token)) return true;
    if (/[A-Za-z][TSRCZWJY]/u.test(token)) return true;
    if (/^(?:ebiT|ebis|iT|Ta|Si|ad|Y)$/u.test(token.slice(-4))) return true;
    if (/(?:ebiT|ebis|iT|Ta|Si|ad|Y)$/u.test(token)) return true;
  }
  return false;
}

function isLegacyCandidateLine(line: string) {
  const tokens = tokensIn(line);
  if (looksLikeEnglishLine(line)) return false;
  if (!tokens.length) return /[\u10A0-\u10FF][~$&%@]/u.test(line);
  if (/[\u10A0-\u10FF]/u.test(line)) {
    return tokens.some((token) => hasLegacySignal(token));
  }
  return tokens.some((token) => {
    const letters = token.replace(/[^A-Za-z]/gu, "");
    return (
      letters.length > 0 &&
      [...letters].every(
        (letter) =>
          letter in legacyMap || structuralLegacyCharacters.has(letter),
      )
    );
  });
}

function normalizeKaragmaForms(text: string) {
  return karagmaNormalizationRules.reduce(
    (current, [pattern, replacement]) => current.replace(pattern, replacement),
    text,
  );
}

function decodeLine(line: string) {
  let normalized = normalizeKaragmaForms(line);
  let detectedWordCount = 0;
  normalized = normalized.replace(
    /([\u10A0-\u10FF])[$&%@]/gu,
    (_match, letter: string) => {
      detectedWordCount += 1;
      return `${letter}~`;
    },
  );
  const text = normalized.replace(candidateTokenPattern, (token) => {
    const letters = token.replace(/[~$&%@]/gu, "");
    if (/^[A-Z]{2,}$/u.test(letters) && !/[YQ]/u.test(letters)) return token;
    if (
      ![...letters].every(
        (letter) =>
          letter in legacyMap || structuralLegacyCharacters.has(letter),
      )
    ) {
      return token;
    }

    const converted = [...token]
      .map((character) => {
        if (character in legacyMap) return legacyMap[character];
        if (structuralLegacyCharacters.has(character)) return "";
        if (/[~$&%@]/u.test(character)) return "~";
        return character;
      })
      .join("");

    if (converted !== token) detectedWordCount += 1;
    return converted;
  });

  return { text, detectedWordCount };
}

export function decodeLegacyGeorgian(
  source: string,
  mode: LegacyGeorgianEncodingMode = "auto",
): LegacyGeorgianDecodeResult {
  if (mode === "off" || !source) {
    return {
      text: source,
      convertedFromLegacy: false,
      detectedWordCount: 0,
    };
  }

  const { protectedText, restore } = protectStructuredLatin(source);
  const lines = protectedText.split(/(\r?\n)/u);
  const contentLines = lines.filter((_line, index) => index % 2 === 0);
  const directLegacyLines = contentLines.map(hasLegacySignal);
  const documentHasLegacyContext = directLegacyLines.some(Boolean);
  let detectedWordCount = 0;

  const decoded = lines.map((line, index) => {
    if (index % 2 === 1) return line;

    const lineIndex = index / 2;
    const shouldDecode =
      mode === "on"
        ? isLegacyCandidateLine(line)
        : hasLegacySignal(line) ||
          (documentHasLegacyContext &&
            (directLegacyLines[lineIndex - 1] ||
              directLegacyLines[lineIndex + 1] ||
              isLegacyCandidateLine(line)));

    if (!shouldDecode || looksLikeEnglishLine(line)) return line;
    const result = decodeLine(line);
    detectedWordCount += result.detectedWordCount;
    return result.text;
  });

  const text = restore(decoded.join(""));
  return {
    text,
    convertedFromLegacy: detectedWordCount > 0,
    detectedWordCount,
  };
}
