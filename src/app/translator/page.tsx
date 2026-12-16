import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { TranslatorStudio } from "./translator-studio";
import styles from "./translator.module.css";

export const metadata: Metadata = {
  title: "ძველი ქართულიდან თანამედროვე ქართულზე — ქარაგმა",
  description:
    "PDF და ტექსტის ლოკალური მთარგმნელი ძველი ქართულიდან თანამედროვე ქართულ ენაზე, ქარაგმების განმარტებებით.",
};

export default function TranslatorPage() {
  return (
    <>
      <main className={styles.page}>
        <TranslatorStudio />
      </main>
      <SiteFooter
        source="წყარო: ძველი ქართული ტექსტები · ქარაგმები · კლასიკური ორთოგრაფია"
        version="Local engine · v1.0"
      />
    </>
  );
}
