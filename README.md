# Interactive PDF Site

A production-ready **Next.js 14 (App Router)** scrollytelling website that renders a PDF document interactively as users scroll through sections.

## Features

- 📜 **Scrollytelling layout** — each PDF page is paired with a caption in a full-screen scroll section
- 🖥️ **PDF.js rendering** — client-side PDF rendering via `pdfjs-dist` with canvas
- 🧭 **Dot navigation** (desktop) and **drawer navigation** (mobile)
- 📊 **Progress bar** — fixed top bar shows scroll progress through sections
- 🔗 **Deep-linking** — URL hash updates as you scroll; share links to specific sections
- ⚡ **Lazy loading** — PDF pages are only rendered when visible (or adjacent)
- 🎨 **Dark theme** — Tailwind CSS dark UI with smooth animations
- ♿ **Accessible** — ARIA labels on all interactive elements

## Getting Started

### 1. Add your PDF

Place your PDF file at:

```
public/pdf/document.pdf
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
    }
  ]
}
```

| Field             | Type              | Description                              |
|-------------------|-------------------|------------------------------------------|
| `id`              | `string`          | Unique ID (used for URL hash deep-links) |
| `page`            | `number`          | PDF page number to display               |
| `label`           | `string`          | Section heading                          |
| `caption`         | `string?`         | Descriptive text shown beside the page   |
| `captionPosition` | `"left"\|"right"` | Which side the caption appears on        |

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

## Project Structure

```
src/
├── app/
│   ├── layout.tsx            # Root layout with metadata
│   ├── page.tsx              # Home page
│   └── globals.css           # Tailwind + global styles
├── components/
│   ├── PDFScrollyteller.tsx  # Main scrollytelling orchestrator
│   ├── PDFPage.tsx           # PDF.js canvas renderer
│   ├── ProgressBar.tsx       # Fixed top progress indicator
│   ├── SectionNav.tsx        # Desktop dot navigation
│   └── LoadingSpinner.tsx    # Loading state component
└── lib/
    └── types.ts              # TypeScript interfaces

sections.config.json          # User-editable section configuration
public/pdf/                   # Place your PDF here
```

## Tech Stack

- **Next.js 14** (App Router)
- **React 18**
- **TypeScript**
- **Tailwind CSS**
- **PDF.js** (`pdfjs-dist`) — rendered via CDN worker
