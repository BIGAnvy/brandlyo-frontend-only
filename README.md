# Brandlyo — AI-Powered Content Operations Platform

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-15.3-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue?style=flat-square&logo=typescript)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=flat-square&logo=tailwind-css)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-FF0055?style=flat-square&logo=framer)

**SaaS-платформа для автоматизации контент-маркетинга с использованием ИИ.**  
Генерация постов, визуалов, маркетинговых кампаний и аналитика — всё в одном месте.

[Demo](#demo) • [Screenshots](#screenshots) • [Features](#features) • [Tech Stack](#tech-stack) • [Architecture](#architecture) • [Getting Started](#getting-started)

</div>

---

## Demo

> Frontend-only демонстрация с мок-данными. Полностью функциональный UI без бэкенда.

```
bun dev → http://localhost:3000
```

---

## Screenshots

<div align="center">

### Content Calendar
*Weekly and monthly views with color-coded task types*

| Week View | Month View |
|:---------:|:----------:|
| ![Calendar Week](docs/screenshots/1.png) | ![Calendar Month](docs/screenshots/2.png) |

### Workspace & Content Packs
*AI-generated content with social media preview*

![Workspace](docs/screenshots/3.png)

### Brand Memory & Analytics
*AI-extracted brand data and performance insights*

| Brand Profile | Analytics Dashboard |
|:-------------:|:-------------------:|
| ![Brand](docs/screenshots/6.png) | ![Analytics](docs/screenshots/5.png) |

### Content Queue & Settings
*Task management with generation progress*

| Inbox | Settings |
|:-----:|:--------:|
| ![Inbox](docs/screenshots/8.png) | ![Settings](docs/screenshots/7.png) |

### Authentication
*Clean sign-up flow with social auth*

<img src="docs/screenshots/4.png" alt="Sign Up" width="600">

</div>

---

## Features

| Feature | Description |
|---------|-------------|
| 🧠 **Brand Memory** | AI-driven brand kit extraction: USPs, audiences, tone of voice, constraints |
| 📅 **Content Calendar** | Week/month view with drag-and-drop scheduling |
| 📦 **Content Packs** | Generated posts with hooks, CTAs, variants, and AI visuals |
| 🚀 **Campaigns** | Template-based campaign launcher with progress tracking |
| 📊 **Insights** | Performance analytics with learning loop |
| 💳 **Billing** | Usage limits, top-ups, plan management |
| 🌍 **i18n** | Full Russian/English localization |
| 📱 **Responsive** | Mobile-first with bottom navigation |

---

## Tech Stack

### Core
- **Next.js 15** — App Router, Turbopack, Server Components ready
- **React 18** — Concurrent features, Suspense-ready architecture
- **TypeScript 5.8** — Strict mode, comprehensive type coverage

### UI/UX
- **Tailwind CSS 3.4** — Utility-first styling with custom design tokens
- **Radix UI** — Accessible, unstyled primitives (Dialog, Popover, Select, etc.)
- **Framer Motion 12** — Fluid animations, page transitions, gesture support
- **Lucide Icons** — Consistent iconography
- **shadcn/ui** — Pre-built component library with CVA variants

### Forms & Validation
- **React Hook Form 7** — Performant forms with minimal re-renders
- **Zod 4** — Runtime schema validation with TypeScript inference

### DX & Tooling
- **Biome** — Fast formatter/linter (ESLint replacement)
- **Bun** — Package manager & runtime
- **date-fns** — Lightweight date manipulation

---

## Architecture

### Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/             # Auth pages (sign-in, sign-up)
│   ├── app/                # Protected app routes
│   │   ├── brands/         # Brand management CRUD
│   │   ├── calendar/       # Content calendar
│   │   ├── campaigns/      # Campaign builder
│   │   ├── inbox/          # Content review queue
│   │   ├── insights/       # Analytics dashboard
│   │   ├── library/        # Content library
│   │   ├── onboarding/     # Multi-step onboarding flow
│   │   ├── packs/          # Content pack editor
│   │   ├── billing/        # Subscription & usage
│   │   └── settings/       # User preferences
│   └── page.tsx            # Landing page
├── components/
│   ├── layout/             # App shell (sidebar, topbar, mobile nav)
│   └── ui/                 # Reusable UI primitives
├── lib/
│   ├── types.ts            # Domain models & type definitions
│   ├── store.tsx           # Global state (Context + hooks pattern)
│   ├── i18n.tsx            # Internationalization
│   ├── mock-api.ts         # Simulated API layer
│   └── utils.ts            # Helper functions (cn, etc.)
```

### Key Architectural Decisions

#### 1. State Management — Context + Custom Hooks
```tsx
// Centralized app state with domain-specific actions
const { currentBrand, loadTasks, updateTaskStatus } = useApp();
```
- No external state library — React Context with `useCallback` memoization
- Colocated API calls within provider for consistency
- Type-safe actions with full TypeScript inference

#### 2. Component Design — Composition over Configuration
```tsx
<Card>
  <CardHeader>
    <CardTitle>...</CardTitle>
    <CardDescription>...</CardDescription>
  </CardHeader>
  <CardContent>...</CardContent>
</Card>
```
- Compound component patterns for flexibility
- CVA (Class Variance Authority) for variant management
- Radix primitives for accessibility

#### 3. Animation System — Declarative Motion Variants
```tsx
// Reusable animation variants
export const staggerContainer: Variants = {
  animate: { transition: { staggerChildren: 0.05 } }
};

// Motion wrapper components
<StaggerList>
  <StaggerItem>...</StaggerItem>
</StaggerList>
```
- Centralized motion variants in `ui/motion.tsx`
- Page transitions via `AnimatePresence`
- Hover/tap micro-interactions on all interactive elements

#### 4. Type System — Domain-Driven Models
```tsx
// Rich domain types with union discriminants
type TaskStatus = 'draft' | 'ready' | 'needs_approval' | 'published' | 'scheduled';
type PackStatus = 'generating' | 'ready' | 'approved' | 'exported';

interface Pack {
  id: string;
  postMain: string;
  hooks: string[];
  ctas: string[];
  variants: PackVariant[];
  visuals: Visual[];
  status: PackStatus;
}
```
- Exhaustive status enums for state machines
- Nested interfaces for complex entities
- Shared types between API layer and components

#### 5. Layout System — Adaptive Responsive Design
```tsx
// Desktop: Fixed sidebar with animated collapse
<motion.aside animate={{ width: collapsed ? 64 : 220 }}>

// Mobile: Bottom navigation bar
<MobileNav /> // Fixed bottom, 5-item nav
```
- Breakpoint-driven layout switching (`lg:block`, `lg:hidden`)
- Collapsible sidebar with smooth width animation
- Mobile-first approach with progressive enhancement

---

## UI/UX Highlights

### Design System
- **CSS Variables** — Theme tokens for colors, radii, shadows
- **Dark Mode** — Full dark theme support via `next-themes`
- **Consistent Spacing** — 4px base unit, Tailwind scale

### Animations
- Page enter/exit transitions
- Staggered list animations
- Card hover lift effects
- Button tap feedback
- Skeleton loading states with shimmer

### Components Showcase
- `PostPreview` — Platform-specific preview (Instagram, Telegram, VK)
- `StatusBadge` — Color-coded status indicators
- `LimitBlocker` / `UpgradeModal` — Paywall UX patterns
- `OnboardingHint` / `WelcomeModal` — Progressive disclosure
- `LoadingPage` / `JobProgress` — Generation progress UI

---

## Getting Started

### Prerequisites
- Node.js 18+ or Bun 1.0+
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/brandlyo.git
cd brandlyo

# Install dependencies
bun install

# Start development server
bun dev
```

Open [http://localhost:3000](http://localhost:3000)

### Scripts

| Command | Description |
|---------|-------------|
| `bun dev` | Start dev server with Turbopack |
| `bun build` | Production build |
| `bun start` | Start production server |
| `bun lint` | TypeScript check + ESLint |
| `bun format` | Format code with Biome |

---

## Summury

### Frontend Architecture
- ✅ Next.js App Router with nested layouts
- ✅ Type-safe global state without Redux/Zustand
- ✅ Mock API layer with realistic async behavior
- ✅ Multi-step form flows with URL state

### UI Engineering
- ✅ Custom design system built on Radix primitives
- ✅ Complex animation orchestration with Framer Motion
- ✅ Responsive layouts with mobile-first approach
- ✅ Skeleton loaders and optimistic UI patterns

### TypeScript
- ✅ Strict mode with no `any` types
- ✅ Discriminated unions for state machines
- ✅ Generic utility types
- ✅ Full inference in React hooks

### Code Quality
- ✅ Clean code without comments (self-documenting)
- ✅ Consistent file/folder structure
- ✅ Biome for formatting/linting
- ✅ Modular, reusable components

---

## License

MIT © 2024

---

<div align="center">

**Built with ❤️ using Next.js, TypeScript, and Framer Motion**

</div>
