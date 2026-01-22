/**
 * Storage manager for tour persistence
 */
export class TourStorage {
  private prefix: string;
  private enabled: boolean;

  private readonly COMPLETED_KEY = 'completed';
  private readonly CURRENT_STEP_KEY = 'current_step';
  private readonly ACTIVE_KEY = 'active';

  constructor(prefix: string = 'intro_tour_', enabled: boolean = true) {
    this.prefix = prefix;
    this.enabled = enabled;
  }

  private getKey(key: string): string {
    return `${this.prefix}${key}`;
  }

  private get(key: string): string | null {
    if (!this.enabled) return null;
    try {
      return localStorage.getItem(this.getKey(key));
    } catch {
      return null;
    }
  }

  private set(key: string, value: string): void {
    if (!this.enabled) return;
    try {
      localStorage.setItem(this.getKey(key), value);
    } catch {
      // localStorage not available
    }
  }

  private remove(key: string): void {
    if (!this.enabled) return;
    try {
      localStorage.removeItem(this.getKey(key));
    } catch {
      // localStorage not available
    }
  }

  /**
   * Check if tour has been completed
   * @param tourId Optional tour identifier for multiple tours
   */
  hasCompleted(tourId?: string): boolean {
    const key = tourId ? `${this.COMPLETED_KEY}_${tourId}` : this.COMPLETED_KEY;
    return this.get(key) === 'true';
  }

  /**
   * Mark tour as completed
   * @param tourId Optional tour identifier for multiple tours
   */
  markCompleted(tourId?: string): void {
    const key = tourId ? `${this.COMPLETED_KEY}_${tourId}` : this.COMPLETED_KEY;
    this.set(key, 'true');
  }

  /**
   * Reset tour completion status
   * @param tourId Optional tour identifier for multiple tours
   */
  resetCompleted(tourId?: string): void {
    const key = tourId ? `${this.COMPLETED_KEY}_${tourId}` : this.COMPLETED_KEY;
    this.remove(key);
  }

  /**
   * Save current step index
   */
  saveCurrentStep(step: number): void {
    this.set(this.CURRENT_STEP_KEY, step.toString());
  }

  /**
   * Get saved step index
   */
  getSavedStep(): number {
    const saved = this.get(this.CURRENT_STEP_KEY);
    return saved ? parseInt(saved, 10) : 0;
  }

  /**
   * Clear current step
   */
  clearCurrentStep(): void {
    this.remove(this.CURRENT_STEP_KEY);
  }

  /**
   * Check if tour is active (for auto-restore)
   */
  isActive(): boolean {
    return this.get(this.ACTIVE_KEY) === 'true';
  }

  /**
   * Set tour as active
   */
  setActive(active: boolean): void {
    if (active) {
      this.set(this.ACTIVE_KEY, 'true');
    } else {
      this.remove(this.ACTIVE_KEY);
    }
  }

  /**
   * Clear all tour state (except completion)
   */
  clearState(): void {
    this.clearCurrentStep();
    this.setActive(false);
  }

  /**
   * Clear everything including completion status
   */
  clearAll(tourId?: string): void {
    this.clearState();
    this.resetCompleted(tourId);
  }
}
