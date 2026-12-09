import "./globals.css";
import "./passa-tempo/passa-tempo.css";

export const metadata = {
  title: "Em construção · Clone TabNews",
  description:
    "Estamos nesse exato momento construindo um produto de muito valor para seu negócio.",
  applicationName: "Clone TabNews",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Clone TabNews",
    title: "Em construção · Clone TabNews",
    description:
      "Estamos nesse exato momento construindo um produto de muito valor para seu negócio.",
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f8ff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1020" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      {/* Extensões de navegador (ex.: ColorZilla) injetam atributos no <body>
          antes da hidratação; o suppress evita o aviso de mismatch. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
