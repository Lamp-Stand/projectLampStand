# SCSS Structure

This frontend uses a Sass **7–1 pattern** with BEM-style class names. It runs alongside Tailwind CSS v4: Sass provides the application design system and Tailwind supplies utility classes for newer, Figma-derived screens.

## Copy-ready directory layout

```text
styles/
├── main.scss                       # One Sass entry point and controlled load order
├── abstracts/                      # Design tokens and Sass-only helpers (no CSS output)
│   ├── _index.scss                 # Re-exports the folder's public API
│   ├── _variables.scss             # Colors, type, spacing, radii, shadows, breakpoints
│   ├── _functions.scss             # rem(), em(), alpha(), space()
│   └── _mixins.scss                # Responsive, layout, accessibility, surface helpers
├── base/                           # Global element styles and foundation utilities
│   ├── _index.scss
│   ├── _reset.scss                 # Box sizing, element reset, root defaults
│   ├── _typography.scss            # Heading/text utility classes
│   └── _animations.scss            # Motion, skeleton, reduced-motion handling
├── vendors/                        # Overrides for external libraries and icon fonts
│   └── _index.scss                 # Material Symbols and canvas defaults
├── layout/                         # Persistent page-shell primitives
│   ├── _index.scss
│   ├── _grid.scss                  # .page, .section, .grid
│   ├── _header.scss                # .app-header
│   ├── _sidebar.scss               # .sidebar and .app-shell
│   └── _footer.scss                # .app-footer
├── components/                     # Reusable UI blocks
│   ├── _index.scss
│   ├── _buttons.scss               # .btn
│   ├── _cards.scss                 # .card, .stat-card, .feature-card, .credits-card
│   ├── _forms.scss                 # .form, .input, .select, .textarea, .toggle
│   ├── _badges.scss                # .badge, .status-dot, .verified-badge
│   ├── _tables.scss                # .data-table, .table-toolbar, .pagination
│   ├── _modals.scss                # .overlay, .modal, .key-display, .danger-confirm
│   ├── _toasts.scss                # .toast-stack, .toast
│   ├── _avatars.scss               # .avatar
│   └── _charts.scss                # Chart, legend, model-table, and log-stream styles
└── pages/                          # Route/screen-specific styles only
    ├── _index.scss
    ├── _auth.scss                  # Authentication and invitation screens
    ├── _dashboard.scss             # Dashboard
    ├── _analytics.scss             # Analytics
    ├── _api-keys.scss              # API-key management
    ├── _team.scss                  # Team management
    ├── _billing.scss               # Wallet/billing
    ├── _settings.scss              # Workspace settings
    ├── _integrations.scss          # Integration setup screens
    ├── _chat.scss                  # Chat interface
    └── _design-strategy.scss       # Design-system/reference screen
```

Use an underscore for every partial. Sass resolves `@use './components/buttons'` to `_buttons.scss`, so partials do not compile into separate files.

## Entrypoint and load order

`styles/main.scss` is the single Sass entry point. Keep this order:

1. Vendors
2. Base
3. Layout
4. Components
5. Pages

```scss
// styles/main.scss
@use 'sass:meta';

@layer legacy {
  @include meta.load-css('./vendors/index');

  @include meta.load-css('./base/reset');
  @include meta.load-css('./base/typography');
  @include meta.load-css('./base/animations');

  @include meta.load-css('./layout/grid');
  @include meta.load-css('./layout/header');
  @include meta.load-css('./layout/sidebar');
  @include meta.load-css('./layout/footer');

  @include meta.load-css('./components/buttons');
  @include meta.load-css('./components/cards');
  @include meta.load-css('./components/forms');
  @include meta.load-css('./components/badges');
  @include meta.load-css('./components/tables');
  @include meta.load-css('./components/modals');
  @include meta.load-css('./components/toasts');
  @include meta.load-css('./components/avatars');
  @include meta.load-css('./components/charts');

  @include meta.load-css('./pages/design-strategy');
  @include meta.load-css('./pages/auth');
  @include meta.load-css('./pages/dashboard');
  @include meta.load-css('./pages/analytics');
  @include meta.load-css('./pages/api-keys');
  @include meta.load-css('./pages/team');
  @include meta.load-css('./pages/billing');
  @include meta.load-css('./pages/settings');
  @include meta.load-css('./pages/chat');
}
```

`meta.load-css()` deliberately emits the partials into the `legacy` CSS layer. That prevents Sass resets and component rules from unexpectedly winning over Tailwind v4 utilities.

## Public Sass API

Each partial that needs shared values starts with:

```scss
@use '../abstracts' as a;
```

Then use namespaced tokens and mixins:

```scss
.example-card {
  @include a.card-elevated;
  padding: a.$space-6;
  color: a.$color-text-primary;

  @include a.respond-down('md') {
    padding: a.$space-4;
  }
}
```

The `abstracts/_index.scss` barrel forwards variables, functions, and mixins. Child folders also have `_index.scss` barrel files for an optional folder-level import surface.

## Token system

Keep raw scales separate from semantic tokens:

```scss
// Raw palette: only the token file should normally reference these.
$color-neutral-950: #090b10;
$color-blue-300: #ffd44d;

// Semantic values: component and page styles use these.
$color-bg: $color-neutral-950;
$color-primary: $color-blue-300;
$color-text-primary: $color-neutral-50;
$color-border: rgba(140, 144, 159, 0.15);
```

`_variables.scss` also owns:

- Typography families, weights, sizes, line heights, and tracking
- A 4px-based spacing scale (`$space-1` through `$space-24`)
- Component radius aliases (`$radius-btn`, `$radius-card`, `$radius-input`)
- Elevation, glow, and glass blur values
- Z-index levels (`$z-base` through `$z-toast`)
- Breakpoints: `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px, `2xl` 1536px
- Shell dimensions such as sidebar width, header height, maximum content width, and padding
- Shared transition timings

## Reusable helpers

The shared mixins cover the patterns that should not be reimplemented in individual components:

- Responsive: `respond-up`, `respond-down`, `respond-between`, `mobile-only`, `tablet-up`, `desktop-up`, `wide-up`
- Surfaces: `glass-header`, `glass-card`, `glass-panel`, `rim-light`, `card-elevated`, `stat-card`
- Layout: `flex-center`, `flex-between`, `flex-start`, `flex-column`, `grid-cols`, `grid-auto`
- Accessibility and content: `scrollbar-dark`, `truncate`, `line-clamp`, `visually-hidden`, `focus-ring`, `focus-visible-ring`
- Components: `badge-base`

The functions are `rem($px)`, `em($px, $context)`, `alpha($color, $alpha)`, and `space($multiplier)`.

## Naming convention

Use BEM blocks and modifiers:

```scss
.card { /* block */ }
.card__header { /* child element */ }
.card--interactive { /* block modifier */ }
.card__action--danger { /* element modifier */ }
```

Page styles are always scoped under their route block. This keeps page-specific rules from leaking into reusable components:

```scss
@use '../abstracts' as a;

.billing {
  &__summary { /* ... */ }
  &__balance { /* ... */ }

  .table-wrapper { /* local composition override */ }
}
```

## Next.js + Tailwind integration

The root layout imports both global files:

```tsx
import './globals.css';
import '../styles/main.scss';
```

`app/globals.css` declares the CSS cascade layers before importing Tailwind:

```css
@layer theme, base, legacy, components, utilities;
@import 'tailwindcss';
```

It also contains Tailwind theme tokens, global document defaults, marketing-page button helpers, and reduced-motion rules. Keep broad application styling in SCSS; reserve `globals.css` for Tailwind configuration and genuinely global styles.

## Add a new screen or component

1. Create `styles/pages/_your-page.scss` or `styles/components/_your-component.scss`.
2. Begin with `@use '../abstracts' as a;`.
3. Scope screen styles under one page block; use BEM elements/modifiers.
4. Add `@forward 'your-page';` to the folder's `_index.scss`.
5. Add `@include meta.load-css('./pages/your-page');` to `styles/main.scss`.
6. Import only `main.scss` from the application root; do not import individual partials from routes/components.

## Transfer checklist

- Install Dart Sass (`sass`) in the destination project.
- Copy the whole `styles/` folder and import `styles/main.scss` once at the app root.
- If Tailwind is used, preserve the declared layer order and retain the Sass `legacy` wrapper.
- If Tailwind is not used, remove `@layer legacy { ... }` and leave the `meta.load-css()` calls in the same order.
- Add route-specific partials to both `main.scss` and the relevant `_index.scss` barrel.
- Update the token palette and fonts before building new UI; components should consume semantic tokens rather than raw color values.

## Current project note

`pages/_integrations.scss` is forwarded by `pages/_index.scss` but is not currently loaded by `main.scss`. Add it to the page load list if the integrations screen needs the legacy Sass rules in the destination.
