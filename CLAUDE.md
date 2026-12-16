# Temovida

Webapp dedicated to showing and announcing wellness and physiotherapy services (clinical areas, team, facilities, contacts, calls to action).

## Stack

- Angular 20 (standalone components), TypeScript ~5.8, SCSS, Bootstrap 5
- Tests: Karma + Jasmine
- Static content lives in `db/`; web-sized images and videos in `public/assets/media/` (never camera originals)
- Two languages: Portuguese (default, `/`, `db/pt/*.json`) and English (`/en`, `db/en/*.json`); files directly in `db/` are shared. Every text change goes in both; paths per language are in `src/app/core/lang.ts`

## Commands

- `npm start` — dev server
- `npm run build` — production build
- `npm test` — unit tests
- `node scripts/deploy.mjs` — build and publish to Firebase Hosting, www.temovida.pt (needs `GCLOUD_TOKEN`, see README)
- `bash scripts/publish.sh` — build and publish the older copy on GitHub Pages (`gh-pages` branch)

## Angular best practices

### TypeScript
- Strict typing; prefer type inference when obvious; avoid `any` (use `unknown`).
- Define interfaces/types for all data loaded from `db/`.

### Components
- Standalone only; do NOT set `standalone: true` (default in Angular 20+).
- `changeDetection: ChangeDetectionStrategy.OnPush` on every component.
- Small, single-purpose components; presentational components take data via inputs.
- Use `input()` / `output()` / `model()` functions, not `@Input` / `@Output` decorators.
- Use `computed()` for derived state; state with `signal()`; update with `set`/`update`, never `mutate`.
- Put host bindings in the `host` object of the decorator, not `@HostBinding` / `@HostListener`.
- Prefer `[class.x]` / `[style.x]` bindings over `ngClass` / `ngStyle`.
- Use `inject()` instead of constructor injection.

### Templates
- Native control flow: `@if`, `@for` (always with `track`), `@switch` — not `*ngIf` / `*ngFor`.
- No logic in templates beyond simple expressions; move it to `computed()`.
- Use `async` pipe for observables, or convert with `toSignal()`.
- Use `NgOptimizedImage` (`ngSrc`) for static images, with `width`/`height` or `fill`; `priority` for above-the-fold (hero/carousel first slide).
- Use `@defer` for below-the-fold sections.

### Services & data
- Single responsibility; `providedIn: 'root'` for singletons.
- Fetch content via `HttpClient` (`provideHttpClient(withFetch())`) or `httpResource()`; keep content in JSON, never hard-coded in templates.

### Routing
- Lazy-load feature routes with `loadComponent`.
- Give each route a `data.page` key; its title and meta description live in `db/pt/ui.json` and `db/en/ui.json` (`pages`; clinical areas: `page` in `clinical-areas.json`) and are applied by `Seo`.

### Forms
- Reactive forms (typed) for contact/booking forms; validate inputs.

### Styling
- Component-scoped SCSS; global styles only in `src/styles.scss`.
- Use Bootstrap utilities/grid before writing custom CSS. Mobile-first.

### Accessibility & SEO (public marketing site)
- Must pass AXE checks and WCAG AA: semantic HTML, alt text on every image, labels on form fields, keyboard navigation, sufficient color contrast.
- Meaningful `<title>` and meta description per page (`Title`, `Meta` services).
- Consider SSR/prerendering for SEO when adding new public pages.

### Naming
- Files: kebab-case (`team-card.ts`, `team-card.html`, `team-card.scss`).
- Selectors prefixed `app-`.
