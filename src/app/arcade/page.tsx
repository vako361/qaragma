import type { Metadata } from "next";
import { ArcadeGame } from "./arcade-game";
import styles from "./arcade.module.css";

export const metadata: Metadata = {
  title: "ბარბარიზმების ბასტიონი — ქარაგმა",
  description: "ქართული ენის საგანმანათლებლო 2D არკადა",
};

export default function ArcadePage() {
  return (
    <>
      <main className={styles.page}>
        <ArcadeGame />
      </main>
      <footer className={styles.siteFooter}>
        <div className={styles.footerInner}>
          <div>
            <strong>ქარაგმა — ქართული ენის ცოცხალი კოდი</strong>
            <p>საგანმანათლებლო პროექტი ქართული ენის სწავლებისა და პოპულარიზაციისთვის.</p>
          </div>
          <div className={styles.footerReference}>
            <p>საცნობარო მასალა: ქართული ენის ეროვნული კორპუსი · ორთოგრაფიული ლექსიკონი</p>
            <span>v2.0 · 2025</span>
          </div>
        </div>
      </footer>
    </>
  );
}
