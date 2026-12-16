import type { Metadata } from "next";
import { JetBrains_Mono, Noto_Sans_Georgian } from "next/font/google";
import { Navbar } from "@/components/navbar";
import "./globals.css";

const georgian = Noto_Sans_Georgian({
  variable: "--font-georgian",
  subsets: ["georgian", "latin"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ქარაგმა — ქართული ენის ცოცხალი კოდი",
  description: "ქართული ენის ინტერაქტიული რესურსი",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ka" className={`${georgian.variable} ${mono.variable}`}>
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
