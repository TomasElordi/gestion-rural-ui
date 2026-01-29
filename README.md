# Gestión Rural 🌾

Complete rural management platform for livestock and paddock management, built with Next.js 16 and clean architecture principles.

> **📚 [Complete Documentation](CLAUDE.md)** | **📖 [Documentation Index](DOCUMENTATION_INDEX.md)**

## Getting Started

### Prerequisites

Before running the application, you need to configure your environment variables:

1. **Copy the environment file:**
   ```bash
   cp .env.local.example .env.local
   ```

2. **Get a MapTiler API Key (Free):**
   - Go to [https://cloud.maptiler.com/](https://cloud.maptiler.com/)
   - Sign up for a free account (100,000 requests/month)
   - Go to Account → Keys: [https://cloud.maptiler.com/account/keys/](https://cloud.maptiler.com/account/keys/)
   - Copy your API key
   - Add it to `.env.local`:
     ```
     NEXT_PUBLIC_MAPTILER_API_KEY=your_api_key_here
     ```

3. **Configure other required variables:**
   ```env
   NEXTAUTH_URL=http://localhost:3001
   NEXTAUTH_SECRET=your-secret-here
   NEXT_PUBLIC_API_URL=http://localhost:3000
   API_URL=http://localhost:3000
   ```

### Run the development server

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## 🎯 Features

- 🔐 **Authentication** - JWT-based auth with NextAuth.js v5
- 📊 **Dashboard** - Real-time insights, alerts, and analytics
- 🗺️ **Interactive Map** - MapLibre GL JS for spatial data management
- 🌾 **Farm Management** - Multi-organization support
- 🔔 **Alerts System** - Critical paddock monitoring

## 🏗️ Architecture

This project follows **Screaming Architecture** and **Clean Code** principles:

```
src/
├── features/              # Business domains (authentication, dashboard, map, farms)
├── shared/                # Horizontal shared code (UI, HTTP, stores, utils)
├── app/                   # Next.js App Router (thin layer)
└── middleware.ts          # Route protection
```

Each feature has its own detailed documentation. See [Documentation Index](DOCUMENTATION_INDEX.md).

## 📚 Documentation

- **[Main CLAUDE.md](CLAUDE.md)** - Project overview, architecture, getting started
- **[Documentation Index](DOCUMENTATION_INDEX.md)** - Visual guide to all documentation
- **[Authentication](src/features/authentication/CLAUDE.md)** - JWT auth, session management
- **[Dashboard](src/features/dashboard/CLAUDE.md)** - Stats, alerts, analytics
- **[Map](src/features/map/CLAUDE.md)** - MapLibre GL, drawing tools
- **[Shared Module](src/shared/CLAUDE.md)** - UI components, API client, stores

## 🚀 Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19
- **Language:** TypeScript (strict mode)
- **Authentication:** NextAuth.js v5 (JWT)
- **Styling:** Tailwind CSS v4 + shadcn/ui
- **Maps:** MapLibre GL JS
- **Validation:** Zod
- **State:** Zustand + Server Components
- **Backend:** NestJS API

## 📖 Learn More

For detailed information about:
- Project setup and configuration → [CLAUDE.md](CLAUDE.md)
- Feature-specific implementation → See individual feature docs
- Common patterns and tasks → [Quick Reference](CLAUDE.md#quick-reference)
- Troubleshooting → [Troubleshooting Guide](CLAUDE.md#troubleshooting)
