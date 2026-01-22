(function (global, factory) {
    typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports, require('intro.js')) :
    typeof define === 'function' && define.amd ? define(['exports', 'intro.js'], factory) :
    (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.IntroTour = {}, global.introJs));
})(this, (function (exports, introJs) { 'use strict';

    /**
     * Default configuration values
     */
    const DEFAULT_CONFIG = {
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

    /**
     * Storage manager for tour persistence
     */
    class TourStorage {
        constructor(prefix = 'intro_tour_', enabled = true) {
            this.COMPLETED_KEY = 'completed';
            this.CURRENT_STEP_KEY = 'current_step';
            this.ACTIVE_KEY = 'active';
            this.prefix = prefix;
            this.enabled = enabled;
        }
        getKey(key) {
            return `${this.prefix}${key}`;
        }
        get(key) {
            if (!this.enabled)
                return null;
            try {
                return localStorage.getItem(this.getKey(key));
            }
            catch {
                return null;
            }
        }
        set(key, value) {
            if (!this.enabled)
                return;
            try {
                localStorage.setItem(this.getKey(key), value);
            }
            catch {
                // localStorage not available
            }
        }
        remove(key) {
            if (!this.enabled)
                return;
            try {
                localStorage.removeItem(this.getKey(key));
            }
            catch {
                // localStorage not available
            }
        }
        /**
         * Check if tour has been completed
         * @param tourId Optional tour identifier for multiple tours
         */
        hasCompleted(tourId) {
            const key = tourId ? `${this.COMPLETED_KEY}_${tourId}` : this.COMPLETED_KEY;
            return this.get(key) === 'true';
        }
        /**
         * Mark tour as completed
         * @param tourId Optional tour identifier for multiple tours
         */
        markCompleted(tourId) {
            const key = tourId ? `${this.COMPLETED_KEY}_${tourId}` : this.COMPLETED_KEY;
            this.set(key, 'true');
        }
        /**
         * Reset tour completion status
         * @param tourId Optional tour identifier for multiple tours
         */
        resetCompleted(tourId) {
            const key = tourId ? `${this.COMPLETED_KEY}_${tourId}` : this.COMPLETED_KEY;
            this.remove(key);
        }
        /**
         * Save current step index
         */
        saveCurrentStep(step) {
            this.set(this.CURRENT_STEP_KEY, step.toString());
        }
        /**
         * Get saved step index
         */
        getSavedStep() {
            const saved = this.get(this.CURRENT_STEP_KEY);
            return saved ? parseInt(saved, 10) : 0;
        }
        /**
         * Clear current step
         */
        clearCurrentStep() {
            this.remove(this.CURRENT_STEP_KEY);
        }
        /**
         * Check if tour is active (for auto-restore)
         */
        isActive() {
            return this.get(this.ACTIVE_KEY) === 'true';
        }
        /**
         * Set tour as active
         */
        setActive(active) {
            if (active) {
                this.set(this.ACTIVE_KEY, 'true');
            }
            else {
                this.remove(this.ACTIVE_KEY);
            }
        }
        /**
         * Clear all tour state (except completion)
         */
        clearState() {
            this.clearCurrentStep();
            this.setActive(false);
        }
        /**
         * Clear everything including completion status
         */
        clearAll(tourId) {
            this.clearState();
            this.resetCompleted(tourId);
        }
    }

    /**
     * Wait for an element to appear in the DOM
     * @param selector CSS selector for the element
     * @param timeout Maximum time to wait in milliseconds
     * @returns Promise that resolves to true if found, false if timeout
     */
    function waitForElement(selector, timeout = 3000) {
        if (!selector) {
            return Promise.resolve(true);
        }
        return new Promise((resolve) => {
            const startTime = Date.now();
            const checkElement = () => {
                const element = document.querySelector(selector);
                if (element) {
                    resolve(true);
                    return;
                }
                if (Date.now() - startTime >= timeout) {
                    console.warn(`IntroTour: Element "${selector}" not found after ${timeout}ms`);
                    resolve(false);
                    return;
                }
                requestAnimationFrame(checkElement);
            };
            // Small delay before starting to check
            setTimeout(checkElement, 100);
        });
    }
    /**
     * Create and append an element to the DOM
     * @param tag HTML tag name
     * @param className CSS class name
     * @param innerHTML Inner HTML content
     * @param parent Parent element (defaults to document.body)
     * @returns The created element
     */
    function createElement(tag, className, innerHTML, parent = document.body) {
        const element = document.createElement(tag);
        if (className) {
            element.className = className;
        }
        if (innerHTML) {
            element.innerHTML = innerHTML;
        }
        parent.appendChild(element);
        return element;
    }

    /**
     * IntroTour - Advanced guided tour library built on Intro.js
     * Works with any JavaScript framework or vanilla JS
     */
    class IntroTour {
        constructor(config = {}) {
            this._isRunning = false;
            this.currentSteps = [];
            this.isInModalStep = false;
            this.stepBeforeModal = -1;
            this.stepsBeforeModal = [];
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
        mergeConfig(config) {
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
        configureIntro() {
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
                        const element = document.querySelector('.introjs-showElement');
                        this.userOnStepChange(this.getCurrentStep(), element || undefined);
                    }
                }
            });
            // Handle completion
            this.intro.oncomplete(() => {
                if (this.isInModalStep)
                    return;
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
                if (this.isInModalStep)
                    return;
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
        applyTheme() {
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
        setupAutoRestore() {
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
        start(steps, startFrom = 0) {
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
            this.intro.setOptions({ steps: introSteps });
            if (startFrom > 0 && startFrom < steps.length) {
                this.intro.start();
                setTimeout(() => this.intro.goToStep(startFrom + 1), 100);
            }
            else {
                this.intro.start();
            }
        }
        /**
         * Resume tour from saved step
         */
        resume() {
            const savedStep = this.storage.getSavedStep();
            if (savedStep > 0 && this.currentSteps.length > 0) {
                this.start(this.currentSteps, savedStep);
            }
        }
        /**
         * Go to next step
         */
        next() {
            this.intro.nextStep();
        }
        /**
         * Go to previous step
         */
        previous() {
            this.intro.previousStep();
        }
        /**
         * Go to specific step (0-indexed)
         */
        goTo(step) {
            this.intro.goToStep(step + 1); // intro.js is 1-indexed
        }
        /**
         * Exit the tour
         */
        exit() {
            this._isRunning = false;
            this.storage.clearState();
            this.intro.exit(true);
        }
        /**
         * Get current step index (0-indexed)
         */
        getCurrentStep() {
            return (this.intro.currentStep() || 1) - 1;
        }
        /**
         * Check if tour is currently running
         */
        isRunning() {
            return this._isRunning;
        }
        // ========================================
        // PUBLIC API - Persistence
        // ========================================
        /**
         * Check if tour has been completed
         * @param tourId Optional tour identifier
         */
        hasCompleted(tourId) {
            return this.storage.hasCompleted(tourId);
        }
        /**
         * Mark tour as completed
         * @param tourId Optional tour identifier
         */
        markCompleted(tourId) {
            this.storage.markCompleted(tourId);
        }
        /**
         * Reset tour (clear completion and state)
         * @param tourId Optional tour identifier
         */
        reset(tourId) {
            this.storage.clearAll(tourId);
        }
        // ========================================
        // PUBLIC API - Callbacks
        // ========================================
        /**
         * Register callback for tour completion
         */
        onComplete(callback) {
            this.userOnComplete = callback;
        }
        /**
         * Register callback for tour exit (skip/close)
         */
        onExit(callback) {
            this.userOnExit = callback;
        }
        /**
         * Register callback for step changes
         */
        onStepChange(callback) {
            this.userOnStepChange = callback;
        }
        /**
         * Register callback before step change
         * Return false to prevent the change
         */
        onBeforeChange(callback) {
            this.intro.onbeforechange(callback);
        }
        // ========================================
        // PUBLIC API - Modal Steps
        // ========================================
        /**
         * Highlight a modal during the tour
         * Call completeModalStep() when the modal action is done
         */
        showModalStep(config) {
            if (!this._isRunning)
                return;
            // Save current state
            this.stepBeforeModal = this.getCurrentStep();
            this.stepsBeforeModal = [...this.currentSteps];
            this.isInModalStep = true;
            // Exit current tour temporarily
            this.intro.exit(false);
            this._isRunning = true;
            setTimeout(() => {
                const modalSelector = config.selector || '.modal';
                const modalElement = document.querySelector(modalSelector);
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
                        }]
                });
                this.intro.start();
            }, 200);
        }
        /**
         * Check if there's a modal step pending
         */
        hasModalStepPending() {
            return this.isInModalStep && this.stepsBeforeModal.length > 0;
        }
        /**
         * Complete the modal step and continue tour
         * Call this after the modal action is done (e.g., after save)
         */
        completeModalStep() {
            if (!this.hasModalStepPending())
                return;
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
        actionCompleted() {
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
        restoreAndContinue() {
            if (this.stepsBeforeModal.length > 0 && this.stepBeforeModal >= 0) {
                const nextStep = this.stepBeforeModal + 1;
                if (nextStep < this.stepsBeforeModal.length) {
                    setTimeout(() => {
                        this.start(this.stepsBeforeModal, nextStep);
                    }, 300);
                }
                else {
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
        showCongratulations() {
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
            const closeToast = () => {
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
        setConfig(config) {
            this.config = this.mergeConfig({ ...this.config, ...config });
            this.configureIntro();
        }
        /**
         * Update theme at runtime
         */
        setTheme(theme) {
            this.config.theme = { ...this.config.theme, ...theme };
            this.applyTheme();
        }
        /**
         * Update congratulations config at runtime
         */
        setCongratulations(config) {
            this.config.congratulations = { ...this.config.congratulations, ...config };
        }
    }

    exports.IntroTour = IntroTour;
    exports.TourStorage = TourStorage;
    exports.createElement = createElement;
    exports.waitForElement = waitForElement;

}));
//# sourceMappingURL=intro-tour.umd.js.map
