import type { Metadata, Viewport } from "next";
import "@/styles/prototype.css";
import { ThemeProvider, themeBootScript } from "@/contexts/ThemeContext";
import { AppStoreProvider } from "@/contexts/AppStore";

export const metadata: Metadata = { title: "Easy Laundry 24" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-pal="ocean" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <ThemeProvider>
          <AppStoreProvider>
            <main className="phone" id="app" aria-live="polite">{children}</main>
          </AppStoreProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
