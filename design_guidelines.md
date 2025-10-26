# Design Guidelines: Automated Review Collection Dashboard

## Design Approach

**System-Based: Linear/Notion-Inspired Dashboard Aesthetic**

This business application prioritizes data clarity, professional presentation, and efficient workflows. Drawing from Linear's clean interface design and Notion's information density, we'll create a dashboard that makes complex review data immediately actionable while maintaining visual sophistication.

**Core Design Principles:**
- Data-first hierarchy: Metrics and insights take visual priority
- Purposeful whitespace: Breathe without sacrificing information density
- Subtle depth: Layering through borders and shadows, not heavy effects
- Professional trust: Clean, reliable interface that handles sensitive customer data

---

## Typography

**Font Stack:**
- **Primary (UI/Interface):** Inter (Google Fonts)
  - Headings: 600 weight
  - Body: 400 weight
  - Labels/Meta: 500 weight
- **Data/Metrics:** Tabular figures variant of Inter for number alignment

**Type Scale:**
- **Page Titles:** text-3xl (30px) - font-semibold
- **Section Headers:** text-xl (20px) - font-semibold  
- **Card Titles:** text-lg (18px) - font-medium
- **Body Text:** text-base (16px) - font-normal
- **Labels/Meta:** text-sm (14px) - font-medium
- **Small Data:** text-xs (12px) - font-normal

**Special Typography:**
- **Large Metrics (Dashboard Stats):** text-4xl (36px) - font-semibold, tabular-nums
- **Rating Numbers:** text-2xl (24px) - font-bold

---

## Layout System

**Spacing Primitives:**
Use Tailwind units of **2, 4, 6, 8, 12, 16** for all spacing (as in p-2, gap-4, mt-6, space-y-8, py-12, mb-16)

**Container Strategy:**
- **App Shell:** Full viewport with fixed sidebar (w-64) on desktop
- **Main Content Area:** max-w-7xl with px-6 lg:px-8
- **Dashboard Cards:** Grid with gap-6
- **Forms:** max-w-2xl centered for optimal readability

**Grid Systems:**
- **Metrics Dashboard:** 4-column grid on desktop (grid-cols-1 md:grid-cols-2 lg:grid-cols-4)
- **Feedback Table:** Full-width responsive table with horizontal scroll on mobile
- **Login Page:** Centered card (max-w-md) on neutral background

---

## Component Library

### Navigation & Shell

**Sidebar (Desktop):**
- Fixed left sidebar (w-64) with logo at top (h-16)
- Navigation items with px-4, py-2, rounded-lg hover states
- Active state: subtle background with border accent
- Bottom section for user profile and theme toggle
- Collapsible on tablet (md:) using hamburger menu

**Mobile Header:**
- Sticky top header (h-16) with logo, hamburger menu, theme toggle
- Slide-out drawer navigation with backdrop overlay

### Dashboard Metrics Cards

**Stat Card Structure:**
- Rounded container (rounded-xl) with border and subtle shadow
- Padding: p-6
- Layout: Label (text-sm, text-muted) → Large Number (text-4xl) → Trend indicator (optional)
- Trend: Small pill with arrow icon (↑/↓) showing percentage change
- Grid arrangement with equal heights

**Chart Components:**
- Line chart for "Average Rating Over Time" 
- Use subtle gridlines, smooth curves
- Container: rounded-xl border with p-6
- Height: h-80 for primary charts

### Data Tables

**Feedback Table:**
- Full-width with rounded-xl border container
- Column headers: Sticky top, text-sm font-medium, border-b, py-3, px-4
- Rows: py-4 px-4, border-b on all but last
- Columns: Customer Name | Email | Rating (stars) | Date | AI Summary | Actions
- Row hover: subtle background change
- Mobile: Stack columns vertically in card format
- Pagination: Bottom centered with page numbers and prev/next

**Star Rating Display:**
- Filled/unfilled star icons (text-base or text-lg)
- Use icon library stars (solid for filled, outline for empty)

### Forms

**Login Form:**
- Centered card (max-w-md, p-8, rounded-2xl, border, shadow-lg)
- Logo and title at top (mb-8)
- Input fields: Full width, mb-4, with labels (text-sm, mb-2)
- Submit button: Full width, py-2.5, rounded-lg
- "Remember me" checkbox below inputs

**Customer Feedback Form (Public):**
- Clean, welcoming layout (max-w-2xl centered)
- Large heading: "We'd love your feedback" (text-2xl, mb-8)
- Star rating selector: Interactive, large stars (text-3xl) with gap-2
- Text area: min-h-32, rounded-lg, border, p-4
- Submit button: Prominent, centered, px-8 py-3
- Thank you state after submission

**Input Fields (All Forms):**
- Height: h-12 for text inputs
- Padding: px-4
- Border: rounded-lg with border
- Focus state: ring offset
- Labels: text-sm, font-medium, mb-2

### Buttons

**Primary Action:**
- Background with border, rounded-lg
- Padding: px-6 py-2.5
- Font: text-sm font-medium
- Hover/focus: Built-in states

**Secondary Action:**
- Border style, rounded-lg
- Same padding as primary
- Text treatment differentiates from primary

**Icon Buttons:**
- Square (h-10 w-10), rounded-lg
- Used for table actions, settings

**Export Button (Dashboard):**
- Secondary style with download icon
- Positioned top-right of feedback table

### Cards & Containers

**Standard Card:**
- Border, rounded-xl
- Padding: p-6
- Shadow: subtle shadow-sm
- Header within card: pb-4 border-b, mb-4

**Modal/Dialog:**
- Centered overlay (max-w-lg)
- Backdrop: Semi-transparent overlay
- Content: p-8, rounded-2xl
- Close button: Top-right corner

### Feedback Display

**AI Summary Display:**
- Within table: Truncated text (max 2 lines) with "Read more" link
- Expanded view: Modal showing full customer feedback + AI summary
- AI summary: Distinct visual treatment (subtle background, border-l accent, p-4, rounded)
- Layout in modal: Customer feedback section → AI Summary section

---

## Light/Dark Mode

**Theme Toggle:**
- Icon button (sun/moon) in sidebar footer (desktop) or header (mobile)
- Smooth transition between modes (transition-colors duration-200)
- Persists user preference in localStorage

**Mode Characteristics:**
- Both modes maintain identical spacing and component structure
- High contrast ratios for readability in both modes
- Table striping alternates subtly in both themes

---

## Responsive Behavior

**Breakpoints:**
- Mobile: Base styles (< 768px)
- Tablet: md: (768px+) - Sidebar becomes drawer
- Desktop: lg: (1024px+) - Full sidebar, multi-column grids

**Mobile Adaptations:**
- Sidebar: Hamburger menu → slide-out drawer
- Metrics: Stack to single column
- Tables: Transform to card layout with stacked data
- Charts: Reduce height (h-64 on mobile vs h-80 desktop)

---

## Images

**No hero images** - This is a business dashboard application focused on data and functionality.

**Icons only:**
- Use Heroicons (via CDN) throughout for consistency
- Dashboard metrics: Small icons next to stat labels (w-5 h-5)
- Navigation: Leading icons for menu items (w-5 h-5)
- Table actions: Icon-only buttons (w-4 h-4 icons)
- Star ratings: Star icon component

---

## Animations

**Minimal, purposeful motion:**
- Page transitions: None - instant navigation
- Hover states: Subtle background transitions (duration-150)
- Modal entry: Fade + scale (duration-200)
- Loading states: Spinner only when fetching data
- Toast notifications: Slide in from top-right (duration-300)