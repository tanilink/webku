# ANSOR STUDIO 2.0 — DESIGN SYSTEM

## 1. Color Tokens (Adaptive Light & Dark Themes)

### Warm Editorial Light (Default)
| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F5EFE3` | Page canvas warm paper backdrop |
| `--bg-surface` | `#FFFDF8` | Cards, panels, modals, forms |
| `--bg-surface-2` | `#EFE7D6` | Subtle inset backgrounds, tags |
| `--forest` | `#162C24` | Primary dark botanical green banners, buttons, footer, icon boxes |
| `--forest-2` | `#1E3A30` | Elevated forest surfaces, CTA bars |
| `--forest-text` | `#F6EFE2` | High-contrast text on forest surfaces |
| `--accent` | `#E4A83B` | Warm honey gold highlights, badges, primary gold CTAs |
| `--accent-strong` | `#C78818` | Accessible dark-gold text links & focus rings on light backgrounds |
| `--text-primary` | `#162C24` | Headings & primary labels (>= 12:1 contrast on `#F5EFE3`) |
| `--text-secondary` | `#32473E` | Body copy |
| `--text-muted` | `#52665D` | Subtitles & metadata (>= 4.5:1 AA contrast) |

### Deep Forest Night (Dark Mode)
| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0D1814` | Deep botanical night canvas |
| `--bg-surface` | `#14241E` | Elevated dark cards & modals |
| `--bg-surface-2` | `#1B3028` | Subtle inset containers |
| `--forest` | `#08110D` | Deep contrast banners & footer |
| `--accent` | `#EBB852` | Luminous honey gold |
| `--text-primary` | `#F5EFE3` | Warm cream headings |
| `--text-secondary` | `#D7E2DC` | Body copy |
| `--text-muted` | `#9EB3A9` | Secondary captions |

---

## 2. Typography Scale

- **Display (`--font-display`):** `Plus Jakarta Sans` (`700`, `800`) — tight tracking (`-0.03em`), crisp editorial authority.
- **Script Flourish (`--font-script`):** `Caveat` (`600`, `700`) — short editorial taglines and brand monogram `A.`.
- **Body (`--font-sans`):** `Inter` (`400`, `500`, `600`, `700`) — `16px` base, `1.65` line-height.
- **Technical / Mono (`--font-mono`):** `JetBrains Mono` (`400`, `600`, `700`) — version badges, status chips, metadata tables, code blocks.

---

## 3. Spacing, Radius & Breakpoints

- **Container Max Width:** `1240px` (`18px` mobile gutter, `24px` tablet/desktop gutter).
- **Radius Scale:** `sm: 10px`, `md: 16px`, `lg: 22px`, `xl: 28px`, `full: 9999px`.
- **Breakpoints:** `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`.

---

## 4. Accessibility & Motion Rules

- Minimum `44×44px` interactive tap targets on mobile.
- Visible `2px` focus ring (`:focus-visible`) on every link, button, input, and disclosure control.
- `prefers-reduced-motion: reduce` disables parallax, scroll reveals, magnetic hover, and canvas particle motion.
- All images carry explicit `width`, `height`, `alt`, and appropriate `fetchpriority` / `loading`.
