import introJs from 'intro.js';
import { TourStep, ModalStepConfig } from '../types/tour-step';
import { TourConfig, DEFAULT_CONFIG, TourTheme, CongratulationsConfig } from '../types/tour-config';
import { TourStorage } from './storage';
import { createElement } from '../utils/dom';

/**
 * IntroTour - Advanced guided tour library built on Intro.js
 * Works with any JavaScript framework or vanilla JS
 */
export class IntroTour {
  private intro: ReturnType<typeof introJs>;
  private storage: TourStorage;
  private config: Required<Omit<TourConfig, 'theme' | 'congratulations'>> & {
    theme: TourTheme;
    congratulations: Required<CongratulationsConfig>;
  };

  private _isRunning = false;
  private currentSteps: TourStep[] = [];
  private isInModalStep = false;
  private stepBeforeModal = -1;
  private stepsBeforeModal: TourStep[] = [];

  // User callbacks
  private userOnComplete?: () => void;
  private userOnExit?: () => void;
  private userOnStepChange?: (step: number, element?: HTMLElement) => void;

  constructor(config: TourConfig = {}) {
    this.config = this.mergeConfig(config);
    this.storage = new TourStorage(this.config.storagePrefix, this.config.useLocalStorage);
    this.intro = introJs();
    this.configureIntro();
    this.applyTheme();
    this.setupAutoRestore();
  }

  /**
   * Merge user config with defaults
   */
  private mergeConfig(config: TourConfig): typeof this.config {
    return {
      ...DEFAULT_CONFIG,
      ...config,
      theme: { ...DEFAULT_CONFIG.theme, ...config.theme },
      congratulations: { ...DEFAULT_CONFIG.congratulations, ...config.congratulations }
    };
  }

  /**
   * Configure Intro.js options
   */
  private configureIntro(): void {
    this.intro.setOptions({
      nextLabel: this.config.nextLabel,
      prevLabel: this.config.prevLabel,
      doneLabel: this.config.doneLabel,
      skipLabel: this.config.skipLabel,
      hidePrev: this.config.hidePrev,
      showProgress: this.config.showProgress,
      showBullets: this.config.showBullets,
      exitOnOverlayClick: this.config.exitOnOverlayClick,
      exitOnEsc: this.config.exitOnEsc,
      disableInteraction: this.config.disableInteraction,
      scrollToElement: this.config.scrollToElement,
      scrollPadding: this.config.scrollPadding,
      overlayOpacity: this.config.overlayOpacity,
      helperElementPadding: this.config.helperElementPadding
    });

    // Save step on change
    this.intro.onafterchange(() => {
      if (this._isRunning) {
        this.storage.saveCurrentStep(this.getCurrentStep());
        if (this.userOnStepChange) {
          const element = document.querySelector('.introjs-showElement') as HTMLElement | undefined;
          this.userOnStepChange(this.getCurrentStep(), element || undefined);
        }
      }
    });

    // Handle completion
    this.intro.oncomplete(() => {
      if (this.isInModalStep) return;

      this._isRunning = false;
      this.storage.clearState();
      this.storage.markCompleted();

      if (this.config.congratulations.enabled) {
        this.showCongratulations();
      }

      if (this.userOnComplete) {
        this.userOnComplete();
      }
    });

    // Handle exit
    this.intro.onexit(() => {
      if (this.isInModalStep) return;

      this._isRunning = false;
      this.storage.clearState();

      if (this.userOnExit) {
        this.userOnExit();
      }
    });
  }

  /**
   * Apply theme CSS variables
   */
  private applyTheme(): void {
    const theme = this.config.theme;
    const root = document.documentElement;

    if (theme.primaryColor) {
      root.style.setProperty('--intro-tour-primary', theme.primaryColor);
    }
    if (theme.primaryHover) {
      root.style.setProperty('--intro-tour-primary-hover', theme.primaryHover);
    }
    if (theme.textColor) {
      root.style.setProperty('--intro-tour-text', theme.textColor);
    }
    if (theme.textMuted) {
      root.style.setProperty('--intro-tour-text-muted', theme.textMuted);
    }
    if (theme.backgroundColor) {
      root.style.setProperty('--intro-tour-bg', theme.backgroundColor);
    }
    if (theme.borderRadius) {
      root.style.setProperty('--intro-tour-radius', theme.borderRadius);
    }
    if (theme.maxWidth) {
      root.style.setProperty('--intro-tour-max-width', theme.maxWidth);
    }
    if (theme.overlayColor) {
      root.style.setProperty('--intro-tour-overlay', theme.overlayColor);
    }
  }

  /**
   * Setup auto-restore on page load
   */
  private setupAutoRestore(): void {
    if (this.storage.isActive()) {
      setTimeout(() => this.resume(), 500);
    }
  }

  // ========================================
  // PUBLIC API - Core Methods
  // ========================================

  /**
   * Start the tour with given steps
   * @param steps Array of tour steps
   * @param startFrom Step index to start from (0-indexed)
   */
  start(steps: TourStep[], startFrom: number = 0): void {
    this.currentSteps = steps;
    this._isRunning = true;
    this.storage.setActive(true);

    // Convert steps to intro.js format
    const introSteps = steps.map(step => ({
      element: step.element,
      title: step.title,
      intro: step.intro,
      position: step.position === 'auto' ? undefined : step.position,
      tooltipClass: step.requireAction ? 'introjs-require-action' : step.tooltipClass,
      highlightClass: step.highlightClass
    }));

    this.intro.setOptions({ steps: introSteps as any });

    if (startFrom > 0 && startFrom < steps.length) {
      this.intro.start();
      setTimeout(() => this.intro.goToStep(startFrom + 1), 100);
    } else {
      this.intro.start();
    }
  }

  /**
   * Resume tour from saved step
   */
  resume(): void {
    const savedStep = this.storage.getSavedStep();
    if (savedStep > 0 && this.currentSteps.length > 0) {
      this.start(this.currentSteps, savedStep);
    }
  }

  /**
   * Go to next step
   */
  next(): void {
    this.intro.nextStep();
  }

  /**
   * Go to previous step
   */
  previous(): void {
    this.intro.previousStep();
  }

  /**
   * Go to specific step (0-indexed)
   */
  goTo(step: number): void {
    this.intro.goToStep(step + 1); // intro.js is 1-indexed
  }

  /**
   * Exit the tour
   */
  exit(): void {
    this._isRunning = false;
    this.storage.clearState();
    this.intro.exit(true);
  }

  /**
   * Get current step index (0-indexed)
   */
  getCurrentStep(): number {
    return (this.intro.currentStep() || 1) - 1;
  }

  /**
   * Check if tour is currently running
   */
  isRunning(): boolean {
    return this._isRunning;
  }

  // ========================================
  // PUBLIC API - Persistence
  // ========================================

  /**
   * Check if tour has been completed
   * @param tourId Optional tour identifier
   */
  hasCompleted(tourId?: string): boolean {
    return this.storage.hasCompleted(tourId);
  }

  /**
   * Mark tour as completed
   * @param tourId Optional tour identifier
   */
  markCompleted(tourId?: string): void {
    this.storage.markCompleted(tourId);
  }

  /**
   * Reset tour (clear completion and state)
   * @param tourId Optional tour identifier
   */
  reset(tourId?: string): void {
    this.storage.clearAll(tourId);
  }

  // ========================================
  // PUBLIC API - Callbacks
  // ========================================

  /**
   * Register callback for tour completion
   */
  onComplete(callback: () => void): void {
    this.userOnComplete = callback;
  }

  /**
   * Register callback for tour exit (skip/close)
   */
  onExit(callback: () => void): void {
    this.userOnExit = callback;
  }

  /**
   * Register callback for step changes
   */
  onStepChange(callback: (step: number, element?: HTMLElement) => void): void {
    this.userOnStepChange = callback;
  }

  /**
   * Register callback before step change
   * Return false to prevent the change
   */
  onBeforeChange(callback: (targetElement: HTMLElement) => boolean | Promise<boolean>): void {
    this.intro.onbeforechange(callback);
  }

  // ========================================
  // PUBLIC API - Modal Steps
  // ========================================

  /**
   * Highlight a modal during the tour
   * Call completeModalStep() when the modal action is done
   */
  showModalStep(config: ModalStepConfig): void {
    if (!this._isRunning) return;

    // Save current state
    this.stepBeforeModal = this.getCurrentStep();
    this.stepsBeforeModal = [...this.currentSteps];
    this.isInModalStep = true;

    // Exit current tour temporarily
    this.intro.exit(false);
    this._isRunning = true;

    setTimeout(() => {
      const modalSelector = config.selector || '.modal';
      const modalElement = document.querySelector(modalSelector) as HTMLElement;

      if (!modalElement) {
        console.warn('IntroTour: Modal not found');
        this.restoreAndContinue();
        return;
      }

      // Add highlight class
      modalElement.classList.add('intro-tour-highlighted-modal');

      // Create mini-tour for modal
      this.intro.setOptions({
        steps: [{
          element: modalElement,
          title: config.title,
          intro: config.description,
          position: 'right',
          tooltipClass: 'introjs-require-action introjs-modal-step'
        }] as any
      });

      this.intro.start();
    }, 200);
  }

  /**
   * Check if there's a modal step pending
   */
  hasModalStepPending(): boolean {
    return this.isInModalStep && this.stepsBeforeModal.length > 0;
  }

  /**
   * Complete the modal step and continue tour
   * Call this after the modal action is done (e.g., after save)
   */
  completeModalStep(): void {
    if (!this.hasModalStepPending()) return;

    // Remove highlight
    const modal = document.querySelector('.intro-tour-highlighted-modal');
    if (modal) {
      modal.classList.remove('intro-tour-highlighted-modal');
    }

    // Exit modal tour
    this.intro.exit(false);

    // Restore and continue
    this.restoreAndContinue();
  }

  /**
   * Notify that an action was completed (auto-advance)
   */
  actionCompleted(): void {
    if (this._isRunning) {
      setTimeout(() => this.next(), 300);
    }
  }

  // ========================================
  // PRIVATE - Helpers
  // ========================================

  /**
   * Restore tour after modal step
   */
  private restoreAndContinue(): void {
    if (this.stepsBeforeModal.length > 0 && this.stepBeforeModal >= 0) {
      const nextStep = this.stepBeforeModal + 1;

      if (nextStep < this.stepsBeforeModal.length) {
        setTimeout(() => {
          this.start(this.stepsBeforeModal, nextStep);
        }, 300);
      } else {
        // Was last step, show congratulations
        this._isRunning = false;
        this.storage.clearState();
        this.storage.markCompleted();

        if (this.config.congratulations.enabled) {
          this.showCongratulations();
        }

        if (this.userOnComplete) {
          this.userOnComplete();
        }
      }

      this.stepBeforeModal = -1;
      this.stepsBeforeModal = [];
      this.isInModalStep = false;
    }
  }

  /**
   * Show congratulations message
   */
  private showCongratulations(): void {
    const { title, message, buttonText } = this.config.congratulations;

    // Create backdrop
    const backdrop = createElement('div', 'intro-tour-complete-backdrop');

    // Create toast
    const toast = createElement('div', 'intro-tour-complete-toast', `
      <div class="intro-tour-complete-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </div>
      <h2>${title}</h2>
      <p>${message}</p>
      <button class="intro-tour-btn-close">${buttonText}</button>
    `);

    // Close handler
    const closeToast = (): void => {
      backdrop.style.animation = 'introTourFadeIn 0.3s ease reverse';
      toast.style.animation = 'introTourCompleteIn 0.3s ease reverse';
      setTimeout(() => {
        backdrop.remove();
        toast.remove();
      }, 300);
    };

    toast.querySelector('.intro-tour-btn-close')?.addEventListener('click', closeToast);
    backdrop.addEventListener('click', closeToast);
  }

  // ========================================
  // PUBLIC API - Configuration
  // ========================================

  /**
   * Update configuration at runtime
   */
  setConfig(config: Partial<TourConfig>): void {
    this.config = this.mergeConfig({ ...this.config, ...config });
    this.configureIntro();
  }

  /**
   * Update theme at runtime
   */
  setTheme(theme: TourTheme): void {
    this.config.theme = { ...this.config.theme, ...theme };
    this.applyTheme();
  }

  /**
   * Update congratulations config at runtime
   */
  setCongratulations(config: Partial<CongratulationsConfig>): void {
    this.config.congratulations = { ...this.config.congratulations, ...config };
  }
}
