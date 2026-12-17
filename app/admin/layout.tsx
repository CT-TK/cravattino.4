import "@fontsource/bodoni-moda/600.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "@fontsource/jost/600.css";
import "../globals.css";
import "./admin.css";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Cravattino admin", robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}
