# Interactive PDF Scrollytelling Site

A production-ready **Next.js 15 (App Router)** scrollytelling website that renders a PDF document interactively as users scroll through sections. Deploy-ready for Vercel.

## Features

- 📜 **Scrollytelling layout** — each PDF page is a full-screen scroll section with a caption
- 🖥️ **PDF.js rendering** — client-side PDF rendering via `pdfjs-dist` with canvas (dynamically imported)
- 🧭 **Dot navigation** (desktop) and **drawer navigation** (mobile)
- 📊 **Progress bar** — fixed top bar shows scroll progress
- 🔗 **Deep-linking** — URL hash updates on scroll; share `/#section-3` to jump directly
- ⚡ **Lazy loading** — pages render only when visible or adjacent (preloads next/prev)
- 🎨 **Dark theme** — Tailwind CSS with smooth fade-in animations
- ♿ **Accessible** — ARIA labels on all interactive elements
- 📱 **Mobile responsive** — works on all screen sizes

---

## Quick Start (Local Development)

### 1. Add your PDF

Place your PDF file at:

```
public/pdf/document.pdf
```

> **Note:** The `public/pdf/` directory contains a `.gitkeep` placeholder. Replace the PDF path in `sections.config.json` if you use a different name.

**Fetching the original PDF** (if you have the Google Drive link):
```bash
# Option A — download manually and copy to public/pdf/document.pdf
# Option B — use the helper script (requires gdown or curl with a direct link):
curl -L "YOUR_DIRECT_PDF_URL" -o public/pdf/document.pdf
```

### 2. Configure sections

Edit `sections.config.json` to map each scroll section to a PDF page:

```json
{
  "pdfPath": "/pdf/document.pdf",
  "title": "My Interactive Report",
  "description": "Scroll through to explore",
  "sections": [
    {
      "id": "intro",
      "page": 1,
      "label": "Introduction",
      "caption": "Your caption text here.",
      "captionPosition": "right"
    },
    {
      "id": "chapter-2",
      "page": 3,
      "label": "Chapter 2",
      "caption": "Jump directly to page 3 of the PDF.",
      "captionPosition": "left"
    }
  ]
}
```

| Field             | Type              | Required | Description                                                                 |
|-------------------|-------------------|----------|-----------------------------------------------------------------------------|
| `pdfPath`         | `string`          | ✅        | Public path to your PDF (relative to `/public`)                             |
| `title`           | `string`          | ✅        | Site/experience title shown in hero and browser tab                         |
| `description`     | `string`          | ❌        | Subtitle shown in the hero section                                          |
| `sections[].id`   | `string`          | ✅        | Unique slug — used as URL hash (`/#intro`)                                  |
| `sections[].page` | `number`          | ✅        | PDF page number to display for this section                                 |
| `sections[].label`| `string`          | ✅        | Section heading shown beside the PDF                                        |
| `sections[].caption`| `string`        | ❌        | Descriptive text shown beside the PDF page                                  |
| `sections[].captionPosition` | `"left"\|"right"` | ❌ | Which side the caption appears on (default: `right`)               |

### 3. Install dependencies

```bash
npm install
```

### 4. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Build for production

```bash
npm run build
npm start
```

---

## Replacing the PDF

1. Drop your new PDF into `public/pdf/` (e.g., `public/pdf/my-report.pdf`)
2. Update `sections.config.json` → `pdfPath` to `"/pdf/my-report.pdf"`
3. Update the `sections` array to reflect the pages in your new PDF
4. Run `npm run dev` to preview

---

## Tuning Scrollytelling Sections

Each entry in the `sections` array in `sections.config.json` controls:

- **Which PDF page** to display (`page`)
- **What text** appears beside it (`label`, `caption`)
- **Which side** the text appears (`captionPosition: "left" | "right"`)
- **The deep-link URL hash** (`id` → `/#section-id`)

**You don't need to include every page** — only the pages you want to highlight as scroll stops.

**Breakpoints** are defined by scrolling position: each section takes `min-h-screen` (100vh), so one scroll stop = one screen height of scrolling.

---

## Deploying to Vercel

### One-click deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### Manual deploy

1. Push this repository to GitHub
2. Import the repo in [Vercel Dashboard](https://vercel.com/new)
3. Vercel auto-detects Next.js — no extra config needed
4. **Important:** Add your PDF to `public/pdf/document.pdf` before deploying (or add it as a build step)

> The `vercel.json` in this repo configures the build command and output directory.

### Environment variables

No environment variables are required. All configuration is done via `sections.config.json`.

---

## Project Structure

```
.
├── public/
│   └── pdf/
│       └── document.pdf        ← Place your PDF here
├── src/
│   ├── app/
│   │   ├── layout.tsx          Root layout (metadata)
│   │   ├── page.tsx            Home page
│   │   └── globals.css         Tailwind + global styles
│   ├── components/
│   │   ├── PDFScrollyteller.tsx  Main scrollytelling orchestrator
│   │   ├── PDFPage.tsx           PDF.js canvas renderer (lazy-loaded)
│   │   ├── ProgressBar.tsx       Fixed top progress indicator
│   │   ├── SectionNav.tsx        Desktop dot navigation
│   │   └── LoadingSpinner.tsx    Loading state component
│   └── lib/
│       └── types.ts            TypeScript interfaces
├── sections.config.json        ← Edit this to configure your experience
├── next.config.ts              Next.js + webpack config
├── tailwind.config.ts          Tailwind theme
├── vercel.json                 Vercel deployment config
└── package.json
```

## Tech Stack

- **[Next.js 15](https://nextjs.org)** (App Router, static output)
- **[React 18](https://reactjs.org)**
- **[TypeScript](https://www.typescriptlang.org)**
- **[Tailwind CSS](https://tailwindcss.com)**
- **[PDF.js](https://mozilla.github.io/pdf.js/)** (`pdfjs-dist`) — dynamically imported, worker loaded from CDN

## Performance Notes

- PDF.js is loaded via `next/dynamic` with `ssr: false` — zero server-side cost
- Pages are rendered lazily: only the current, previous, and next pages load
- The PDF document is cached after the first load — navigating back is instant
- The PDF.js worker is loaded from jsDelivr CDN to keep the bundle small
