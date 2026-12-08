# RClone Manager Website

Official website for RClone Manager – docs, downloads, and project info.

Built with Angular 22 and Angular Material, featuring the same custom Adwaita theme from the desktop application.

## 🚀 Live Site

Visit: [https://hakanismail.info/zarestia/rclone-manager/docs/](https://hakanismail.info/zarestia/rclone-manager/docs/)

## 📦 Features

- **Modern Angular 22** with standalone components, signals and zoneless change detection
- **Angular Material** with custom Adwaita theme
- **Fully responsive** design (mobile, tablet, desktop)
- **Lazy-loaded routes** for optimal performance
- **GitHub releases and changelog** integration with offline fallbacks
- **Vitest** unit tests with jsdom

## 🛠️ Development

### Prerequisites

- Node.js 22.x (see `.nvmrc`)
- npm 10.x or higher

### Installation

```bash
npm install
```

### Development Server

```bash
npm start
```

Navigate to `http://localhost:4200/`. The application will automatically reload if you change any source files.

### Build

```bash
npm run build
```

Build artifacts will be stored in the `dist/cloudflare` directory.

### Tests

The project uses Angular's unit-test builder with the Vitest runner and jsdom. Global test
providers live in `src/test-providers.ts`; the jsdom `matchMedia` stub lives in
`src/test-setup.ts`.

```bash
npm test              # run once
npm run test:watch    # watch mode
npm run test:coverage # coverage report
```

### Lint

```bash
npm run lint
```

### Publish to GitHub Pages

```bash
ng deploy --repo=https://github.com/Zarestia-Dev/rclone-manager.git
```

## 📁 Project Structure

The layout follows the
[Angular style guide](https://angular.dev/style-guide#project-structure): code is organized
by feature area, tests sit next to the code they cover, and shared code is limited to
cross-feature concerns.

```
src/app/
├── app.config.ts        # Application providers (router, HTTP, zoneless)
├── app.routes.ts        # Lazy-loaded routes
├── app.ts / .html / .scss
├── core/                # App-wide singletons (theme, mode, viewport, debug)
├── layout/              # App shell: navbar, footer, theme toggle
├── shared/              # Cross-feature code: GitHub API, navigation data, styles
├── home/                # Landing page (hero, features, animated logo)
├── docs/                # Documentation viewer, search and markdown rendering
├── downloads/           # Release downloads and changelog
├── roadmap/             # Roadmap board
├── community/           # Contributors and translation info
└── not-found/           # 404 page
```

Each component keeps its `.ts`, `.html` and `.scss` files together, and each feature owns
the services and pure helpers it needs.

## 🎨 Theme

The website uses the same custom Adwaita theme as the RClone Manager desktop application, including:

- Custom color palette (Green primary, Blue accent)
- Custom spacing and border radius scales
- Light/dark theme support
- Material Design 3 components

## 🚢 Deployment

The site is automatically deployed to GitHub Pages when changes are pushed to the `main` branch via GitHub Actions.

## 🤝 Contributing

We welcome contributions of all kinds! Please see our [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on how to get started, especially regarding documentation and our custom icon system.

## 📝 Adding Content

### Docs Page

Documentation is managed via Markdown files in the `public/docs/` directory.

- Edit existing `.md` files or add new ones.
- Update `public/docs/sidebar.md` to update the navigation menu.
- Run `npm run docs:index` to regenerate the search index and documentation asset metadata. Use `npm run docs:check` to verify the generated files and documentation links.
- Use `[[icon:name]]` syntax for inline Material Icons (see [CONTRIBUTING.md](CONTRIBUTING.md) for details).

### Static Pages

For other pages, edit the corresponding component in `src/app/<feature>/`.

## 📄 License

This project is licensed under the GNU General Public License v3.0 - see the [LICENSE](LICENSE) file for details.
