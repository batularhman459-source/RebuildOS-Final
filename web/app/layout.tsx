import type { Metadata } from "next";
// Fonts are self-hosted from npm (@fontsource); nothing loads from Google.
import "@fontsource/funnel-display/500.css"; // titles: hero task + wordmark
import "@fontsource/host-grotesk/400.css"; // UI
import "@fontsource/host-grotesk/500.css"; // UI emphasis (buttons)
import "@fontsource/geist-pixel/400.css"; // large numbers only
import "./globals.css";

export const metadata: Metadata = {
  title: "Today · Lysen",
};

// Applies the saved theme before first paint, so there is no flash.
// Dark is the default.
const themeScript = `try{var t=localStorage.getItem("theme");document.documentElement.classList.toggle("dark",t!=="light")}catch(e){document.documentElement.classList.add("dark")}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
