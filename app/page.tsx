"use client";

import { AppShell } from "@/components/app-shell";
import { LayoutDashboard, Settings, Users, FileText, Bell } from "lucide-react";

const navItems = [
  {
    label: "Dashboard",
    href: "#",
    icon: <LayoutDashboard />,
    active: true,
  },
  {
    label: "Proyectos",
    href: "#",
    icon: <FileText />,
    children: [
      { label: "Ver todos", href: "#" },
      { label: "Nuevo proyecto", href: "#" },
    ],
  },
  {
    label: "Usuarios",
    href: "#",
    icon: <Users />,
  },
  {
    label: "Configuración",
    href: "#",
    icon: <Settings />,
  },
];

export default function Home() {
  return (
    <AppShell
      nav={navItems}
      breadcrumbs={[{ label: "Dashboard" }]}
      headerActions={
        <button className="p-2 rounded hover:bg-[var(--shell-border)] text-[var(--shell-muted)]">
          <Bell className="w-4 h-4" />
        </button>
      }
    >
      <div className="flex flex-col gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Bienvenido a ShellDesign
          </h2>
          <p className="text-[var(--shell-muted)]">
            Este es tu layout base. Usalo en todos los dashboards para
            mantener consistencia.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: "Proyectos activos", value: "12" },
            { label: "Tareas completadas", value: "48" },
            { label: "Alertas", value: "3" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-[var(--radius)] border border-[var(--shell-border)] bg-[var(--shell-bg)] p-6"
            >
              <p className="text-sm text-[var(--shell-muted)]">{stat.label}</p>
              <p className="text-3xl font-bold mt-1">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="rounded-[var(--radius)] border border-[var(--shell-border)] p-6">
          <h3 className="font-semibold mb-2">AppShell — para qué sirve</h3>
          <ul className="text-sm text-[var(--shell-muted)] space-y-1">
            <li>• Navegación lateral collapsible con sub-items</li>
            <li>• Header con breadcrumbs o título + acciones</li>
            <li>• Tokens CSS para theming fácil (claro/oscuro)</li>
            <li>• Usa tailwind-merge via cn() — sin conflictos de clases</li>
            <li>• Un solo componente para copy-pastear en cada proyecto</li>
          </ul>
        </div>
      </div>
    </AppShell>
  );
}
