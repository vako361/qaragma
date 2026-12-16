import { PDFDocument, PDFFont, PDFPage, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import type { TranslationPage } from "./oldGeorgianTranslator";

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 54;

export interface TranslatedPdfOptions {
  fontBytes?: ArrayBuffer | Uint8Array;
}

function splitLongWord(
  word: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
) {
  const parts: string[] = [];
  let current = "";

  for (const character of word) {
    if (font.widthOfTextAtSize(`${current}${character}`, fontSize) <= maxWidth) {
      current += character;
    } else {
      if (current) parts.push(current);
      current = character;
    }
  }
  if (current) parts.push(current);
  return parts;
}

function wrapParagraph(
  paragraph: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
) {
  if (!paragraph) return [""];

  const words = paragraph.split(/\s+/u).flatMap((word) =>
    splitLongWord(word, font, fontSize, maxWidth),
  );
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (!line || font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawFooter(page: PDFPage, font: PDFFont, number: number) {
  page.drawLine({
    start: { x: MARGIN, y: 34 },
    end: { x: PAGE_WIDTH - MARGIN, y: 34 },
    color: rgb(0.88, 0.83, 0.73),
    thickness: 0.7,
  });
  page.drawText("ქარაგმა · თანამედროვე ქართული თარგმანი", {
    x: MARGIN,
    y: 19,
    size: 8,
    font,
    color: rgb(0.38, 0.4, 0.41),
  });
  page.drawText(String(number).padStart(2, "0"), {
    x: PAGE_WIDTH - MARGIN - 14,
    y: 19,
    size: 8,
    font,
    color: rgb(0.62, 0.16, 0.17),
  });
}

function drawPageHeader(
  page: PDFPage,
  font: PDFFont,
  sourcePage: number,
  continued: boolean,
) {
  page.drawRectangle({
    x: 0,
    y: PAGE_HEIGHT - 82,
    width: PAGE_WIDTH,
    height: 82,
    color: rgb(0.98, 0.97, 0.95),
  });
  page.drawText("ქარაგმა", {
    x: MARGIN,
    y: PAGE_HEIGHT - 45,
    size: 15,
    font,
    color: rgb(0.62, 0.16, 0.17),
  });
  page.drawText(continued ? "თარგმანი · გაგრძელება" : "თანამედროვე ქართული თარგმანი", {
    x: MARGIN,
    y: PAGE_HEIGHT - 65,
    size: 9,
    font,
    color: rgb(0.35, 0.38, 0.42),
  });
  page.drawText(`წყაროს გვერდი ${sourcePage}`, {
    x: PAGE_WIDTH - MARGIN - 92,
    y: PAGE_HEIGHT - 52,
    size: 9,
    font,
    color: rgb(0.35, 0.38, 0.42),
  });
}

async function loadGeorgianFont(
  fontBytes?: ArrayBuffer | Uint8Array,
) {
  if (fontBytes) {
    return fontBytes instanceof Uint8Array
      ? new Uint8Array(fontBytes)
      : new Uint8Array(fontBytes);
  }

  const response = await fetch("/fonts/NotoSansGeorgian-Regular.ttf");
  if (!response.ok) {
    throw new Error(
      `ქართული შრიფტის ჩატვირთვა ვერ მოხერხდა (${response.status}).`,
    );
  }
  return new Uint8Array(await response.arrayBuffer());
}

export async function generateTranslatedPdfBytes(
  pages: TranslationPage[],
  options: TranslatedPdfOptions = {},
) {
  const document = await PDFDocument.create();
  document.registerFontkit(fontkit);
  const font = await document.embedFont(await loadGeorgianFont(options.fontBytes), {
    subset: true,
  });
  document.setTitle("ქარაგმა — თანამედროვე ქართული თარგმანი");
  document.setAuthor("ქარაგმა");
  document.setSubject("ძველი ქართული ტექსტის თანამედროვე ქართული თარგმანი");
  document.setCreator("Karagma Georgian Translator");

  const bodySize = 11.2;
  const lineHeight = 17.5;
  const maxWidth = PAGE_WIDTH - MARGIN * 2;
  const topY = PAGE_HEIGHT - 112;
  const minimumY = 58;
  let outputPageNumber = 0;

  for (const translatedPage of pages) {
    const paragraphs = translatedPage.translated.text.split(/\n/u);
    let page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    outputPageNumber += 1;
    drawPageHeader(page, font, translatedPage.number, false);
    let y = topY;

    for (const paragraph of paragraphs) {
      const lines = wrapParagraph(paragraph, font, bodySize, maxWidth);
      for (const line of lines) {
        if (y < minimumY) {
          drawFooter(page, font, outputPageNumber);
          page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
          outputPageNumber += 1;
          drawPageHeader(page, font, translatedPage.number, true);
          y = topY;
        }
        if (line) {
          page.drawText(line, {
            x: MARGIN,
            y,
            font,
            size: bodySize,
            color: rgb(0.12, 0.15, 0.17),
          });
        }
        y -= lineHeight;
      }
    }
    drawFooter(page, font, outputPageNumber);
  }

  if (pages.length === 0) {
    const page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    drawPageHeader(page, font, 1, false);
    page.drawText("თარგმანისთვის ტექსტი ჯერ არ არის დამატებული.", {
      x: MARGIN,
      y: topY,
      size: bodySize,
      font,
      color: rgb(0.35, 0.38, 0.42),
    });
    drawFooter(page, font, 1);
  }

  return document.save();
}

export async function generateTranslatedPdf(
  pages: TranslationPage[],
  options: TranslatedPdfOptions = {},
) {
  const bytes = await generateTranslatedPdfBytes(pages, options);
  const blobBytes = new Uint8Array(bytes.byteLength);
  blobBytes.set(bytes);
  return new Blob([blobBytes.buffer], { type: "application/pdf" });
}
