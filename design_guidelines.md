# Auto-Committer App - Design Guidelines

## Design Approach
**System-Based Approach**: Drawing inspiration from GitHub's Primer design system and Linear's modern developer aesthetic. These systems excel at creating clean, functional interfaces that developers trust and enjoy using.

**Core Principles**:
- Developer-first clarity over decorative elements
- Information hierarchy that prioritizes commit status and scheduling
- Efficient workflows with minimal clicks
- Professional, trustworthy appearance that reflects GitHub's ecosystem

---

## Color Palette

### Dark Mode (Primary)
- **Background**: 12 8% 8% (deep charcoal, GitHub-inspired)
- **Surface**: 12 8% 12% (elevated cards/panels)
- **Border**: 12 8% 20% (subtle divisions)
- **Primary**: 215 90% 62% (GitHub blue for actions/links)
- **Success**: 142 76% 45% (commit success states)
- **Muted Text**: 12 8% 65%
- **Primary Text**: 12 8% 95%

### Light Mode (Secondary)
- **Background**: 0 0% 100%
- **Surface**: 210 20% 98%
- **Border**: 214 20% 88%
- **Primary**: 215 90% 55%
- **Success**: 142 76% 38%

---

## Typography

**Font Family**: 
- Primary: 'Inter', system-ui, sans-serif (via Google Fonts)
- Monospace: 'JetBrains Mono', monospace (for commit hashes, timestamps)

**Scale**:
- Hero/Display: text-4xl font-bold (36px)
- Section Headers: text-2xl font-semibold (24px)
- Card Titles: text-lg font-medium (18px)
- Body: text-base (16px)
- Caption/Meta: text-sm text-muted (14px)
- Code/Timestamps: text-sm font-mono (14px)

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16** for consistency
- Component padding: p-4 to p-6
- Section spacing: space-y-8
- Card gaps: gap-4
- Large sections: py-12 to py-16

**Container Strategy**:
- Max width: max-w-6xl mx-auto
- Side padding: px-4 md:px-8
- Dashboard grid: Two-column on desktop (lg:grid-cols-2), single on mobile

---

## Component Library

### Navigation
- Top header bar with app logo/name, GitHub connection status indicator
- User avatar/menu in top-right with repository selector dropdown
- Sticky header (sticky top-0) with subtle backdrop blur

### Dashboard Layout (Main View)
**Two-Column Grid**:
- **Left Column**: 
  - Repository selector card (dropdown with search)
  - Commit scheduler card with interval controls
  - Manual commit trigger button (large, primary)
  
- **Right Column**:
  - Status card showing next scheduled commit with countdown
  - Recent commits timeline (last 5-10 commits)

### Key Cards
1. **Repository Selector**
   - Searchable dropdown with repo names
   - Branch selector below
   - Visual indicator for connected status

2. **Scheduler Configuration**
   - Radio buttons or segmented control for intervals (Hourly/Daily/Weekly)
   - Time picker for specific scheduling
   - Enable/Disable toggle (prominent)

3. **Status Dashboard**
   - Large countdown timer to next commit
   - Last commit timestamp with relative time
   - Visual status indicator (green dot = active)

4. **Commit History Timeline**
   - Vertical timeline with commit entries
   - Each entry: timestamp, commit hash (monospace), auto-generated message
   - Subtle hover states for entries

### Buttons
- **Primary Action**: Solid background, primary blue, medium-large size (py-3 px-6)
- **Secondary**: Outline style with border-primary
- **Danger**: Red for destructive actions (disconnect, disable)

### Form Inputs
- Dark backgrounds matching surface color
- Subtle borders that brighten on focus
- Clear labels above inputs
- Helper text below in muted color

### Icons
Use **Heroicons** (outline style) via CDN for:
- Git commit icon, clock/schedule, repository, settings, check/success states

---

## Specific Sections

### Header (60px height)
- App name with small GitHub icon
- Connection status badge (green dot + "Connected to GitHub")
- User menu with avatar

### Main Dashboard
- Welcome message: "Auto-Commit Scheduler" (text-3xl font-bold)
- Subheading explaining the app (text-muted)
- Two-column grid (gap-8) with cards

### Empty States
- When no repository selected: Centered message with icon prompting selection
- When commit history empty: "No commits yet" with suggestion to trigger manual commit

---

## Interactions & Animations
**Minimal, Purposeful Animations**:
- Smooth transitions on card hover (subtle scale or shadow increase)
- Countdown timer updates smoothly every second
- Success toast notification after manual commit (slide-in from top-right)
- Loading spinners for API calls (subtle, inline)

**No excessive motion** - maintain developer tool professionalism

---

## Images
**No hero image required** - This is a utility dashboard, not a marketing page.

**Icons Only**:
- GitHub logo for branding context
- Status indicators (checkmarks, alert icons)
- Repository/branch visual markers

---

## Accessibility
- Full keyboard navigation support
- ARIA labels for all interactive elements
- Consistent dark mode across all inputs and text fields
- High contrast ratios meeting WCAG AA standards
- Focus indicators on all interactive elements

---

## Mobile Responsiveness
- Single column layout on mobile
- Sticky header collapses to hamburger menu
- Cards stack vertically with full width
- Touch-friendly button sizes (minimum 44px tap targets)