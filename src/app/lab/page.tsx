import type { Metadata } from "next";
import { LabStudio } from "./lab-studio";
import styles from "./lab.module.css";
import { SiteFooter } from "@/components/site-footer";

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
      <SiteFooter />
    </>
  );
}
