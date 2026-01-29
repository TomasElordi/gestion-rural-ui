# 📚 Documentation Index - Gestión Rural

Welcome to the **Gestión Rural** documentation! This project uses a modular documentation structure where each feature has its own detailed guide.

## 🗺️ Documentation Map

```
📁 Project Root
│
├── 📄 CLAUDE.md (Main Orchestrator)
│   └── You are here! Entry point for all documentation
│
├── 📁 src/features/
│   ├── 📁 authentication/
│   │   └── 📄 CLAUDE.md (Authentication Feature)
│   │       ├── JWT auth with NextAuth.js v5
│   │       ├── Session management
│   │       ├── Token refresh flow
│   │       └── Middleware integration
│   │
│   ├── 📁 dashboard/
│   │   └── 📄 CLAUDE.md (Dashboard Feature)
│   │       ├── Real-time statistics
│   │       ├── Critical alerts system
│   │       ├── Paddock state visualization
│   │       └── Alert processing logic
│   │
│   ├── 📁 map/
│   │   └── 📄 CLAUDE.md (Map Feature)
│   │       ├── MapLibre GL JS integration
│   │       ├── Drawing tools (paddocks, water points)
│   │       ├── Geocoding with MapTiler
│   │       └── Layer management
│   │
│   ├── 📁 farms/
│   │   └── (in code - farm selector, multi-farm support)
│   │
│   ├── 📁 herd-groups/
│   │   └── (TBD - livestock management)
│   │
│   └── 📁 grazing-events/
│       └── (TBD - grazing tracking)
│
└── 📁 src/shared/
    └── 📄 CLAUDE.md (Shared Module)
        ├── API client with auth
        ├── Organization store (Zustand)
        ├── Theme system & UI components
        ├── Layout components (sidebar, header)
        └── Common utilities
```

## 🚀 Quick Navigation

### For New Developers

1. **Start here:** [Main CLAUDE.md](CLAUDE.md) - Project overview, architecture, getting started
2. **Learn the stack:** Technology overview and project principles
3. **Explore features:** Jump to specific feature documentation below

### For Existing Developers

Jump directly to the feature you're working on:

- **Working on login/auth?** → [Authentication Docs](src/features/authentication/CLAUDE.md)
- **Building dashboards?** → [Dashboard Docs](src/features/dashboard/CLAUDE.md)
- **Mapping features?** → [Map Docs](src/features/map/CLAUDE.md)
- **Shared components?** → [Shared Module Docs](src/shared/CLAUDE.md)

## 📖 Documentation Files

| File | Lines | Description | Quick Link |
|------|-------|-------------|------------|
| **CLAUDE.md** | ~695 | Main orchestrator, architecture, quick start | [Open](CLAUDE.md) |
| **authentication/CLAUDE.md** | ~270 | JWT auth, session management, NextAuth config | [Open](src/features/authentication/CLAUDE.md) |
| **dashboard/CLAUDE.md** | ~380 | Stats, alerts, analytics, domain logic | [Open](src/features/dashboard/CLAUDE.md) |
| **map/CLAUDE.md** | ~490 | MapLibre GL, drawing tools, geocoding | [Open](src/features/map/CLAUDE.md) |
| **shared/CLAUDE.md** | ~505 | UI components, API client, stores, theme | [Open](src/shared/CLAUDE.md) |

**Total Documentation:** ~2,340 lines of comprehensive guides

## 🎯 What Each Document Covers

### Main CLAUDE.md
- ✅ Project overview & technology stack
- ✅ Quick start guide & environment setup
- ✅ Architecture & dependency rules
- ✅ Development workflow
- ✅ Code style & standards
- ✅ Common tasks & patterns
- ✅ Troubleshooting guide
- ✅ Quick reference

### Feature-Specific Docs (authentication, dashboard, map)
- ✅ Feature architecture & structure
- ✅ Key components & domain logic
- ✅ Backend contract & API endpoints
- ✅ Usage examples & patterns
- ✅ Common issues & solutions
- ✅ Testing tips
- ✅ Public API exports

### Shared Module Doc
- ✅ API client usage (server & client)
- ✅ Organization store (Zustand)
- ✅ Theme system & THEME_CLASSES
- ✅ UI components (shadcn/ui)
- ✅ Layout components
- ✅ Common utilities
- ✅ Best practices

## 🔍 How to Use This Documentation

### Scenario-Based Navigation

**Scenario: "I need to add authentication to a new page"**
1. Read [Main CLAUDE.md → Common Tasks → Get Current User Session](CLAUDE.md#get-current-user-session)
2. Check [Authentication Docs → Usage](src/features/authentication/CLAUDE.md#usage)
3. See [Middleware Integration](src/features/authentication/CLAUDE.md#middleware-integration)

**Scenario: "I'm building a new dashboard widget"**
1. Read [Main CLAUDE.md → Development Workflow → Adding a New Feature](CLAUDE.md#adding-a-new-feature)
2. Check [Dashboard Docs → Components](src/features/dashboard/CLAUDE.md#components)
3. Review [Shared Module → UI Components](src/shared/CLAUDE.md#ui-components-shadcnui)

**Scenario: "I need to add a map feature"**
1. Read [Map Docs → Map Hooks Architecture](src/features/map/CLAUDE.md#map-hooks-architecture)
2. Check [Drawing Flow](src/features/map/CLAUDE.md#drawing-flow)
3. Review [Layer Manager](src/features/map/CLAUDE.md#layer-manager-utilslayer-managerts)

**Scenario: "Something is broken, I need help debugging"**
1. Check [Main CLAUDE.md → Troubleshooting](CLAUDE.md#troubleshooting)
2. Look at feature-specific "Common Issues" sections
3. Review [Debug Tools](CLAUDE.md#debug-tools)

## 📝 Documentation Principles

This documentation follows these principles:

1. **Modular** - Each feature documents itself
2. **Comprehensive** - Covers architecture, usage, and troubleshooting
3. **Practical** - Includes real code examples
4. **Up-to-date** - Lives with the code, easy to maintain
5. **Discoverable** - Clear navigation and cross-references

## 🛠️ Maintaining Documentation

When adding a new feature:

1. Create `src/features/my-feature/CLAUDE.md`
2. Follow the template from existing features
3. Update this index file
4. Add link to main CLAUDE.md
5. Keep it updated as the feature evolves

## 🌟 Documentation Quality Checklist

Each feature doc should have:

- [ ] Overview section
- [ ] Architecture diagram/tree
- [ ] Key features list
- [ ] Usage examples (server & client)
- [ ] Backend contract
- [ ] Common issues & solutions
- [ ] Public API exports
- [ ] Related documentation links

## 📞 Need Help?

- **Can't find something?** Check the [Main CLAUDE.md Table of Contents](CLAUDE.md#table-of-contents)
- **Debugging issue?** See [Troubleshooting sections](CLAUDE.md#troubleshooting)
- **Want to contribute?** Follow the [Development Workflow](CLAUDE.md#development-workflow)

---

**Last Updated:** January 29, 2026
**Total Documentation Size:** ~2,340 lines
**Number of Modules Documented:** 5 (Main + 4 features/shared)
