import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { themeInitScript } from "@/lib/theme";
import { LoadingProvider } from '../context/LoadingContext';
import MotionProvider from '@/components/MotionProvider';
import FloatingThemeToggle from '@/components/FloatingThemeToggle';

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export const metadata: Metadata = {
  title: "Learning Platform",
  description: "A modern learning platform for everyone",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning: the inline script adds the theme class before React hydrates.
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link
          rel="stylesheet"
          href="https://rsms.me/inter/inter.css"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <div aria-hidden="true" className="glow-blobs">
          <span />
          <span />
          <span />
        </div>
        <MotionProvider>
          <LoadingProvider>
            <ThemeProvider>
              <AuthProvider>
                <FloatingThemeToggle />
                <main className="min-h-screen">
                  {children}
                </main>
              </AuthProvider>
            </ThemeProvider>
          </LoadingProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
