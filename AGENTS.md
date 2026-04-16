# AGENTS.md

## Big Picture
- This is a React 19 single-page app built on TeskaLabs ASAB UI libraries (`asab_webui_shell`, `asab_webui_components`).
- App bootstrapping happens in `src/index.jsx`: `HashRouter` + shell `Application` + module list (`I18nModule`, `AboutModule`, `TableApplicationModule`).
- The shell owns global concerns (layout, nav, i18n, About); feature behavior is added via app modules.

## Architecture and Data Flow
- Feature modules extend `Module` and register both route + sidebar item in constructor (see `src/module/index.jsx`).
- Current feature surface is one screen (`TableScreen`) rendered at `/`.
- Screens are plain React function components; localization uses `useTranslation()` (see `src/module/TableScreen.jsx`).
- Expected backend integration (from task spec) is:
  - `GET https://devtest.teskalabs.com/data`
  - `GET https://devtest.teskalabs.com/detail/<id>`
- `axios` is available in dependencies but not wired yet; table/detail logic should add request handling in feature screens/modules.

## Build, Run, Debug Workflows
- Install and run (README uses pnpm):
  - `pnpm install`
  - `pnpm start` (webpack dev server on port `3000`, HMR enabled)
  - `pnpm build` (production bundle to `dist/`)
- Equivalent scripts are defined in `package.json` (`start`, `build`); no `test` or `lint` script exists currently.
- Dev config: `webpack/webpack.dev.js` (`inline-source-map`, `historyApiFallback: true`, static files from `public/`).
- Prod config: `webpack/webpack.build.js` (content-hashed assets, `publicPath: "./"`, minification, copies `public/media` and `public/locales`).

## Project-Specific Conventions
- Routing uses `HashRouter` (`src/index.jsx`), so URLs are hash-based; new routes should work under `#/...`.
- Keep navigation discoverable: when adding a route, also add a matching `app.Navigation.addItem(...)` entry.
- Translation keys use namespace-like separators in code (example: `t('Training|Hello, there is nothing here yet!')`) and map to nested JSON under `public/locales/{en,cs}/translation.json`.
- Branding assets are configured in runtime config (`brandImage`, `sidebarLogo`) and mirrored by splash behavior in `public/index.html`.

## Integration Points and External Dependencies
- UI framework integration: `Application`, `I18nModule`, `AboutModule` from `asab_webui_shell`.
- Module base class: `Module` from `asab_webui_components`.
- README explicitly recommends using ASAB `DataTable2` for the table screen implementation.
- Static localization and icon assets are loaded from `public/locales` and `public/media` (must remain there for production copy step).

## First Files to Read Before Editing
- `src/index.jsx` - app composition, module loading, i18n and branding config.
- `src/module/index.jsx` - canonical route/navigation registration pattern.
- `webpack/webpack.dev.js` and `webpack/webpack.build.js` - runtime/build behavior that affects routing and assets.
- `public/locales/en/translation.json` and `public/locales/cs/translation.json` - existing i18n structure and reusable keys.
- `README.md` - task-specific API contracts and expected feature behavior.

