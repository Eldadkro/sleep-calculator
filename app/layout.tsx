import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "Sleep Distribution",
  description: "Self-hosted sleep distribution analysis",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main>
          <nav style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
            <Link href="/">Dashboard</Link>
            <Link href="/import">Import</Link>
            <Link href="/trends">Trends</Link>
          </nav>
          {children}
        </main>
      </body>
    </html>
  );
}
