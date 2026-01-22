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
    /** Label for "Next" button */
    nextLabel?: string;
    /** Label for "Previous" button */
    prevLabel?: string;
    /** Label for "Done" button */
    doneLabel?: string;
    /** Label for "Skip" button */
    skipLabel?: string;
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
    /** Prefix for localStorage keys */
    storagePrefix?: string;
    /** Enable localStorage persistence */
    useLocalStorage?: boolean;
    /** Theme configuration */
    theme?: TourTheme;
    /** Congratulations message configuration */
    congratulations?: CongratulationsConfig;
}
/**
 * Default configuration values
 */
export declare const DEFAULT_CONFIG: Required<Omit<TourConfig, 'theme' | 'congratulations'>> & {
    theme: TourTheme;
    congratulations: Required<CongratulationsConfig>;
};
