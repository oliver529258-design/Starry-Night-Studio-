# Starry Night Studio — GitHub Pages version

Static GitHub Pages version. The admin panel uses browser localStorage, so edits are saved only in the same browser/device. It has no server or database.

## Run locally

```bash
npm install
npm run dev
```

## GitHub Pages

In the repository, open **Settings → Pages**, choose **GitHub Actions** as the source, or deploy the `dist` folder with a Pages workflow. The public page is `/`; the admin page is `/admin`; the business card is `/business-card`.

After uploading these files, open **Settings → Pages**, set **Source** to **GitHub Actions**, and wait for the `Deploy to GitHub Pages` workflow to finish.
