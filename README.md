# BRYTE Website

Official website for BRYTE (Brown Refugee Youth Tutoring & Enrichment) - a student-run organization at Brown University dedicated to supporting refugee youth through academic tutoring and mentoring.

## Tech Stack

- **Framework:** Next.js 14+ (App Router)
- **Language:** TypeScript
- **Styling:** CSS Modules + Global CSS
- **CMS:** Cosmic CMS (Headless CMS)
- **UI Components:** Radix UI (Accordion, Navigation Menu, Dialog)
- **Fonts:** League Spartan

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Cosmic CMS account with a main content bucket (pages, sections, FAQs, resources, images)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/fullstackatbrown/project-bryte.git
cd project-bryte
```

2. Install dependencies:
```bash
npm install
```

3. Copy `.env.example` to `.env.local` and fill in your credentials:
```bash
cp .env.example .env.local
```

```env
COSMIC_BUCKET_SLUG="your-main-bucket-slug"
COSMIC_READ_KEY="your-main-read-key"
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="your-app-password"
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/app/
├── components/         # Reusable UI components
│   ├── accordion/     # FAQ / Events accordion
│   ├── empty-state/   # Empty Cosmic content message
│   ├── footer/        # Site footer
│   ├── header/        # Desktop navigation
│   ├── masthead/      # Page hero section
│   ├── page-cta/      # End-of-page Join/Donate band
│   ├── section/       # Content section component
│   └── slideshow/     # Image slideshow
├── pages/             # Route pages
├── lib/
│   ├── cosmic.ts
│   ├── cosmic-images.ts
│   ├── cosmic-masthead.ts
│   └── site-settings.ts
└── globals.css
```

## Site Navigation

Desktop and mobile share one nav list (`NAV_ITEMS`): Home, About Us, FAQ, Resources, Our Partners, Events, Join Us!

There is intentionally no public calendar (privacy for young students). `/pages/calendar` redirects to Events.

## Editing content in Cosmic

Cosmic is the source of truth for marketing copy and photos. Page chrome (nav routes) stays in code. Masthead title words keep code defaults until you set Cosmic fields; body sections omit when empty.

Updates usually appear within about a minute (`revalidate = 60`).

### Site settings (footer, donate, CTAs)

Edit the **Site Settings** object (type `site-settings`). Fields:

| Field | Purpose |
|-------|---------|
| `org_name` | Footer org name |
| `footer_blurb` | Short footer text |
| `contact_email` | Footer + FAQ mailto, and where contact form submissions are delivered |
| `donate_url` | Donate button URL |
| `donate_title` / `donate_subtitle` / `donate_button_label` | Donate card copy (Contact page; overridable on `contact`) |
| `social_links` | Repeatable `{ label, url }` |
| `cta_join_label` / `cta_donate_label` | End-of-page CTA band labels |

### Home page (`pages` / `home-page`)

Masthead metadata (optional overrides):

- `masthead_subtitle` — orange pill under the wordmark
- `animated_words` — repeatable or comma-separated (e.g. child, family, care)
- `show_at_symbol`, `show_whole_section` — booleans
- `top_pill_color` — `maroon` / `green` / `orange`
- `seo_title`, `seo_description` — optional SEO overrides

Home page sections, top to bottom (each is a **sections** object, edited directly):

- **`home-stats`** — body text like `130+ tutees helped each semester & 1500+ students tutored since 2006` (stats separated by `&`)
- **`about-us-why-bryte`** (title "Home - Whats BRYTE?") — `header`, `body_text`, first image
- **`home-how-bryte-helps`** — first paragraph is the lead; each list item is a card, with its **bold** text as the card title
- **`home-slideshow`** — the bottom carousel; reorder/add/remove in its **images** field

Images: upload JPEG/PNG when possible. HEIC (iPhone) uploads are converted automatically via imgix `auto=format`.

### Per-page mastheads

On each page object (`about-us`, `faqs` or legacy `faq-partners`, `community-partners`, `events`, `resources`, `contact`), you can set:

- `title_words` — space-separated or list (e.g. `Community Partners`)
- `top_pill_color`
- `decorative_pills` — repeatable `{ color, size, row, position }`

### Contact (`pages` / `contact`)

- Masthead fields above
- `form_title`, `form_subtitle`
- Optional donate overrides: `donate_url`, `donate_title`, `donate_subtitle`, `donate_button_label` (else site-settings)

### FAQ

The FAQ page is the **pages** object `faq-partners` ("FAQ"). To add a question:

1. Create a **sections** object. Put the question in **header** (if left blank, the object title is used) and the answer in **body_text**.
2. Open the FAQ page object and add the new section to its **sections** field (drag to reorder).

### Resources (`pages` / `resources`)

- `intro_header`, `intro_body` — intro band above links
- Parent accordion title comes from the Cosmic **`resources-for-parents`** section **title**

### Partners slideshow

Edit the **sections** object `slideshow` ("Slideshow"): its **header** is the heading above the carousel and its **images** field holds the photos. (If the `community-partners` page's own **images** field is filled, those are used instead.)

### Events

1. Create **pages** / `events`.
2. Attach sections (Science & Career Day, Annual Ice Skating, Movie Night, BRYTE Graduation, New Tutor and Returning Tutor Training).
3. Use `header` + `body_text` (+ optional images).

### About “Why BRYTE?”

Section slug **`home-why-bryte`** renders as a full section below the About accordion.

## Design System

### Colors
- `#fefae1` - Cream (background)
- `#fce794` - Yellow (accents)
- `#22300d` - Dark Green (text/sections)
- `#964238` - Maroon (pills/buttons)
- `#d9813a` - Orange (accents)

### Typography
- Primary Font: League Spartan
- Font weights: variable (loaded via next/font)

## Deployment

### Recommended: Vercel

1. Push your code to GitHub
2. Visit [vercel.com](https://vercel.com) and sign in with GitHub
3. Import your repository
4. Add environment variables from `.env.example` / `.env.local`
5. Deploy a **preview** first, then promote to production

### Environment Variables for Production

- `COSMIC_BUCKET_SLUG`
- `COSMIC_READ_KEY`
- `EMAIL_USER`
- `EMAIL_PASS`
- `NEXT_PUBLIC_SITE_URL` (optional; used by sitemap/robots)

### Notes

- Pages use ISR (`revalidate = 60`) so Cosmic updates appear within about a minute without a full redeploy.
- The contact form rate limit is in-memory and is best-effort on serverless hosts (each instance has its own counter).
- A git tag `posts-archive` marks the last revision that included the old Posts/blog feature.

## Scripts

```bash
npm run dev      # Development server (Turbopack)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # ESLint
```

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Cosmic CMS Documentation](https://www.cosmicjs.com/docs)
- [Radix UI Documentation](https://www.radix-ui.com/docs)

## Contributing

This project is maintained by students at Brown University. For questions or contributions, please contact Full Stack at Brown or the BRYTE organization.

## License

© 2025 BRYTE - Brown Refugee Youth Tutoring & Enrichment
