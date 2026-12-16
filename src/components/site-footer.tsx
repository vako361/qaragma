import Link from "next/link";

const links = [
  { href: "/", label: "მთავარი" },
  { href: "/translator", label: "მთარგმნელი" },
  { href: "/arcade", label: "ბასტიონი" },
  { href: "/lab", label: "ლაბორატორია" },
  { href: "/decoder", label: "დეკოდერი" },
  { href: "/archive", label: "არქივი" },
];

interface SiteFooterProps {
  source?: string;
  version?: string;
}

export function SiteFooter({
  source = "წყარო: ქართული ენის ეროვნული კორპუსი · ორთოგრაფიული ლექსიკონი",
  version = "v2.0 · 2025",
}: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <strong>ქარაგმა — ქართული ენის ცოცხალი კოდი</strong>
          <p>
            საგანმანათლებლო პროექტი ქართული ენის სწავლებისა და
            პოპულარიზაციისთვის.
          </p>
        </div>
        <nav className="footer-nav" aria-label="ქვედა ნავიგაცია">
          {links.map((link) => (
            <Link href={link.href} prefetch={false} key={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="footer-reference">
          <p>{source}</p>
          <span>{version}</span>
        </div>
      </div>
    </footer>
  );
}
