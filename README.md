# Lumen · Responsive Web Design Showcase

A polished, fully responsive single-page site built with **only HTML, CSS and vanilla JavaScript**. No frameworks, no build step. Open `index.html` and it runs.

**🔗 Live demo: [satyav8.github.io/Responsive-Web-Design](https://satyav8.github.io/Responsive-Web-Design/)**

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
# or
python -m http.server
```

## What it covers

### HTML
- Semantic landmarks: `header`, `nav`, `main`, `section`, `article`, `figure`, `footer`
- Native `<dialog>` modal and `<details>/<summary>` accordion
- Accessible tabs (`role="tablist"`, `aria-selected`, arrow-key navigation)
- Skip link, ARIA live regions, labelled controls
- Forms with constraint validation attributes (`required`, `minlength`, `type="email"`)

### CSS
- Design tokens with **custom properties** and a **light/dark theme**
- **Fluid typography and spacing** with `clamp()`
- **Flexbox** (nav, wrapping flex-grow demo)
- **CSS Grid**: `repeat(auto-fit, minmax())`, `grid-template-areas` that change per breakpoint
- **Container queries** (`container-type`, `@container`) with a live resize slider
- **`:has()`** selector (locks scrolling while the mobile menu is open)
- `aspect-ratio`, `backdrop-filter` glassmorphism, `mask-image`, `conic-gradient`, `clip-path` menu reveal
- CSS-columns **masonry gallery**
- Native **scroll-snap** carousel
- Floating labels via `:placeholder-shown`
- Keyframe animations: blobs, marquee, shimmer, typing caret
- Media queries for width, orientation, `hover`/`pointer`, `prefers-reduced-motion`, `prefers-contrast`, and **print**
- Logical properties (`margin-inline`, `padding-block`, `inset`)

### JavaScript
- Theme toggle saved in `localStorage`, defaulting to the OS preference
- Responsive hamburger menu (Escape closes it, auto-resets on resize)
- Header that hides on scroll down, plus a scroll progress bar and back-to-top button
- `IntersectionObserver` for scroll reveals, a scroll-spy nav and animated counters
- Typewriter effect, keyboard-accessible tabs with a sliding indicator
- Gallery filtering using the Web Animations API
- Carousel with buttons, dots, keyboard control and an autoplay that pauses on interaction
- Monthly/yearly pricing toggle
- Live form validation with custom messages and a toast notification
- Pointer-only effects: cursor glow, card spotlight, 3D tilt, magnetic button

## Breakpoints

| Range | Layout |
|-------|--------|
| ≤ 360px | Single-column stats, compact tabs |
| ≤ 600px | Mobile: stacked form, full-width CTAs, 1-column footer |
| ≤ 900px | Tablet: hamburger menu, stacked hero, single-column pricing |
| ≤ 1100px | Laptop: 2-column footer and carousel |
| ≥ 1600px | Wider container for large screens |

## Structure

```
├── index.html
├── css/style.css
├── js/main.js
└── README.md
```
