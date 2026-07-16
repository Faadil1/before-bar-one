# Before Bar One

A one-screen structural alignment check for fictional ensemble-part metadata.

Live site: <https://faadil1.github.io/before-bar-one/>

## Run locally

```bash
npm install
npm run dev
```

## Validate

```bash
npm test
npm run typecheck
npm run build
```

## Deploy to GitHub Pages

The repository includes a GitHub Actions workflow that validates and deploys the app on every push to `main`.

1. Create a public GitHub repository named `before-bar-one` under the `Faadil1` account. Leave it empty: no generated README, license, or `.gitignore`.
2. Push this project to the repository.
3. In GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**.
4. Open the **Actions** tab and wait for **Deploy Before Bar One to GitHub Pages** to finish.

The published URL is `https://faadil1.github.io/before-bar-one/`. Later pushes to `main` redeploy automatically.

## Product truth

The prototype compares local, synthetic edition metadata. It does not parse notation or PDFs, analyze audio, verify musical correctness, or connect to an external catalogue.

## Demo flow

1. Run the structural check.
2. Inspect the eight-bar void after rehearsal mark C.
3. Drag the edition lever from `1987-F` to `2001-R`.
4. Watch the missing segments restore and the five routes arrive together at D.
