import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Code Playground - HTML/CSS/JS Editor",
  description: "A professional web-based code playground with live preview, AI assistance, and VS Code-style interface. Write HTML, CSS, and JavaScript with instant results.",
  keywords: ["code playground", "HTML editor", "CSS editor", "JavaScript editor", "live preview", "Monaco editor", "web development"],
  authors: [{ name: "Code Playground" }],
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: "Code Playground - HTML/CSS/JS Editor",
    description: "Professional web-based code playground with live preview and AI assistance",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
