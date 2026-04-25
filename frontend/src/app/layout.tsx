import type { Metadata } from "next";
import { Montserrat, Geist_Mono } from "next/font/google";
import "./globals.css";

// Montserrat es la tipografia corporativa que usamos en todo el dashboard.
// Mantenemos la variable `--font-geist-sans` como alias para no reescribir
// todos los sitios (globals.css, etc.) que ya la referencian.
const montserrat = Montserrat({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BIOR Dashboard",
  description:
    "Benchmarking multi-competidor en tiempo real: SEO, ORM, social, paid, web y medios.",
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${montserrat.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://lookerstudio.google.com" />
        <link rel="dns-prefetch" href="https://lookerstudio.google.com" />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
