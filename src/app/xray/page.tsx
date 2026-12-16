import type { Metadata } from "next";
import { XrayRedirect } from "./xray-redirect";

export const metadata: Metadata = {
  title: "ენობრივი დეკოდერი — ქარაგმა",
};

export default function XrayPage() {
  return (
    <main
      style={{
        minHeight: "60vh",
        display: "grid",
        placeItems: "center",
        padding: 32,
        textAlign: "center",
      }}
    >
      <XrayRedirect />
    </main>
  );
}
