"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

const links = [
  { href: "/", label: "მთავარი" },
  { href: "/translator", label: "მთარგმნელი", primary: true },
  { href: "/arcade", label: "ბასტიონი" },
  { href: "/lab", label: "ლაბორატორია" },
  { href: "/decoder", label: "დეკოდერი" },
  { href: "/archive", label: "არქივი" },
];

function isActive(pathname: string, href: string) {
  const normalizedPath = pathname.replace(/\/$/, "") || "/";
  const normalizedHref = href.replace(/\/$/, "") || "/";
  return (
    normalizedPath === normalizedHref ||
    (normalizedPath === "/xray" && normalizedHref === "/decoder")
  );
}

function QrIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="2.5" y="2.5" width="5.5" height="5.5" rx=".5" />
      <rect x="12" y="2.5" width="5.5" height="5.5" rx=".5" />
      <rect x="2.5" y="12" width="5.5" height="5.5" rx=".5" />
      <path d="M12 12h2v2h-2zm4 0h1.5v3M12 17.5h2.5M17.5 17.5h-1" />
    </svg>
  );
}

function QrModal({ url, onClose }: { url: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => { element?.close(); };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="qr-dialog"
      aria-labelledby="qr-title"
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === "Escape") event.currentTarget.close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="qr-dialog-heading">
        <h2 id="qr-title">QR კოდი</h2>
        <button type="button" className="close-button" aria-label="დახურვა" onClick={() => dialog.current?.close()}>×</button>
      </div>
      <p>დაასკანერე კოდი და გახსენი გვერდი შენს მოწყობილობაზე.</p>
      <div className="qr-code"><QRCodeSVG value={url} size={220} marginSize={2} title="გვერდის QR კოდი" /></div>
      <a href={url}>{url}</a>
    </dialog>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;

  const openQr = () => {
    setMenuPath(null);
    setQrUrl(window.location.href);
  };

  return (
    <>
      <header className="site-header">
        <div className="container nav-inner">
          <Link className="brand" href="/" onClick={() => setMenuPath(null)}><span className="brand-mark">ქ</span><span>ქარაგმა</span></Link>
          <nav className="desktop-nav" aria-label="მთავარი ნავიგაცია">
            {links.map((link) => <Link key={link.href} className={link.primary ? "nav-primary" : undefined} href={link.href} prefetch={false} aria-current={isActive(pathname, link.href) ? "page" : undefined}>{link.label}</Link>)}
          </nav>
          <div className="nav-actions">
            <button type="button" className="qr-button" onClick={openQr} aria-label="QR კოდი"><QrIcon /><span>QR კოდი</span></button>
            <button type="button" className="menu-button" aria-label={menuOpen ? "მენიუს დახურვა" : "მენიუს გახსნა"} aria-expanded={menuOpen} aria-controls="mobile-nav" onClick={() => setMenuPath(menuOpen ? null : pathname)}>{menuOpen ? "×" : "☰"}</button>
          </div>
        </div>
        {menuOpen && <nav id="mobile-nav" className="mobile-nav" aria-label="მობილური ნავიგაცია">
          {links.map((link) => <Link key={link.href} className={link.primary ? "nav-primary" : undefined} href={link.href} prefetch={false} aria-current={isActive(pathname, link.href) ? "page" : undefined} onClick={() => setMenuPath(null)}>{link.label}<span aria-hidden="true">→</span></Link>)}
          <button type="button" onClick={openQr}><QrIcon /> QR კოდი</button>
        </nav>}
      </header>
      {menuOpen && <button className="menu-scrim" type="button" aria-label="მენიუს დახურვა" onClick={() => setMenuPath(null)} />}
      {qrUrl && <QrModal url={qrUrl} onClose={() => setQrUrl(null)} />}
    </>
  );
}
