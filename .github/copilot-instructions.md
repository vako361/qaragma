# Project Context: ქარაგმა (karagma-ge)

## 1. Architecture & Stack
- **Brand Identity:** **ქარაგმა — ქართული ენის ცოცხალი კოდი** (`karagma-ge`). Named after the Old Georgian manuscript abbreviation mark (*ქარაგმა*).
- **Framework:** Next.js 15+ (App Router, `src/` directory, `output: 'export'`).
- **Language & Styling:** TypeScript + Tailwind CSS (`Noto Sans Georgian` & `JetBrains Mono`).
- **State & Storage:** 100% Client-Side (`React hooks` + `localStorage` for high scores). No backend or database.
- **UI Source of Truth:** Always match the exact layout, colors, spacing, responsiveness, and component hierarchy from the provided **Figma frame/link**.

## 2. Routes (`src/app/`)
1. `/` (`page.tsx`) — Landing page for **„ქარაგმა“** with module cards and a QR code modal (`qrcode.react`) for live classroom demo.
2. `/translator` (`translator/page.tsx`) — **„ძველი ქართული → თანამედროვე ქართული“** flagship PDF and text translation studio. The deterministic, client-side engine in `src/lib/oldGeorgianTranslator.ts` normalizes scripts, expands `ქარაგმები`, modernizes orthography and morphology, and tracks every change.
3. `/arcade` (`arcade/page.tsx`) — **„ბარბარიზმების ბასტიონი“** (HTML5 `<canvas>` 2D arcade game).
4. `/xray` and `/decoder` — **„ტექსტის ლინგვისტური რენტგენი“** (Live Georgian Regex analyzer).
5. `/lab` (`lab/page.tsx`) — **„სინტაქსისა და ევოლუციის სტუდია“** (120 word-order permutations).
6. `/archive` (`archive/page.tsx`) — Interactive archive for the 5 archaic Georgian letters `ჲ, ჱ, ჳ, ჴ, ჵ` and Old Georgian *ქარაგმა* abbreviations.

## 3. Core Functional Logic & Georgian Linguistic Data

### A. `/arcade` — 2D Canvas Game ("ბარბარიზმების ბასტიონი")
- Implement a 60 FPS `requestAnimationFrame` loop with keyboard (`ArrowLeft`/`ArrowRight`/`Space`) AND mobile touch controls + Web Audio API sound effects.
- **Enemy Meteors (Shoot to destroy -> transforms into correct Georgian word):**
  - `რებრენდინგი` → `განახლება`
  - `დედლაინი` → `ბოლო ვადა`
  - `შოპინგი` → `საყიდლები`
  - `ათი წლის უკან` → `ათი წლის წინ`
  - `ვშეურაცხყოფ` → `შეურაცხვყოფ`
  - `ტეხავს` → `ტეხს`
- **Friendly Orbs (DO NOT SHOOT — adapted loanwords; shooting reduces shield HP):**
  - `ოთახი`, `საათი`, `ბალიში`

### B. `/xray` — Live Georgian Regex Engine
- **Important Regex Rule:** JavaScript `\b` does NOT work with Georgian Unicode (`\u10A0-\u10FF`). Always use custom boundaries: `(?<![\u10A0-\u10FF])` and `(?![\u10A0-\u10FF])`.
- Highlight and explain matches in real time with 1-click replacement:
  - **Barbarisms / Morphology (Amber):** `ვშეურაცხყოფ` (`შეურაცხვყოფ`), `უარუყვია` (`უარყვია`), `ტეხავს` (`ტეხს`), `წყვიტავს` (`წყვეტს`), `ათი წლის უკან` (`ათი წლის წინ`), `თეთრათ` (`თეთრად`), `2002 წელში` (`2002 წელს`).
  - **Reported Speech & Desemantization (Purple):** Words ending in `-მეთქი`, `-თქო`, `-ო` + auxiliary constructions like `მოდი ვნახოთ`, `უნდა წახვიდე`.
  - **Adapted Loanwords (Emerald):** `ოთახი`, `საათი`, `ბალიში`.

### C. `/lab` — Syntax Permutations & Archaic Archive
- Calculate all $5! = 120$ permutations of `["მამამ", "შვილს", "დაგვიანებული", "პასუხი", "დაუბრუნა"]`, scoring each for stylistic naturalness (0–100%).
- Interactive converter demonstrating the 5 removed Georgian letters (`ჲ`, `ჱ`, `ჳ`, `ჴ`, `ჵ`) and classic Old Georgian *ქარაგმა* abbreviations (`ღმერთი → ღ~ი`, `ჩვენ → ჩ~ნ`, `რამეთუ → რ~`, `არამედ → ა~დ`, `გიორგი → გ~ი`).

### D. `/translator` — Old Georgian → Modern Georgian
- Keep translation fully deterministic and client-side; never send uploaded PDF or pasted text to a server.
- Normalize Asomtavruli and Nuskhuri, expand `ქარაგმები`, modernize archaic orthography, verb preverbs, morphology, and the 150+ word classical lexicon in `src/lib/oldGeorgianTranslator.ts`.
- Use `pdfjs-dist` for page-by-page selectable-text extraction and `pdf-lib` with the bundled Noto Sans Georgian font for Unicode-safe downloadable PDFs.
- Preserve source page boundaries, show paginated output as the reliable mobile fallback, and expose optional layer-based linguistic annotations.

## 4. Build Order
1. Setup Next.js config, Google Fonts, and shared responsive Navbar/QR Modal from Figma.
2. Build `/` (Home) with `/translator` as the flagship first CTA and module card.
3. Build `/translator` with the local engine, PDF extraction, Unicode PDF generation, preview, and annotation layers.
4. Build `/arcade` (UI shell from Figma + 2D Canvas engine & Web Audio API).
5. Build `/xray` (UI shell from Figma + Georgian Unicode Regex engine).
6. Build `/lab` and `/archive` for syntax, archaic letters, and Karagma conversion.