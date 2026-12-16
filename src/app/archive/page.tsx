import type { Metadata } from "next";
import { ArchiveWorkbench } from "./archive-workbench";
import styles from "./archive.module.css";
import { SiteFooter } from "@/components/site-footer";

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
      <SiteFooter
        source="წყარო: ძველი ქართული ანბანი და ორთოგრაფია · უნიკოდის ქართული ბლოკი (U+10F1–10F5)"
      />
    </>
  );
}
