import type { Metadata } from "next";
import { LabStudio } from "./lab-studio";
import styles from "./lab.module.css";

export const metadata: Metadata = {
  title: "სინტაქსური სტუდია — ქარაგმა",
  description: "ქართული ენის ფონემების, სინტაქსისა და რეცენზიის ინტერაქტიული სტუდია",
};

export default function LabPage() {
  return (
    <>
      <main className={styles.page}>
        <LabStudio />
      </main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>სიტყვათლაბორატორია — ქართული ენის ცოცხალი კოდი</strong>
            <p>საგანმანათლებლო პროექტი ქართული ენის სწავლებისა და პოპულარიზაციისთვის.</p>
          </div>
          <div className="footer-reference">
            <p>საცნობარო მასალა: ქართული ენის ეროვნული კორპუსი · ორთოგრაფიული ლექსიკონი</p>
            <span>v1.0 · 2025</span>
          </div>
        </div>
      </footer>
    </>
  );
}
