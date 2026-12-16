import type { Metadata } from "next";
import { ArchiveWorkbench } from "./archive-workbench";
import styles from "./archive.module.css";

export const metadata: Metadata = {
  title: "დაკარგული ასოების არქივი — ქარაგმა",
  description:
    "დაკარგული ქართული ასოები, ძველი ორთოგრაფია და ქარაგმას ინტერაქტიული გადამყვანი",
};

export default function ArchivePage() {
  return (
    <>
      <main className={styles.page}>
        <ArchiveWorkbench />
      </main>
      <footer className={`site-footer ${styles.archiveFooter}`}>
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
              წყარო: ძველი ქართული ანბანი და ორთოგრაფია · უნიკოდის ქართული
              ბლოკი (U+10F1–10F5)
            </p>
            <span>v1.0 · 2025</span>
          </div>
        </div>
      </footer>
    </>
  );
}
