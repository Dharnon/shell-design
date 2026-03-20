# ShellDesign

Sistema de diseño base para dashboards con Next.js + shadcn/ui + tailwind-merge.

## Problema que resuelve

Cada dashboard acaba con su propia estructura de layout. Esto te da un `AppShell` reutilizable con:

- Sidebar collapsible con navegación jerárquica
- Header con breadcrumbs o título + acciones
- Tokens CSS para theming (claro/oscuro)
- `cn()` con tailwind-merge — sin conflictos de clases

## Empezar

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

## Estructura clave

```
lib/utils.ts          → cn() con tailwind-merge
components/
  app-shell.tsx        → AppShell completo
app/
  globals.css          → CSS vars + Tailwind
  page.tsx             → Ejemplo de uso
```

## Theming

Los tokens viven en CSS vars. Para dark mode:

```ts
<div className="dark">
  {/* contenido */}
</div>
```

Los vars en `globals.css` se sobreescriben con la clase `.dark`.

## Añadir shadcn

```bash
npx shadcn@latest init
npx shadcn@latest add button card
```

Los componentes shadcn usarán `cn()` automáticamente.
