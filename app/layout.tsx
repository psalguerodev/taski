import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "taski — Gestor de tareas",
  description:
    "Rastrea tus actividades con vistas de tabla, kanban y calendario. Prioridades, deadlines y buscador.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
