import type { Metadata } from "next";
import { DecoderWorkbench } from "./decoder-workbench";
import styles from "./decoder.module.css";

export const metadata: Metadata = {
  title: "ენობრივი დეკოდერი — ქარაგმა",
  description:
    "ქართული ტექსტის მართლწერის, სტილის, პერიფრაზისა და ნასესხობების ინტერაქტიული დეკოდერი",
};

export default function DecoderPage() {
  return (
    <>
      <main className={styles.page}>
        <DecoderWorkbench />
      </main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>
              სიტყვათლაბორატორია — ქართული ენის ცოცხალი კოდი
            </strong>
            <p>
              საგანმანათლებლო პროექტი ქართული ენის სწავლებისა და
              პოპულარიზაციისთვის.
            </p>
          </div>
          <div className="footer-reference">
            <p>
              საცნობარო მასალა: ქართული ენის ეროვნული კორპუსი · ორთოგრაფიული
              ლექსიკონი
            </p>
            <span>v1.0 · 2025</span>
          </div>
        </div>
      </footer>
    </>
  );
}
