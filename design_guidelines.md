# HerStrength: Menstrual Cycle & Training App Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from modern health and fitness apps (MyFitnessPal, Flo, Oura) with emphasis on clean data visualization, quick logging interfaces, and empowering color psychology tailored to female health tracking.

## Core Design Principles
1. **Empowerment Through Clarity**: Visual design celebrates feminine strength while maintaining professional credibility
2. **Effortless Logging**: Every interaction prioritized for speed and minimal cognitive load
3. **Phase-Driven Visual Language**: Color-coded system creates instant recognition of cycle phases
4. **Mobile-First Confidence**: Touch-friendly targets, thumb-zone optimization, single-hand operation

## Color Palette

### Primary Colors
- **Hot Pink** (#FF69B4 / 330 100% 71%): Primary brand color, CTAs, active states, menstrual phase
- **Cornflower Blue** (#6495ED / 219 79% 66%): Secondary actions, luteal phase, cooling contrast
- **Light Background** (#F0F4F8 / 210 25% 95%): Main background, card surfaces
- **Dark Text** (#1F2937 / 218 24% 17%): Primary text, icons
- **Neutral Gray** (#E5E7EB / 220 14% 91%): Borders, disabled states, dividers

### Phase-Specific Colors
- **Menstrual**: Hot Pink (#FF69B4)
- **Follicular**: Energetic Green (120 60% 65%)
- **Ovulatory**: Vibrant Yellow/Gold (45 90% 60%)
- **Luteal**: Calming Teal (#6495ED)

### Semantic Colors
- **Success/Energy High**: Green (142 71% 45%)
- **Warning/Moderate**: Amber (38 92% 50%)
- **Alert/Pain**: Red-Orange (14 91% 58%)

## Typography
- **Font Family**: System font stack (-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif)
- **Headings**: font-extrabold (800 weight)
  - H1: 2.5rem (40px) / 3rem (48px) on desktop
  - H2: 2rem (32px)
  - H3: 1.5rem (24px)
- **Body**: font-normal (400 weight)
  - Large: 1.125rem (18px)
  - Regular: 1rem (16px)
  - Small: 0.875rem (14px)
- **Data/Numbers**: font-bold (700 weight) for emphasis

## Layout System
**Spacing Units**: Use Tailwind spacing scale focusing on 2, 4, 6, 8, 12, 16, 20 units
- **Component Padding**: p-4 to p-6 (mobile), p-6 to p-8 (desktop)
- **Section Spacing**: mt-8 to mt-12 (mobile), mt-12 to mt-20 (desktop)
- **Card Gaps**: gap-4 to gap-6
- **Container**: max-w-7xl with px-4 (mobile), px-6 (tablet), px-8 (desktop)

## Component Library

### Navigation
- **Top Bar**: Fixed position, white background with subtle shadow, includes logo left, profile/settings right
- **Bottom Navigation** (Mobile): Fixed bottom bar with 4 icons (Calendar, Workouts, Symptoms, Profile), active state shows phase color

### Cards & Containers
- **Rounded Corners**: rounded-xl (12px) for cards, rounded-lg (8px) for buttons
- **Shadows**: 
  - Cards: shadow-md (medium elevation)
  - Modals: shadow-2xl (high elevation)
  - Hover states: shadow-lg
- **Card Structure**: White background, 1px border in neutral gray, padding p-6

### Buttons
- **Primary**: Hot pink background, white text, font-semibold, rounded-lg, py-3 px-6
- **Secondary**: Cornflower blue background, white text
- **Outline**: 2px border in phase color, transparent background with backdrop-blur-sm when on images, colored text
- **Icon Buttons**: Circular, p-3, phase-colored background on active

### Forms & Inputs
- **Text Inputs**: White background, 2px border (neutral gray default, phase color on focus), rounded-lg, py-3 px-4
- **Date Picker**: Calendar grid with phase colors highlighting relevant dates, current day outlined
- **Sliders/Scales**: Track in neutral gray, thumb in phase color, labels at endpoints
- **Multi-Select**: Pill-style tags with phase color background, white text, rounded-full

### Calendar Component
- **Monthly Grid**: 7 columns, phase colors as background gradients
- **Day Cells**: Rounded, shows date number, small dot indicators for logged data
- **Phase Bands**: Horizontal colored bars showing phase duration
- **Current Day**: Bold outline with phase color, elevated shadow

### Data Visualization
- **Phase Indicator**: Large circular progress ring showing current cycle day, gradient fill with phase color
- **Workout Progress**: Horizontal bar charts with phase color fills, RPE scale 1-10 visualization
- **Symptom Tracking**: Icon grid with intensity heatmap (light to dark phase colors)

### Modals & Overlays
- **Modal Container**: Centered, max-w-md to max-w-2xl, white background, rounded-2xl, shadow-2xl
- **Backdrop**: bg-black/50 with backdrop-blur-sm
- **Modal Header**: Phase color accent bar (h-1) at top, close button top-right
- **Modal Actions**: Sticky footer with primary action right-aligned

## Key Screens Layout

### Authentication
- **Centered card** on light background with subtle phase color gradient
- Logo top-center, form below, toggle between sign up/login
- Social proof text: "Join 10,000+ women optimizing their training"

### Onboarding
- **Progress indicator** at top showing 4 steps
- Single question per screen, large touch targets
- Encouraging copy with phase color accents
- "Skip for now" option in neutral text

### Dashboard (Main Calendar)
- **Top**: Current phase banner with icon, name, day count, recommendation preview
- **Middle**: Monthly calendar with phase overlays
- **Bottom**: Quick action buttons (Log Period, Log Workout, Log Symptoms)
- **Floating FAB**: Phase-colored circle, bottom-right, quick log shortcut

### Workout Logging
- **Modal form** with segmented steps
- Activity type: Large icon buttons in grid (2x2 mobile, 3x2 tablet)
- Body parts: Multi-select pill buttons
- RPE slider: Visual 1-10 scale with emoji indicators
- Duration: Number input with increment/decrement buttons
- Phase-specific encouragement text at bottom

### Phase Recommendations
- **Hero section** with phase color gradient background, phase icon, phase name
- **Summary card**: Hormonal state bullet points
- **Recommendation card**: Workout guidance with specific exercises listed
- **Science snippet**: "Why this works" expandable section with citation

## Imagery Strategy
- **Hero Images**: NOT used - app relies on color, data visualization, and clear UI
- **Icons**: Use Heroicons for UI elements, custom phase icons (menstrual drop, follicular sprout, ovulatory sun, luteal moon)
- **Illustrations**: Minimal line art for onboarding screens, phase-colored accent strokes
- **Profile**: User avatar placeholder with initials on phase color background

## Interaction Patterns
- **Haptic Feedback**: Subtle vibration on important actions (logging complete, phase change)
- **Loading States**: Phase color spinner or skeleton screens matching content structure
- **Empty States**: Encouraging illustration + CTA, "Start by logging your last period"
- **Success Confirmations**: Toast notifications, top-center, green background, 3-second auto-dismiss
- **Transitions**: Smooth 200-300ms ease-in-out, slide-up for modals, fade for overlays

## Accessibility & Dark Mode
- **Contrast Ratios**: All text meets WCAG AA standards (4.5:1 minimum)
- **Touch Targets**: Minimum 44x44px for all interactive elements
- **Dark Mode**: NOT implemented initially - light mode optimized for health/energy psychology
- **Labels**: All form inputs have visible labels, icon buttons include aria-labels

## Responsive Breakpoints
- **Mobile**: < 640px (base styles)
- **Tablet**: 640px - 1024px (md: prefix)
- **Desktop**: > 1024px (lg: prefix)
- **Max Content Width**: 1280px (max-w-7xl)