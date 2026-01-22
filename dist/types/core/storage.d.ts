/**
 * Storage manager for tour persistence
 */
export declare class TourStorage {
    private prefix;
    private enabled;
    private readonly COMPLETED_KEY;
    private readonly CURRENT_STEP_KEY;
    private readonly ACTIVE_KEY;
    constructor(prefix?: string, enabled?: boolean);
    private getKey;
    private get;
    private set;
    private remove;
    /**
     * Check if tour has been completed
     * @param tourId Optional tour identifier for multiple tours
     */
    hasCompleted(tourId?: string): boolean;
    /**
     * Mark tour as completed
     * @param tourId Optional tour identifier for multiple tours
     */
    markCompleted(tourId?: string): void;
    /**
     * Reset tour completion status
     * @param tourId Optional tour identifier for multiple tours
     */
    resetCompleted(tourId?: string): void;
    /**
     * Save current step index
     */
    saveCurrentStep(step: number): void;
    /**
     * Get saved step index
     */
    getSavedStep(): number;
    /**
     * Clear current step
     */
    clearCurrentStep(): void;
    /**
     * Check if tour is active (for auto-restore)
     */
    isActive(): boolean;
    /**
     * Set tour as active
     */
    setActive(active: boolean): void;
    /**
     * Clear all tour state (except completion)
     */
    clearState(): void;
    /**
     * Clear everything including completion status
     */
    clearAll(tourId?: string): void;
}
