/**
 * Position for the tooltip
 */
export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right' | 'floating' | 'auto';
/**
 * A single step in the tour
 */
export interface TourStep {
    /** CSS selector or HTMLElement to highlight */
    element?: string | HTMLElement;
    /** Title of the step (shown in header) */
    title?: string;
    /** Description/content of the step (supports HTML) */
    intro: string;
    /** Position of the tooltip relative to the element */
    position?: TooltipPosition;
    /** Additional CSS class for the tooltip */
    tooltipClass?: string;
    /** Additional CSS class for the highlighted element */
    highlightClass?: string;
    /** If true, user must complete an action before proceeding */
    requireAction?: boolean;
    /** Callback before entering this step. Return false to prevent. */
    onBeforeEnter?: () => boolean | Promise<boolean>;
    /** Callback after entering this step */
    onAfterEnter?: () => void;
}
/**
 * Configuration for modal step highlight
 */
export interface ModalStepConfig {
    /** Title for the modal step */
    title: string;
    /** Description for the modal step (supports HTML) */
    description: string;
    /** CSS selector for the modal element */
    selector?: string;
}
