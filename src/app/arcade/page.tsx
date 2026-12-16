import type { Metadata } from "next";
import { ArcadeGame } from "./arcade-game";
import styles from "./arcade.module.css";
import { SiteFooter } from "@/components/site-footer";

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
      <SiteFooter />
    </>
  );
}
