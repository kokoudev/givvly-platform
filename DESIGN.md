# GIVVLY Design Documentation

## Overview
GIVVLY is a crowdfunding platform designed for Africa and beyond, connecting project creators with donors. The platform features a modern, clean design with a focus on accessibility and user experience.

## Design System

### Color Palette

#### Primary Colors
- **Blue Gradient**: `#2f74ff` → `#1f5fd1` (Primary actions, buttons, links)
- **Gold Gradient**: `#e8a800` → `#d97706` (Accents, highlights, premium features)

#### Neutral Colors
- **Dark Text**: `#102a43` (Headings, primary text)
- **Medium Text**: `#627d98` (Body text, secondary information)
- **Light Text**: `#9fb3c8` (Captions, labels)
- **Background**: `#f8fbff` → `#eef4fb` (Gradient background)
- **White**: `#ffffff` (Cards, containers)
- **Border**: `#e8eef7` (Dividers, borders)

#### Status Colors
- **Success**: `#10b981` → `#34d399` (Green gradient)
- **Warning**: `#f59e0b` → `#fbbf24` (Orange gradient)
- **Error**: `#ef4444` (Red)

### Typography

#### Font Family
- **Primary**: Inter (Google Fonts)
- **Weights**: 300, 400, 500, 600, 700, 800

#### Font Sizes
- **H1**: 56px (Hero title)
- **H2**: 36px (Section titles)
- **H3**: 18px (Card titles)
- **Body**: 14-18px (Regular text)
- **Small**: 12-13px (Labels, captions)

#### Letter Spacing
- **Headings**: -1.5px to -0.5px
- **Body**: Normal

### Components

#### Buttons

**Primary Button**
- Background: Linear gradient `#2f74ff` → `#1f5fd1`
- Text: White
- Padding: 12px 24px
- Border radius: 12px
- Font weight: 600
- Font size: 14px
- Box shadow: `0 8px 24px rgba(47, 116, 255, 0.25)`
- Hover: Transform translateY(-2px), shadow `0 12px 32px rgba(47, 116, 255, 0.35)`

**Secondary Button**
- Background: White
- Text: `#102a43`
- Border: 1px solid `#d9e2ec`
- Padding: 12px 20px
- Border radius: 12px
- Font weight: 600
- Font size: 14px
- Hover: Background `#f8fbff`, border `#bcd0f5`

#### Cards

**Feature Card**
- Background: White
- Border: 1px solid `#e8eef7`
- Border radius: 20px
- Padding: 32px
- Hover: Transform translateY(-6px), shadow `0 20px 50px rgba(16, 42, 67, 0.1)`, border `#bcd0f5`

**Campaign Card**
- Background: White
- Border: 1px solid `#e8eef7`
- Border radius: 20px
- Overflow: Hidden
- Hover: Transform translateY(-6px), shadow `0 20px 50px rgba(16, 42, 67, 0.12)`
- Image height: 200px
- Content padding: 24px

**Testimonial Card**
- Background: White
- Border: 1px solid `#e8eef7`
- Border radius: 20px
- Padding: 32px

#### Progress Bar
- Height: 8px
- Background: `#f0f4f8`
- Border radius: 10px
- Fill: Linear gradient `#2f74ff` → `#e8a800`

#### Badges
- Background: `#eef6ff`
- Border: 1px solid `#bcd0f5`
- Text: `#2f74ff`
- Padding: 4px 12px
- Border radius: 50px
- Font size: 12px
- Font weight: 600

### Layout

#### Container
- Max width: 1280px
- Padding: 24px (sides)
- Margin: 0 auto

#### Header
- Position: Sticky
- Top: 0
- Z-index: 100
- Background: `rgba(255,255,255,0.9)`
- Backdrop filter: Blur 20px
- Border bottom: 1px solid `#e8eef7`
- Padding: 16px 24px

#### Hero Section
- Padding: 80px 24px 120px
- Grid: 2 columns (1fr 1fr)
- Gap: 60px

#### Sections
- Padding: 80px 24px
- Background: White (alternating)

#### Footer
- Background: `#07111f`
- Color: White
- Padding: 60px 24px
- Grid: 4 columns (2fr 1fr 1fr 1fr)
- Gap: 48px

### Responsive Design

#### Tablet (≤ 968px)
- Hero: 1 column
- H1: 40px
- Feature/Campaign/Testimonial grids: 1 column
- Footer: 2 columns
- Nav links: Hidden

#### Mobile (≤ 640px)
- All grids: 1 column
- Padding: Reduced
- Font sizes: Scaled down

### Icons

The design uses emoji icons for simplicity and cross-platform compatibility:
- 💳 (Payments)
- ✅ (Verification)
- 🤖 (AI)
- 🌍 (International)
- 📊 (Dashboard)
- 👥 (Support)
- 📚 (Education)
- ❤️ (Health)
- 🌱 (Agriculture)

### Animations

#### Float Animation
```css
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}
```

#### Pulse Animation
```css
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
```

### Spacing

#### Scale
- **XS**: 4px
- **SM**: 8px
- **MD**: 16px
- **LG**: 24px
- **XL**: 32px
- **2XL**: 48px
- **3XL**: 60px

### Shadows

#### Card Shadow
- Default: `0 24px 60px rgba(16, 42, 67, 0.12)`
- Hover: `0 20px 50px rgba(16, 42, 67, 0.1)`

#### Button Shadow
- Primary: `0 8px 24px rgba(47, 116, 255, 0.25)`
- Hover: `0 12px 32px rgba(47, 116, 255, 0.35)`

### Accessibility

- Color contrast ratio: WCAG AA compliant
- Focus states: Visible on all interactive elements
- Keyboard navigation: Full support
- Screen reader: Semantic HTML structure

### Brand Guidelines

#### Logo
- Icon: Gradient background `#2f74ff` → `#e8a800`
- Text: "GIVVLY" in bold, `#102a43`
- Size: 44px icon, 20px text

#### Voice
- Tone: Professional, friendly, empowering
- Language: French (primary), English (secondary)
- Messaging: Focus on community, impact, transparency

## Implementation Notes

### Frontend Stack
- **Framework**: TanStack Start
- **Styling**: TailwindCSS
- **Icons**: Lucide React
- **State**: TanStack Query

### Key Pages

1. **Landing Page**: Hero section, features, campaigns, testimonials
2. **Campaigns Page**: Grid of all campaigns with filters
3. **Campaign Details**: Full campaign info, donation form
4. **Create Campaign**: Form for project creators
5. **Dashboard**: User's campaigns, donations, withdrawals
6. **Profile**: User settings, KYC verification
7. **Admin Panel**: Platform management (separate app)

### Mobile Money Integration

Supported providers:
- Orange Money
- Wave
- MTN MoMo
- Moov

### KYC Verification

Required documents:
- ID Card (front/back)
- Selfie
- Personal information

### Fee Structure

- Deposit fee: 200 FCFA (fixed)
- Processing fee: Variable based on amount
- Withdrawal fee: 100 FCFA (fixed)
- Premium users: Reduced processing times

## Design Assets

- Mockup: `GIVVLY-Design-Mockup.html`
- Icons: Lucide React library
- Fonts: Inter (Google Fonts)

## Future Enhancements

- Dark mode support
- More payment providers
- Advanced analytics dashboard
- Social sharing features
- Multi-language support
- Mobile app (React Native)
