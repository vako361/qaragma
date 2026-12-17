# ქარაგმა

ქართული ენის ინტერაქტიული, სამ-მარშრუტიანი რესურსი, შექმნილი Next.js-ით.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run `npm run lint` and `npx tsc --noEmit` to check the project. `npm run build` creates a static export in `out/`.

## Routes

- `/` — მთავარი პრეზენტაციული გვერდი.
- `/translator` — მთავარი, 100% client-side PDF და ტექსტის მთარგმნელი ძველი ქართულიდან თანამედროვე ქართულზე; ამავე გვერდზე ჩანს ხუთი ამოღებული ასოს მოკლე ცნობარი.
- `/arcade` — ბარბარიზმებისა და ნორმატიული ფორმების 2D თამაში.

The arcade uses course targets including `ვშეურაცხყოფ → შეურაცხვყოფ` and the corrected normative pair `უარყვია → უარუყვია`. Its friendly adapted-loanword orbs are `ოთახი`, `საათი`, and `ბალიში`.

The static export uses directory routes. The QR code encodes the current page URL, so use an address accessible to other devices when sharing it.
