---
name: "Ayhubs Design System"
description: "Creative, experimental dark-mode visual identity for Ayhubs — an independent technology brand founded by Ayyub Animashaun."
---

## Overview

Ayhubs is an emerging, forward-thinking personal technology brand centred around software development, cybersecurity exploration, and practical problem-solving. The design system balances **creative experimentation** with **technical sophistication** — pairing deep charcoal-obsidian surfaces with luminous violet accents, thin structural borders, asymmetric editorial grids, and expressive geometric typography.

- **Audience:** Collaborators, engineers, cybersecurity peers, technical recruiters, and potential clients.
- **Emotional Tone:** Curious, ambitious, intentional, and grounded — never corporate, never generic, and never overstated.
- **Design Style:** Dark-mode creative tech studio meets editorial engineering portfolio, featuring tonal layering, hairline borders, and selective violet lighting.

## Colors

The palette is anchored in deep obsidian charcoal (`#0B0A10` and `#12101B`) so light typography and violet accents read cleanly without halation. Pure `#000000` is avoided on surfaces.

- **Primary & Violet Accents:** `#C4B5FD` (`primary`) serves as the high-contrast interactive foreground/fill on dark surfaces, paired with `#8B5CF6` (`brand-purple`) and `#A78BFA` (`brand-violet`) for brand highlights, active states, and subtle gradient lighting.
- **Neutral Surfaces:** `#0B0A10` (`surface` / `background`) is the base canvas, stepping up through `#12101B` (`surface-container-low`), `#1A1726` (`surface-container`), and `#242033` (`surface-container-high`) for cards, modals, and elevated panels.
- **Typography Roles:** `#F5F3FA` (`on-surface`) for primary copy and `#A6A1B3` (`on-surface-variant`) for secondary descriptions and metadata.

```yaml
colors:
  background: "#0B0A10"
  on-background: "#F5F3FA"
  surface: "#0B0A10"
  surface-dim: "#08070C"
  surface-container-lowest: "#08070C"
  surface-container-low: "#12101B"
  surface-container: "#1A1726"
  surface-container-high: "#242033"
  surface-container-highest: "#2E2940"
  on-surface: "#F5F3FA"
  on-surface-variant: "#A6A1B3"
  primary: "#C4B5FD"
  on-primary: "#23005C"
  primary-container: "#8B5CF6"
  on-primary-container: "#0F0F0F"
  secondary: "#A78BFA"
  on-secondary: "#1E0948"
  secondary-container: "#381385"
  on-secondary-container: "#E8DDFF"
  tertiary: "#60A5FA"
  on-tertiary: "#081E3D"
  brand-purple: "#8B5CF6"
  brand-violet: "#A78BFA"
  brand-lavender: "#C4B5FD"
  outline: "#7B7486"
  outline-variant: "#2E2940"
  success: "#34D399"
  on-success: "#042F1E"
  warning: "#FBBF24"
  on-warning: "#3B2500"
  error: "#FB7185"
  on-error: "#4C0519"
  scrim: "#050408"
```

## Typography

Ayhubs pairs **Space Grotesk** for expressive, geometric display headlines with **Instrument Sans** for crisp, highly readable body copy and **Space Mono** for technical metadata, status tags, and code-adjacent labels.

- Every display and headline level above `32px` defines a `-mobile` counterpart (`<= 32px`) for small viewports.
- Body copy stays within 45–75 characters per line, with `tabular-nums` on dates, metrics, and counts.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 64px
    fontWeight: 700
    lineHeight: 68px
    letterSpacing: -1.5px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.75px
  display-md:
    fontFamily: "Space Grotesk"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -1px
  display-md-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Space Grotesk"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.2px
  label-md:
    fontFamily: "Space Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.5px
  label-sm:
    fontFamily: "Space Mono"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.6px
```

## Layout & Spacing

Desktop layouts use a **12-column grid** (`max-w-7xl`, 1280px frame) with generous vertical rhythm (`96px`–`128px` between major sections) and asymmetric editorial splits. Mobile layouts (`390px`) collapse to a single-column stack with `20px` horizontal gutters and `48px`–`64px` section spacing.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section-md: 72px
  section-lg: 96px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved through **tonal layering and hairline borders** (`1px solid outline-variant`) rather than heavy drop shadows or excessive glassmorphism. Subtle radial violet ambient lighting sits behind key hero compositions without washing out foreground text contrast.

## Shapes

Corners are crisp and architectural — favoring `4px`–`12px` radii rather than overly bubbly pills on cards. Pill radii (`9999px`) are reserved for compact status badges and micro-tags.

```yaml
rounded:
  none: 0px
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, purposeful, and restrained. Interactive controls respond in `150ms` via `transform`, `opacity`, and border-color transitions. Project cards lift subtly (`-4px`) on hover with a gentle violet border illumination. All animations respect `prefers-reduced-motion: reduce`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  card-hover:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 320ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, thoughtful, and technically grounded. Avoid corporate buzzwords ("synergy", "disrupt", "reimagine", "elevate") and avoid exaggerating scale.
- **Capitalisation:** Title Case for major navigation and hero headlines; Sentence case for descriptions, project summaries, and body copy.
- **Action Labels:** Specific verb-led labels (`Explore Projects`, `Get in Touch`, `Read About Ayyub`, `Let's Connect`) rather than generic `Submit` or `Click Here`.
- **Honesty:** Never fabricate credentials, metrics, or employment history; keep placeholder copy clearly realistic and adaptable for future CMS/Supabase management.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

## Do's and Don'ts

- **Do** use deep charcoal surfaces (`#0B0A10`, `#12101B`) with thin `outline-variant` borders and selective violet accents.
- **Do** keep project cards concise on initial load — details open in an interactive modal/drawer or detail route on click, never expanded by default.
- **Do** include a subtle, purposeful abstract 3D-inspired geometric visual in the hero.
- **Don't** use generic stock office photography, excessive glassmorphism (`backdrop-blur` everywhere), neon glow blobs, or percentage-based skill bars.
- **Don't** expose `/admin` links in the public website navigation.
