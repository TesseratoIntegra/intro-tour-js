/**
 * Theme configuration for customizing tour appearance
 */
export interface TourTheme {
  /** Primary color for buttons and highlights */
  primaryColor?: string;
  /** Hover color for primary buttons */
  primaryHover?: string;
  /** Main text color */
  textColor?: string;
  /** Muted/secondary text color */
  textMuted?: string;
  /** Background color for tooltips */
  backgroundColor?: string;
  /** Border radius for tooltips */
  borderRadius?: string;
  /** Maximum width for tooltips */
  maxWidth?: string;
  /** Overlay background color (with alpha) */
  overlayColor?: string;
}

/**
 * Configuration for congratulations message
 */
export interface CongratulationsConfig {
  /** Show congratulations message on tour completion */
  enabled?: boolean;
  /** Title text */
  title?: string;
  /** Message text (supports HTML) */
  message?: string;
  /** Button text */
  buttonText?: string;
}

/**
 * Main configuration options for IntroTour
 */
export interface TourConfig {
  // Labels
  /** Label for "Next" button */
  nextLabel?: string;
  /** Label for "Previous" button */
  prevLabel?: string;
  /** Label for "Done" button */
  doneLabel?: string;
  /** Label for "Skip" button */
  skipLabel?: string;

  // Behavior
  /** Show progress indicator */
  showProgress?: boolean;
  /** Show bullet indicators */
  showBullets?: boolean;
  /** Exit tour when clicking overlay */
  exitOnOverlayClick?: boolean;
  /** Exit tour when pressing Escape */
  exitOnEsc?: boolean;
  /** Scroll to element when showing step */
  scrollToElement?: boolean;
  /** Padding when scrolling to element */
  scrollPadding?: number;
  /** Opacity of the overlay (0-1) */
  overlayOpacity?: number;
  /** Padding around highlighted element */
  helperElementPadding?: number;
  /** Disable interaction with highlighted elements */
  disableInteraction?: boolean;
  /** Hide "Previous" button on first step */
  hidePrev?: boolean;

  // Storage
  /** Prefix for localStorage keys */
  storagePrefix?: string;
  /** Enable localStorage persistence */
  useLocalStorage?: boolean;

  // Theme
  /** Theme configuration */
  theme?: TourTheme;

  // Congratulations
  /** Congratulations message configuration */
  congratulations?: CongratulationsConfig;
}

/**
 * Default configuration values
 */
export const DEFAULT_CONFIG: Required<Omit<TourConfig, 'theme' | 'congratulations'>> & {
  theme: TourTheme;
  congratulations: Required<CongratulationsConfig>;
} = {
  nextLabel: 'Next',
  prevLabel: 'Previous',
  doneLabel: 'Done',
  skipLabel: 'Skip',
  showProgress: true,
  showBullets: false,
  exitOnOverlayClick: false,
  exitOnEsc: true,
  scrollToElement: true,
  scrollPadding: 30,
  overlayOpacity: 0.7,
  helperElementPadding: 10,
  disableInteraction: false,
  hidePrev: true,
  storagePrefix: 'intro_tour_',
  useLocalStorage: true,
  theme: {
    primaryColor: '#c9a86c',
    primaryHover: '#b8956a',
    textColor: '#1f2937',
    textMuted: '#6b7280',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    maxWidth: '400px',
    overlayColor: 'rgba(0, 0, 0, 0.7)'
  },
  congratulations: {
    enabled: true,
    title: 'Congratulations!',
    message: 'You have completed the tour.',
    buttonText: 'Get Started'
  }
};
