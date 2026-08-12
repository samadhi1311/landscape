import type { Metadata } from "next";
import "./globals.css";
import { LandscapeRoot } from "@/components/LandscapeRoot";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "Landscape — Next.js App Router",
  description: "Example app using @hyperreal/landscape-react/next-app",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LandscapeRoot>
          <header className="title-bar">
            <span className="wordmark">LANDSCAPE</span>
            <Nav />
          </header>
          <main className="layout">
            <h1 className="page-title">App Router example</h1>
            <p className="page-meta">@hyperreal/example-next-app</p>
            {children}
          </main>
        </LandscapeRoot>
      </body>
    </html>
  );
}
