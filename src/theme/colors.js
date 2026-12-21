/**
 * Fityra Design System — Color Palette
 * Modern, clean green-and-white athletic aesthetic.
 * High contrast, readable typography, and polished consumer mobile look.
 */

export const colors = {
  // Brand accents (Fitness Green)
  primary: '#10B981',       // Athletic emerald green
  primaryLight: '#34D399',  // Mint green accent
  primaryDark: '#059669',   // Deep emerald for readable text & active elements
  primaryMuted: 'rgba(16, 185, 129, 0.10)', // Subtle green surface tint

  secondary: '#0EA5E9',     // Sky blue for workout timers & hydration
  secondaryLight: '#38BDF8',
  secondaryDark: '#0284C7',
  secondaryMuted: 'rgba(14, 165, 233, 0.10)',

  // Muscle highlight color — Coral-red for trained muscles, Pure White for untrained
  muscleHighlight: '#FF5353',     // Coral-red for targeted/trained muscles
  muscleHighlightMuted: 'rgba(255, 83, 83, 0.22)',
  muscleInactive: '#FFFFFF',      // Pure white for untargeted muscles (as requested)
  muscleInactiveBorder: '#CBD5E1', // Slate border so white muscles stand out cleanly

  // Surfaces & Backgrounds (Clean Green-and-White Theme)
  background: '#F8FAF8',          // Clean, light minty off-white background
  surface: '#FFFFFF',             // Pure white screen/container surface
  card: '#FFFFFF',                // Clean white card surface
  cardElevated: '#FFFFFF',        // Elevated white card
  cardBorder: '#E2E8F0',          // Subtle hairline border for clean structure

  // Typography (Dark, sharp, accessible on light backgrounds)
  textPrimary: '#0F172A',         // Slate 900 — high-contrast readable dark text
  textSecondary: '#475569',       // Slate 600 — subheadings and secondary metadata
  textMuted: '#94A3B8',           // Slate 400 — timestamps and hints
  textDisabled: '#CBD5E1',        // Slate 300
  textInverted: '#FFFFFF',        // White text on dark/green buttons

  // Semantic Status
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  // Overlays & Accents
  overlay: 'rgba(15, 23, 42, 0.45)',
  divider: '#F1F5F9',             // Subtle separator line
  canvasBg: '#EDF2F7',            // Soft neutral canvas for anatomical figures
};

export default colors;
