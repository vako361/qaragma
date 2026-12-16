import type { Metadata } from "next";
import DecoderPage from "@/app/decoder/page";

export const metadata: Metadata = {
  title: "ენობრივი დეკოდერი — ქარაგმა",
};

export default function XrayPage() {
  return <DecoderPage />;
}
