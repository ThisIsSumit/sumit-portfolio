# Sumit Portfolio

A modern, single-page developer portfolio built with **React + TypeScript + Vite**.

It highlights:
- Hero + About sections
- Tech stack showcase
- Project cards
- Experience timeline
- Contact and footer

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- Motion (`motion/react`)
- Lucide React icons

## Getting Started

### Prerequisites

- Node.js 18+ (recommended)
- npm

### Install & Run

```bash
npm install
npm run dev
```

App runs at: `http://localhost:3000`

## Available Scripts

- `npm run dev` - start development server
- `npm run build` - create production build in `dist/`
- `npm run preview` - preview the production build locally
- `npm run lint` - ESLint + TypeScript type checks (also runs in CI before deploy)
- `npm run format` - format the code with Prettier
- `npm run clean` - remove `dist/`

### Environment

Copy `.env.example` to `.env.local` and fill in `VITE_FORMSPREE_ENDPOINT` and `VITE_EMAIL_ADDRESS`.

## Project Structure

```text
src/
  components/      # Page sections (Hero, About, Projects, Experience, Education, Contact…)
  components/ui/   # Shared Section / SectionHeader building blocks
  assets/projects/ # Project images (WebP)
  lib/             # Utilities, env helper, active-section hook
  App.tsx          # Main app composition
  constants.ts     # Portfolio content (projects, experience, skills, education, socials)
  types.ts         # Shared TypeScript types
public/            # favicon.svg and og-image.jpg (social share preview)
```

## Customize Content

To personalize this portfolio:
- Edit `src/constants.ts` for projects, experience, skills, education and social links.
- Update section UI/wording inside `src/components/*`.
- Add project images to `src/assets/projects/` as **WebP, ~960px wide** (keep each under ~150 KB).
- SEO / social preview tags live in `index.html`.

## Build for Production

```bash
npm run build
npm run preview
```

Deploy the generated `dist/` folder to your preferred static host (Vercel, Netlify, GitHub Pages, etc.).

## Deploy with GitHub Actions (GitHub Pages)

This repo includes a workflow at `.github/workflows/deploy.yml`.

### One-time GitHub setup

1. Open your repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Go to **Settings → Secrets and variables → Actions** and add these repository secrets (as needed):
  - `VITE_FORMSPREE_ENDPOINT` (**required if `VITE_FORMSPREE_URL` is not set**)
  - `VITE_FORMSPREE_URL` (**required if `VITE_FORMSPREE_ENDPOINT` is not set**)
  - `VITE_EMAIL_ADDRESS` (**required**)
  - `VITE_BASE_PATH` (optional override, example: `/sumit-portfolio/` without quotes)
5. Push to `main` (or run the workflow manually from the **Actions** tab).

### Result

After a successful workflow run, your portfolio will be available at:

`https://<your-github-username>.github.io/sumit-portfolio/`

If your repository name changes, the deploy URL path changes too.

If both `VITE_FORMSPREE_ENDPOINT` and `VITE_FORMSPREE_URL` are set, `VITE_FORMSPREE_ENDPOINT` takes priority.
