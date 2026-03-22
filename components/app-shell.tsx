"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Menu, X, ChevronDown } from "lucide-react"

/* ─── Layout tokens ─── */
const LAYOUT = {
  sidebarWidth: "16rem",       /* 256px */
  sidebarCollapsed: "4rem",     /* 64px */
  headerHeight: "3.5rem",       /* 56px */
  spacing: "1rem",             /* 16px base */
  radius: "0.5rem",            /* 8px */
} as const

/* ─── CSS vars para el root (override en tema dark) ─── */
export const shellTokens = {
  "--shell-bg": "hsl(0 0% 100%)",
  "--shell-sidebar": "hsl(220 14% 96%)",
  "--shell-border": "hsl(220 13% 91%)",
  "--shell-header-bg": "hsl(0 0% 100%)",
  "--shell-text": "hsl(220 9% 10%)",
  "--shell-muted": "hsl(220 9% 46%)",
  "--shell-accent": "hsl(221 83% 53%)",
  "--shell-accent-foreground": "hsl(0 0% 100%)",
} as const

type ShellTokens = typeof shellTokens
type CSSVarKey = keyof ShellTokens

function cssVar(key: CSSVarKey, value: string) {
  return { [key]: value } as React.CSSProperties
}

/* ─── Sub-components ─── */

interface SidebarNavProps {
  items: NavItem[]
  collapsed?: boolean
}

interface NavItem {
  label: string
  href?: string
  icon?: React.ReactNode
  children?: NavItem[]
  active?: boolean
}

function SidebarNav({ items, collapsed }: SidebarNavProps) {
  return (
    <nav className="flex flex-col gap-1 px-2 py-4">
      {items.map((item, i) => (
        <NavItemRow key={i} item={item} collapsed={collapsed} />
      ))}
    </nav>
  )
}

function NavItemRow({ item, collapsed }: { item: NavItem; collapsed?: boolean }) {
  const [open, setOpen] = React.useState(false)
  const hasChildren = item.children && item.children.length > 0

  return (
    <div>
      {item.href ? (
        <a
          href={item.href}
          className={cn(
            "flex items-center gap-3 rounded-[var(--radius)] px-3 py-2 text-sm font-medium",
            "text-[var(--shell-muted)] hover:bg-[var(--shell-border)] hover:text-[var(--shell-text)]",
            "transition-colors duration-150",
            item.active && "bg-[var(--shell-accent)] text-[var(--shell-accent-foreground)]"
          )}
        >
          {item.icon && <span className="shrink-0 w-4 h-4">{item.icon}</span>}
          {!collapsed && <span>{item.label}</span>}
        </a>
      ) : (
        <button
          onClick={() => hasChildren && setOpen(!open)}
          className={cn(
            "flex w-full items-center gap-3 rounded-[var(--radius)] px-3 py-2 text-sm font-medium",
            "text-[var(--shell-muted)] hover:bg-[var(--shell-border)] hover:text-[var(--shell-text)]",
            "transition-colors duration-150"
          )}
        >
          {item.icon && <span className="shrink-0 w-4 h-4">{item.icon}</span>}
          {!collapsed && (
            <>
              <span className="flex-1 text-left">{item.label}</span>
              {hasChildren && (
                <ChevronDown
                  className={cn(
                    "w-3 h-3 transition-transform",
                    open && "rotate-180"
                  )}
                />
              )}
            </>
          )}
        </button>
      )}
      {hasChildren && open && !collapsed && (
        <div className="ml-6 mt-1 flex flex-col gap-1">
          {item.children!.map((child, i) => (
            <NavItemRow key={i} item={child} collapsed={false} />
          ))}
        </div>
      )}
    </div>
  )
}

interface HeaderProps {
  title?: string
  breadcrumbs?: { label: string; href?: string }[]
  actions?: React.ReactNode
  onMenuClick: () => void
}

function Header({ title, breadcrumbs, actions, onMenuClick }: HeaderProps) {
  return (
    <header className="flex items-center h-[3.5rem] px-4 border-b border-[var(--shell-border)] bg-[var(--shell-header-bg)]">
      <button
        onClick={onMenuClick}
        className="mr-4 p-1.5 rounded-[var(--radius)] hover:bg-[var(--shell-border)] text-[var(--shell-muted)]"
      >
        <Menu className="w-4 h-4" />
      </button>

      <div className="flex-1 min-w-0">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav className="flex items-center gap-2 text-sm">
            {breadcrumbs.map((crumb, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="text-[var(--shell-muted)]">/</span>}
                {crumb.href ? (
                  <a
                    href={crumb.href}
                    className="text-[var(--shell-muted)] hover:text-[var(--shell-text)]"
                  >
                    {crumb.label}
                  </a>
                ) : (
                  <span className="font-medium text-[var(--shell-text)]">
                    {crumb.label}
                  </span>
                )}
              </React.Fragment>
            ))}
          </nav>
        ) : title ? (
          <h1 className="text-sm font-semibold truncate">{title}</h1>
        ) : null}
      </div>

      {actions && <div className="ml-4 flex items-center gap-2">{actions}</div>}
    </header>
  )
}

interface ContentProps {
  children: React.ReactNode
  className?: string
}

function Content({ children, className }: ContentProps) {
  return (
    <main
      className={cn(
        "flex-1 overflow-auto p-6",
        className
      )}
    >
      {children}
    </main>
  )
}

/* ─── AppShell principal ─── */

export interface AppShellProps {
  /** Navegación lateral */
  nav: NavItem[]
  /** Contenido principal */
  children: React.ReactNode
  /** Título en el header (o usa breadcrumbs si los pasas) */
  title?: string
  /** Breadcrumbs en vez de título simple */
  breadcrumbs?: { label: string; href?: string }[]
  /** Acciones extra en el header derecho */
  headerActions?: React.ReactNode
  /** Forzar estado de sidebar (controlado) */
  sidebarOpen?: boolean
  /** Callback cuando se pulsa el botón de menú */
  onSidebarToggle?: (open: boolean) => void
  /** Estilos CSS vars extra (para theming) */
  extraVars?: Partial<Record<CSSVarKey, string>>
}

export function AppShell({
  nav,
  children,
  title,
  breadcrumbs,
  headerActions,
  sidebarOpen: controlledOpen,
  onSidebarToggle,
  extraVars,
}: AppShellProps) {
  const [internalOpen, setInternalOpen] = React.useState(true)
  const isControlled = controlledOpen !== undefined
  const isOpen = isControlled ? controlledOpen : internalOpen

  const toggle = () => {
    const next = !isOpen
    if (!isControlled) setInternalOpen(next)
    onSidebarToggle?.(next)
  }

  const sidebarWidth = isOpen ? LAYOUT.sidebarWidth : LAYOUT.sidebarCollapsed

  const rootVars: Record<string, string> = {
    ...shellTokens,
    ...(extraVars ?? {}),
  }

  return (
    <div
      className="flex flex-col h-screen w-screen overflow-hidden"
      style={rootVars as React.CSSProperties & Record<string, string>}
    >
      {/* Sidebar */}
      <aside
        className="flex flex-col border-r border-[var(--shell-border)] bg-[var(--shell-sidebar)] shrink-0 transition-all duration-200"
        style={{ width: sidebarWidth, minWidth: sidebarWidth }}
      >
        {/* Logo / brand */}
        <div className="flex items-center h-[3.5rem] px-4 border-b border-[var(--shell-border)]">
          <span
            className={cn(
              "font-bold text-base transition-all duration-200",
              !isOpen && "opacity-0"
            )}
          >
            ShellDesign
          </span>
          {!isOpen && (
            <span className="absolute font-bold text-base">S</span>
          )}
        </div>

        {/* Nav */}
        <div className="flex-1 overflow-y-auto">
          <SidebarNav items={nav} collapsed={!isOpen} />
        </div>
      </aside>

      {/* Main column */}
      <div className="flex flex-col flex-1 min-w-0">
        <Header
          title={title}
          breadcrumbs={breadcrumbs}
          actions={headerActions}
          onMenuClick={toggle}
        />
        <Content>{children}</Content>
      </div>
    </div>
  )
}
