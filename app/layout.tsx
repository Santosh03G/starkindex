import type { Metadata } from "next";
import { Bebas_Neue, Archivo_Black, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import ClientLayout from "@/components/ClientLayout";
import "./globals.css";

const bebasNeue = Bebas_Neue({
  weight: "400",
  variable: "--font-bebas-neue",
  subsets: ["latin"],
});

const archivoBlack = Archivo_Black({
  weight: "400",
  variable: "--font-archivo-black",
  subsets: ["latin"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "StarkIndex",
  description: "Manga & Neo-Brutalist bookmark catalog for sites, skills, workflows, and repos.",
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
  openGraph: {
    title: "StarkIndex",
    description: "A premium manga-themed developer catalog for tracking sites, skills, workflows, and repos.",
    url: "https://starkindex.vercel.app",
    siteName: "StarkIndex",
    images: [
      {
        url: "/og-image.png",
        width: 1024,
        height: 1024,
        alt: "StarkIndex — Manga Dossier Catalog",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "StarkIndex",
    description: "A premium manga-themed developer catalog for tracking sites, skills, workflows, and repos.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${bebasNeue.variable} ${archivoBlack.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.getItem('theme') === 'dark') {
                  document.documentElement.classList.add('dark');
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-comic-bg text-comic-ink">
        <ClientLayout>
          <Navbar />
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-6 flex flex-col">
            {children}
          </main>
        </ClientLayout>
      </body>
    </html>
  );
}
