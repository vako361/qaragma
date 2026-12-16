import type { Metadata } from "next";
import { DecoderWorkbench } from "./decoder-workbench";
import styles from "./decoder.module.css";
import { SiteFooter } from "@/components/site-footer";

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
      <SiteFooter />
    </>
  );
}
