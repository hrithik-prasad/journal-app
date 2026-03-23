# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Musk Journal — a journal-building app with reusable components for front pages, inner pages, and back pages. Each journal is initialized as a new project with customizable design elements.

## Commands

```bash
npm run dev       # Start dev server (localhost:3000)
npm run build     # Production build
npm run start     # Start production server
npm run lint      # Biome check (linting + formatting validation)
npm run format    # Biome auto-format with --write
```

## Stack

- **Framework**: Next.js 16 (App Router) with React 19
- **Styling**: Tailwind CSS v4 (via `@tailwindcss/postcss`)
- **Linting/Formatting**: Biome 2.2 (not ESLint/Prettier)
- **Compiler**: React Compiler enabled (`reactCompiler: true` in next.config.ts)
- **Fonts**: Geist Sans + Geist Mono via `next/font/google`
- **TypeScript**: Strict mode, path alias `@/*` maps to `./src/*`

## Architecture

- `src/app/` — Next.js App Router pages and layouts
- `src/app/globals.css` — Tailwind v4 import + CSS custom properties for theme colors
- Tailwind v4 uses `@theme inline` block in CSS (not tailwind.config.js)
- PostCSS config in `postcss.config.mjs` with `@tailwindcss/postcss` plugin

## Key Conventions

- Biome enforces: 2-space indent, auto-sorted imports, recommended rules for React/Next.js
- `noUnknownAtRules` is disabled (needed for Tailwind `@theme` directives)
- Use canonical Tailwind classes, never arbitrary values like `h-[87px]`
- Dark mode via `prefers-color-scheme` media query with CSS custom properties
