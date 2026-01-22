import { TourStep, ModalStepConfig } from '../types/tour-step';
import { TourConfig, TourTheme, CongratulationsConfig } from '../types/tour-config';
/**
 * IntroTour - Advanced guided tour library built on Intro.js
 * Works with any JavaScript framework or vanilla JS
 */
export declare class IntroTour {
    private intro;
    private storage;
    private config;
    private _isRunning;
    private currentSteps;
    private isInModalStep;
    private stepBeforeModal;
    private stepsBeforeModal;
    private userOnComplete?;
    private userOnExit?;
    private userOnStepChange?;
    constructor(config?: TourConfig);
    /**
     * Merge user config with defaults
     */
    private mergeConfig;
    /**
     * Configure Intro.js options
     */
    private configureIntro;
    /**
     * Apply theme CSS variables
     */
    private applyTheme;
    /**
     * Setup auto-restore on page load
     */
    private setupAutoRestore;
    /**
     * Start the tour with given steps
     * @param steps Array of tour steps
     * @param startFrom Step index to start from (0-indexed)
     */
    start(steps: TourStep[], startFrom?: number): void;
    /**
     * Resume tour from saved step
     */
    resume(): void;
    /**
     * Go to next step
     */
    next(): void;
    /**
     * Go to previous step
     */
    previous(): void;
    /**
     * Go to specific step (0-indexed)
     */
    goTo(step: number): void;
    /**
     * Exit the tour
     */
    exit(): void;
    /**
     * Get current step index (0-indexed)
     */
    getCurrentStep(): number;
    /**
     * Check if tour is currently running
     */
    isRunning(): boolean;
    /**
     * Check if tour has been completed
     * @param tourId Optional tour identifier
     */
    hasCompleted(tourId?: string): boolean;
    /**
     * Mark tour as completed
     * @param tourId Optional tour identifier
     */
    markCompleted(tourId?: string): void;
    /**
     * Reset tour (clear completion and state)
     * @param tourId Optional tour identifier
     */
    reset(tourId?: string): void;
    /**
     * Register callback for tour completion
     */
    onComplete(callback: () => void): void;
    /**
     * Register callback for tour exit (skip/close)
     */
    onExit(callback: () => void): void;
    /**
     * Register callback for step changes
     */
    onStepChange(callback: (step: number, element?: HTMLElement) => void): void;
    /**
     * Register callback before step change
     * Return false to prevent the change
     */
    onBeforeChange(callback: (targetElement: HTMLElement) => boolean | Promise<boolean>): void;
    /**
     * Highlight a modal during the tour
     * Call completeModalStep() when the modal action is done
     */
    showModalStep(config: ModalStepConfig): void;
    /**
     * Check if there's a modal step pending
     */
    hasModalStepPending(): boolean;
    /**
     * Complete the modal step and continue tour
     * Call this after the modal action is done (e.g., after save)
     */
    completeModalStep(): void;
    /**
     * Notify that an action was completed (auto-advance)
     */
    actionCompleted(): void;
    /**
     * Restore tour after modal step
     */
    private restoreAndContinue;
    /**
     * Show congratulations message
     */
    private showCongratulations;
    /**
     * Update configuration at runtime
     */
    setConfig(config: Partial<TourConfig>): void;
    /**
     * Update theme at runtime
     */
    setTheme(theme: TourTheme): void;
    /**
     * Update congratulations config at runtime
     */
    setCongratulations(config: Partial<CongratulationsConfig>): void;
}
