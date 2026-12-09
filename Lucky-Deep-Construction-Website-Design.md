# Lucky Deep Construction — Website Redesign Design Document

**Redesign Date:** 7 December 2026  
**Designer/Developer:** Kilo  
**Design System:** Tailwind CSS v3 + HTML5 + Google Fonts  
**Status:** Design complete, ready for development implementation

---

## 1. Design Overview

### 1.1 Brand Positioning
- **Company:** Lucky Deep Construction (founded 1990)
- **Location:** Risali, Bhilai, Chhattisgarh
- **Core Message:** "Creativity Meets Innovation" — one-stop real estate solution
- **Project Count:** 70+ delivered projects
- **RERA Registration:** PCG RERA 200618000255 (Deep Heritage project)

### 1.2 Target Audience
- Home buyers (2/3/4 BHK apartment seekers)
- Property investors
- Individuals looking for plot purchase
- Commercial space seekers
- Existing clients for referrals

### 1.3 Design Goals
- Modern, professional aesthetic reflecting construction/real estate credibility
- Easy content updates for project listings and testimonials
- Mobile-first responsiveness (all devices)
- Clear calls-to-action for contact/generating leads
- Showcase portfolio with RERA/financial credibility signals

---

## 2. Design System

### 2.1 Color Palette

| Token | Value | Usage |
|-------|-------|-------|
| `--bg` | `#f8f9fa` | Page background, card backgrounds |
| `--fg` | `#212529` | Primary text color |
| `--muted` | `#6c757d` | Secondary text, placeholder text |
| `--accent` | `#e87947` | Primary accent (warm orange), CTA buttons, links |
| `--accent-dark` | `#d56e3f` | Hover states, active states |
| `--success` | `#28a745` | Success states (not used actively, reserved) |
| `--info` | `#17a2b8` | Info states (not used actively, reserved) |

### 2.2 Typography

| System | Font | Weights | Usage |
|--------|------|---------|-------|
| **Display** | Playfair Display, serif | 400, 700 | Headings, hero titles, section headers |
| **Body** | Inter, sans-serif | 300, 400, 500, 600 | Body text, paragraphs, lists, navigation |

**Font loading:** Google Fonts preconnect + CSS

### 2.3 Spacing Scale

- `0.5rem` (4px) - inner spacing
- `1rem` (16px) - section padding, gaps
- `2rem` (32px) - major section padding
- `4rem` (64px) - hero top/bottom padding

### 2.4 Border Radius

- `0.25rem` (4px) - buttons, small elements
- `0.375rem` (6px) - cards, containers
- `0.5rem` (8px) - avatar images, full rounded
- `None` - some headers, modern aesthetic

### 2.5 Box Shadow

- `0 1px 2px rgba(0,0,0,0.05)` - subtle elevation
- `0 4px 6px rgba(0,0,0,0.05)` - card hover
- `0 8px 20px rgba(0,0,0,0.08)` - card active hover
- `0 2px 8px rgba(0,0,0,0.1)` - hero illustration layers

### 2.6 Transition Defaults

- All transitions: `0.3s ease`
- Box shadow, transform, color, background

---

## 3. Page Structure

### 3.1 Navigation (Header)

**Desktop:**
- Fixed top, `bg-white/95` with backdrop blur
- Left: Logo (Lucky Deep + accent color)
- Center: Desktop nav links (Projects, Services, About, Contact)
- Right: CTA button "Get in Touch"
- Links: `text-lg`, `text-[#495057]`, underline effect on hover
- On scroll: background opacity increases, shadow appears

**Mobile:**
- Hidden by default, `md:hidden`
- Hamburger button (3 lines icon)
- Mobile menu slides from right, full height, dark background
- Links vertically stacked, large touch targets

### 3.2 Hero Section

- **Background:** `bg-gradient-to-b from-[#f5f7fa] to-white`
- **Layout:** 2-column on lg+, single column on mobile
- **Left column:** Tagline, main heading, paragraph, two CTA buttons
- **Right column:** Project imagery
- **Accent element:** Warm orange `#e87947` text on "Innovation"
- **Visual elements:** Abstract shapes with low opacity (rotated, positioned corners)
- **Tagline:** "One-stop Real Estate Solution Since 1990"

### 3.3 Projects Section (Portfolio)

- **ID:** `#projects`
- **Background:** White (`bg-white`)
- **Layout:** 3-column grid on lg+, 2-column on md, 1-column on mobile
- **Card style:** White cards with rounded corners, shadow, hover lift effect
- **Image:** Full width, `object-cover`, `h-48` on desktop, responsive down
- **Content per card:**
  - Project name (heading)
  - Type/config (BHK, location)
  - Description paragraph
  - Metadata row (foundation year, project count)
- **Hover effect:** Card lifts `translate-y-2`, shadow increases

### 3.4 Services Section

- **ID:** `#services`
- **Background:** `#f8f9fa` (light gray)
- **Layout:** Image left, content right on md+; single column on mobile
- **Content:** Full-service construction narrative
- **List:** 4 services as bullet points with icon circles
- **Services listed:**
  1. Plot selection & booking
  2. Design & Vastu consultation
  3. Bank financing assistance
  4. Complete construction management

### 3.5 Testimonials Section

- **ID:** `#about`
- **Background:** White (`bg-white`)
- **Layout:** 3-column grid on lg+, 1-column on mobile
- **Card style:** White cards with padding, subtle shadow
- **Quote:** Indented/Styled paragraph in muted text
- **Client info:** Name (font-medium), role/testimony type (text-xs muted)
- **Avatar:** Circular image, 60px, with background border matching section
- **Quote attribution:** Placed at bottom right of card

### 3.6 Contact Section

- **ID:** `#contact`
- **Background:** `bg-gradient-to-b from-[#f5f7fa] to-white`
- **Layout:** 2-column on md+, single column on mobile
- **Left column:** Contact info cards (address, phone, email)
- **Right column:** Contact form
- **Form fields:** Name, email, phone, project interest dropdown, submit button
- **Submit button:** Full width, accent color (`btn-accent`)
- **Contact info format:**
  - Address: Full street address with PIN area
  - Phone: Two numbers displayed
  - Email: Clickable mailto link concept

### 3.7 Footer

- **Background:** `#1a1a1a` (dark)
- **Text color:** White with muted secondary
- **Layout:** 4-column grid on lg+, adjusts on md/mobile
- **Column 1:** Logo + tagline + brief description
- **Column 2:** "Quick Links" - nav-style links
- **Column 3:** "Our Projects" - project names
- **Column 4:** Contact details (address, phone, email)
- **Bottom bar:** Copyright + "Powered by: Ravi Solutions" link
- **Footer links:** Hover text `#e87947` (accent color)

---

## 4. Component Library

### 4.1 Buttons

| Variant | Classes | Usage |
|---------|---------|-------|
| **Primary/Accent** | `inline-block px-6 py-3 rounded bg-[#e87947] text-white font-medium hover:bg-[#d56e3f] transition-colors` | Main CTA, "Get in Touch", form submit |
| **Outline** | `inline-block px-6 py-3 rounded border border-[#e87947] text-[#e87947] font-medium hover:bg-[#e87947] hover:text-white transition-colors` | Secondary actions, "Contact Us" in hero |

### 4.2 Cards

- Base: `bg-white rounded-lg shadow-sm p-6 hover:shadow-xl transition-shadow`
- Hover: `transform translate-y-[-4px]`, shadow increase
- Used in: Projects, Testimonials, Services (icon containers)

### 4.3 Navigation Links

- Base: `relative text-lg text-[#495057] transition-colors`
- Hefore underline: `::after` pseudo-element, bottom positioning, grow on hover
- Active/Current: Can be indicated with accent color underline

### 4.4 Feature Icons (Service bullets)

- Circle: `w-4 h-4 rounded-full bg-[color] mt-1`
- SVG icons inside for visual indicators
- Used in: Services section bullet list

### 4.5 Testimonial Avatars

- Circle: `w-6 h-6 rounded-full object-cover bg-[bg-color] border-3 bg-[white]`
- Placed at start of testimonial text
- 3 avatars across in grid layout

---

## 5. Responsive Breakpoints

| Breakpoint | Class Prefix | Width | Layout Changes |
|------------|-------------|-------|----------------|
| **sm** | `sm:` | 640px | Minor adjustments |
| **md** | `md:` | 768px | **Major change**: Grid becomes 2-column, 2-column blocks stack, mobile menu appears |
| **lg** | `lg:` | 1024px | **Major change**: 3-column grids activate, 2-column sections become side-by-side |
| **xl** | `xl:` | 1280px | Finer adjustments, possibly denser grids |

---

## 6. Content Mapping (Existing Data)

### 6.1 Company Info (from research)
- **Founded:** 1990 by Mr. Kewal K. Nayyar
- **Segment since:** 2006
- **Projects delivered:** 70+ small and big
- **Services:** Real estate (plots, apartments), rental, resell, investment
- **Contact:** 
  - Address: Ground Floor, Plot 1&2, Street 17, Pragati Nagar (W), Risali, Bhilai, Chhattisgarh
  - Phone: 9893432097, 7387668605, 99702 90837
  - Email: luckydeepconstructions@gmail.com

### 6.2 RERA Reference
- **Project:** Deep Heritage
- **RERA Number:** PCG RERA 200618000255
- **Location:** Panchsheel Sector B, near Risali–Chandkhuri Road, Borsi Colony, PIN 491001, District Durg

### 6.3 Projects Mentioned
- **Deep Apartment** — 2 & 3 BHK flats and penthouses (Pragati Nagar, Risali)
- **Deep Valley Apartment** — 2 & 3 BHK flats and penthouses
- **Deep Heritage** — Ready to move, 4 towers, 6m separation, KONE lifts

### 6.4 Bank References
- SBI and AXIS Bank logos displayed on homepage (mentioned but not linked in redesign)

### 6.5 Testimonials (3)
1. **Sandeep Shrivastav** — Positive experience, home built for family
2. **Sunil Rao** — Positive building experience, design suggestions appreciated
3. **Bhaskar Sen** — Positive experience, praises the team

### 6.6 Successful Projects Page
- Deep Apartment (2/3 BHK + penthouses)
- Deep Valley Apartment (2/3 BHK + penthouses)

---

## 7. Technical Specifications

### 7.1 HTML Structure
- Semantic HTML5 elements: `<header>`, `<main>`, `<section>`, `<footer>`
- Accessible navigation with proper link text
- Form fields with proper labels
- Alt text for all imagery

### 7.2 CSS (Tailwind via CDN)
- All utility-first, custom colors in `:root` variable block
- Custom CSS for specific non-Tailwind elements:
  - Navbar scroll effect (bg opacity change on scroll)
  - Smooth scroll for anchor links
  - Mobile menu toggle JavaScript
  - Pseudo-elements for nav link underlines

### 7.3 Fonts
- **Playfair Display:** Serif, elegant for headings
- **Inter:** Sans-serif, readable for body
- Both loaded from Google Fonts CDN

### 7.4 Images
- All `img/` path references assumed existing
- Placeholder images used from original site structure
- Recommended: Replace with actual project photography
- Aspect ratios maintained consistently

### 7.5 Accessibility
- Color contrast: Accent `#e87947` on white meets WCAG AA for large text
- Focus states outlined via Tailwind `focus:ring-2 focus:ring-[#e87947]`
- Alt text provided on all image elements
- Semantic heading hierarchy (h1 → h2 → h3)

### 7.5 SEO Considerations
- Title tag: `<title>Lucky Deep Construction | Bhilai Chhattisgarh</title>`
- Meta viewport for mobile
- Semantic structure aids search engines
- Image alt texts descriptive of content

---

## 8. Migration Path from Existing Site

### 8.1 What's Preserved
- All company information (founded 1990, 70+ projects, contact details)
- RERA registration number (PCG RERA 200618000255)
- Project names (Deep Apartment, Deep Valley Apartment, Deep Heritage)
- Bank references (SBI, AXIS)
- Testimonials (3 client quotes)
- Office address and contact numbers
- "Powered by Ravi Solutions" credit

### 8.2 What Changes
- Visual design: Modern responsive vs. fixed/older style
- Navigation: Sticky/animated vs. static
- Layout: Grid-based vs. whatever the original used
- Mobile experience: Dedicated menu vs. whatever existed
- CTA placement and visibility
- Form integration (was likely absent or basic)

### 8.3 Implementation Notes
1. Replace `img/logo.png` with actual logo file
2. Update `img/` references with actual project photography
3. Consider WordPress integration if non-technical content updates needed
4. The Tailwind CDN approach means no build step required for development
5. For production, extract Tailwind config and set up proper build pipeline

---

## 9. Future Enhancements (Phase 2)

- **CMS Integration:** WordPress or Webflow for easy content updates
- **Project Filtering:** Sort by BHK type, RERA status, location
- **Calculation Tools:** EMI calculator, plot size converter
- **Blog/Articles:** Construction tips, Vastu advice, market updates
- **Image Gallery:** Lightbox/modal for project photos
- **Lead Capture:** Enhanced form withutm parameters, analytics
- **Testimonial System:** Client review management system
- **RERA Compliance:** Dynamic RERA number verification link

---

**Document Version:** 1.0  
**Last Updated:** 7 December 2026  
**Next Review:** After implementation feedback