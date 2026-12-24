# download-script-collection

[![Deploy to GitHub Pages](https://github.com/spun/dsc/actions/workflows/deploy.yml/badge.svg?branch=master)](https://github.com/spun/dsc/actions/workflows/deploy.yml)

[https://spun.github.io/dsc/](https://spun.github.io/dsc/)

## Project structure

This repository contains the necessary code to generate a bookmarklet and a webpage where users can drag and drop the bookmarklet to their browsers.

The final webpage is hosted using GitHub Pages. To help with the deployment to the gh-pages branch, we are mixing code from the bookmarklet and the web within the same repository.

### Folders

#### Folder `src-bookmarklet`

Contains the bookmarklet code. `main.js` checks the current webpage against the supported sites and requests and runs the appropriate script to make the download possible.

#### Folder `src-web`

Contains the html and assets of the webpage. The contents of this folder will be copied and merged with the final bookmarklet scripts on build. Web files don't receive any special treatment from the builder (no transformation, no minification, etc.). This could be improved, but right now the webpage is not the main priority of this repository and I don't want to end with yet another react webpage. :dancer:

## How to run

### Install dependencies

```bash
npm install
```

### Build

Generate the final bookmarklet scripts and merge them with the content from `src-web`

```bash
npm run build
```

### Run dev server

Generate and serve the bookmarklet code.

```bash
npm run dev
```

### Format and Lint

**Formatter**

```bash
npm run fmt:check # just check which files need formatting
npm run fmt       # format files
```

**Linter**

```bash
npm run lint
```

### Test

**Run all available tests**

```bash
npm run test:all
```

**Run just local tests**

```bash
npm run test
```

**Run just e2e tests**

```bash
npm run test:e2e
```

These e2e tests will run the bookmarklet final code. The tests make use of [Playwright](https://playwright.dev/) to open a page in a browser and insert the bookmark script.

NOTE: Before running the e2e tests, we might need to download the browsers and the system libraries required to run them.

```bash
npx playwright install --with-deps
```

In order to serve the correct files, a `build` will be done before running the tests.

NOTE: These tests make real connections to the supported pages. Because of that, test results could be flaky (page down, timeout, etc.), but it will give us the best representation of an user running the bookmarklet.
