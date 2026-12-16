# ქარაგმა

ქართული ენის ინტერაქტიული რესურსი, შექმნილი Next.js-ით.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run `npm run lint` and `npx tsc --noEmit` to check the project. `npm run build` creates a static export in `out/`.

The app includes the `/arcade`, `/lab`, `/decoder`, and `/archive` modules. `/xray` renders the decoder as a backward-compatible route. The static export uses directory routes, so links remain valid on ordinary static hosts. The QR code encodes the current page URL, so use an address accessible to other devices when sharing it.
