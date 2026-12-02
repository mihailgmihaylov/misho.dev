# misho.dev

Personal site of Mihail Mihaylov, served by GitHub Pages at <https://misho.dev>.

Plain static HTML, no build step. `.github/workflows/pages.yml` publishes the site files to GitHub Pages on every push to `master`.

- `index.html` – the whole site
- `css/site.css` – the "observability dark" theme (light mode follows the system or the toggle); plain CSS, no framework
- `js/site.js` – theme toggle, mobile menu and active-section highlight; the page works without it
- `files/MihailMihaylov.pdf` – CV linked from the hero

Preview locally:

```bash
python3 -m http.server 8000
```

## Checks

Every pull request runs the **Checks** workflow (`.github/workflows/checks.yml`):

- `npm run lint` – [html-validate](https://html-validate.org) (incl. accessibility rules), [Stylelint](https://stylelint.io) (standard config) and [ESLint](https://eslint.org) on the site's own files
- `npm audit` on the lint tooling
- [lychee](https://lychee.cli.rs) – broken local assets on every PR; external links weekly (or via "Run workflow")

Run the linters locally:

```bash
npm ci && npm run lint
```

`master` is protected: changes land only through a pull request with passing checks.
