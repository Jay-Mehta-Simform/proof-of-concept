import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "Chronicles — Self-Healing SoT (demo)",
  description: "Demo of the self-healing Source of Truth loop",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
