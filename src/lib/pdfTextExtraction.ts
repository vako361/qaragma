interface PdfTextExtractionOptions {
  workerSrc?: string;
}

function textItemHasEndOfLine(item: unknown): item is { str: string; hasEOL: boolean } {
  return (
    typeof item === "object" &&
    item !== null &&
    "str" in item &&
    typeof item.str === "string" &&
    "hasEOL" in item &&
    typeof item.hasEOL === "boolean"
  );
}

export async function extractPdfTextPages(
  source: ArrayBuffer | Uint8Array,
  options: PdfTextExtractionOptions = {},
) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  if (options.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = options.workerSrc;
  }

  const data =
    source instanceof Uint8Array
      ? new Uint8Array(source)
      : new Uint8Array(source);
  const loadingTask = pdfjs.getDocument({
    data,
    useSystemFonts: true,
  });

  try {
    const document = await loadingTask.promise;
    const extracted: string[] = [];

    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      let pageText = "";
      let line = "";

      for (const item of content.items) {
        if (!textItemHasEndOfLine(item)) continue;
        line += `${item.str.replaceAll("\u0000", "")} `;
        if (item.hasEOL) {
          pageText += `${line.trimEnd()}\n`;
          line = "";
        }
      }

      if (line) pageText += line.trimEnd();
      extracted.push(pageText);
    }

    return extracted;
  } finally {
    await loadingTask.destroy();
  }
}
