"use client";

import { useEffect } from "react";
import Link from "next/link";

export function XrayRedirect() {
  useEffect(() => {
    const target = window.location.pathname.endsWith(".html")
      ? "/decoder.html"
      : "/decoder";
    window.location.replace(target);
  }, []);

  return (
    <div>
      <p style={{ margin: 0, color: "var(--muted)" }}>
        გადაიყვანება ენობრივ დეკოდერში…
      </p>
      <Link
        href="/decoder"
        prefetch={false}
        style={{
          display: "inline-block",
          marginTop: 16,
          color: "var(--accent)",
          fontWeight: 600,
        }}
      >
        დეკოდერის გახსნა
      </Link>
    </div>
  );
}
