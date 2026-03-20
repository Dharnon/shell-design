import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShellDesign",
  description: "Sistema de diseño base con shadcn + tailwind-merge",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
