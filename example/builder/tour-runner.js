/**
 * Tour Runner - Executa tours criados pelo Tour Builder
 * @version 1.0.0
 *
 * Carrega configuração do localStorage e executa o tour com IntroTour ou intro.js.
 * Suporta tours multi-página e diferentes tipos de ações.
 */
class TourRunner {
    constructor(options = {}) {
        this.storageKey = options.storageKey || 'tour_builder_';
        this.autoStart = options.autoStart !== false;
        this.currentPage = this.getCurrentPageName();
        this.tourConfig = null;
        this.tour = null;
        this.listeners = [];

        this.init();
    }

    // ========================================
    // INICIALIZAÇÃO
    // ========================================

    getCurrentPageName() {
        return window.location.pathname.split('/').pop() || 'index.html';
    }

    init() {
        this.loadTourConfig();

        if (this.autoStart && this.shouldAutoStart()) {
            // Aguardar DOM carregar completamente
            if (document.readyState === 'complete') {
                setTimeout(() => this.resume(), 300);
            } else {
                window.addEventListener('load', () => {
                    setTimeout(() => this.resume(), 300);
                });
            }
        }
    }

    loadTourConfig() {
        try {
            const saved = localStorage.getItem(this.storageKey + 'config');
            if (saved) {
                this.tourConfig = JSON.parse(saved);
            }
        } catch (e) {
            console.error('[TourRunner] Erro ao carregar config:', e);
        }
    }

    shouldAutoStart() {
        const activeKey = this.storageKey + 'active';
        const activePage = localStorage.getItem(this.storageKey + 'page');

        // Verificar se há tour ativo para esta página
        return localStorage.getItem(activeKey) === 'true' &&
               activePage === this.currentPage;
    }

    // ========================================
    // MÉTODOS PÚBLICOS
    // ========================================

    getPageSteps() {
        if (!this.tourConfig?.pages?.[this.currentPage]) {
            return [];
        }
        return this.tourConfig.pages[this.currentPage].steps || [];
    }

    hasSteps() {
        return this.getPageSteps().length > 0;
    }

    start(fromStep = 0) {
        const steps = this.getPageSteps();

        if (steps.length === 0) {
            console.warn('[TourRunner] Nenhum step para esta página:', this.currentPage);
            return false;
        }

        // Marcar como ativo
        localStorage.setItem(this.storageKey + 'active', 'true');
        localStorage.setItem(this.storageKey + 'page', this.currentPage);
        localStorage.setItem(this.storageKey + 'step', fromStep.toString());

        this.executeTour(steps, fromStep);
        return true;
    }

    resume() {
        const savedStep = parseInt(localStorage.getItem(this.storageKey + 'step')) || 0;
        const steps = this.getPageSteps();

        if (steps.length === 0) {
            console.warn('[TourRunner] Nenhum step para resumir');
            this.clearState();
            return false;
        }

        // Garantir que o step está dentro do range
        const startStep = Math.min(savedStep, steps.length - 1);

        console.log('[TourRunner] Resumindo do step:', startStep);
        this.executeTour(steps, startStep);
        return true;
    }

    stop() {
        this.cleanup();

        if (this.tour) {
            try {
                if (this.tour.exit) {
                    this.tour.exit();
                }
            } catch (e) {
                // Ignorar erros ao parar
            }
            this.tour = null;
        }

        this.clearState();
    }

    reset() {
        this.stop();
        localStorage.removeItem(this.storageKey + 'completed');
    }

    hasCompleted() {
        return localStorage.getItem(this.storageKey + 'completed') === 'true';
    }

    // ========================================
    // EXECUÇÃO DO TOUR
    // ========================================

    executeTour(steps, fromStep = 0) {
        // Preparar steps
        const introSteps = this.prepareSteps(steps);

        // Usar IntroTour se disponível
        if (window.IntroTour && window.IntroTour.IntroTour) {
            this.tour = new window.IntroTour.IntroTour({
                showProgress: true,
                showBullets: true,
                exitOnOverlayClick: false,
                exitOnEsc: true,
                disableInteraction: false,
                theme: this.tourConfig?.theme || {}
            });

            this.setupCallbacks(steps);
            this.tour.start(introSteps, fromStep);

        } else if (window.introJs) {
            // Fallback para intro.js puro
            this.tour = window.introJs();
            this.tour.setOptions({
                steps: introSteps,
                showProgress: true,
                showBullets: true,
                exitOnOverlayClick: false,
                exitOnEsc: true
            });

            // Callbacks básicos
            this.tour.onbeforechange((targetElement) => {
                const stepIndex = this.tour._currentStep;
                this.onStepChange(stepIndex, steps);
            });

            this.tour.onexit(() => this.onExit());
            this.tour.oncomplete(() => this.onComplete());

            this.tour.start();

            // Ir para step específico
            if (fromStep > 0) {
                this.tour.goToStep(fromStep + 1); // intro.js usa 1-indexed
            }
        } else {
            console.error('[TourRunner] Nenhuma biblioteca de tour disponível');
        }
    }

    prepareSteps(steps) {
        return steps.map(step => ({
            element: step.element,
            title: step.title || '',
            intro: step.intro || '',
            position: step.position || 'bottom'
        }));
    }

    setupCallbacks(steps) {
        if (!this.tour) return;

        // onStepChange
        this.tour.onStepChange((stepIndex, element) => {
            this.onStepChange(stepIndex, steps);
        });

        // onBeforeChange (para validação)
        this.tour.onBeforeChange((stepIndex) => {
            return this.onBeforeChange(stepIndex, steps);
        });

        // onExit
        this.tour.onExit(() => this.onExit());

        // onComplete
        this.tour.onComplete(() => this.onComplete());
    }

    // ========================================
    // CALLBACKS
    // ========================================

    onStepChange(stepIndex, steps) {
        // Limpar listeners anteriores
        this.cleanup();

        const step = steps[stepIndex];
        if (!step) return;

        // Salvar progresso
        localStorage.setItem(this.storageKey + 'step', stepIndex.toString());

        // Configurar ação do step
        if (step._action) {
            this.setupAction(step, stepIndex);
        }

        console.log('[TourRunner] Step:', stepIndex, step.title || step.element);
    }

    onBeforeChange(stepIndex, steps) {
        const currentStep = this.tour?.getCurrentStep?.() ?? stepIndex - 1;
        const step = steps[currentStep];

        if (!step?._action) return true;

        // Validar ações que requerem conclusão
        if (step._action.type === 'input') {
            const element = document.querySelector(step.element);
            if (element) {
                const value = element.value?.trim() || '';
                const minLength = step._action.minLength || 1;

                if (value.length < minLength) {
                    this.showValidationError(element, `Digite pelo menos ${minLength} caracteres`);
                    return false;
                }
            }
        }

        return true;
    }

    onExit() {
        console.log('[TourRunner] Tour encerrado');
        this.cleanup();
        this.clearState();
    }

    onComplete() {
        console.log('[TourRunner] Tour completo!');
        this.cleanup();
        localStorage.setItem(this.storageKey + 'completed', 'true');
        localStorage.removeItem(this.storageKey + 'active');
        localStorage.removeItem(this.storageKey + 'step');
        localStorage.removeItem(this.storageKey + 'page');
    }

    // ========================================
    // AÇÕES
    // ========================================

    setupAction(step, stepIndex) {
        const action = step._action;
        if (!action) return;

        switch (action.type) {
            case 'input':
                this.setupInputAction(step.element, action);
                break;

            case 'click':
                this.setupClickAction(action.selector || step.element, step);
                break;

            case 'navigate':
                this.setupNavigateAction(action.url, step);
                break;
        }
    }

    setupInputAction(selector, action) {
        const input = document.querySelector(selector);
        if (!input) {
            console.warn('[TourRunner] Elemento não encontrado:', selector);
            return;
        }

        const self = this;
        const minLength = action.minLength || 1;

        // Handler para validação em tempo real
        const inputHandler = function() {
            const value = input.value.trim();
            const isValid = value.length >= minLength;

            // Feedback visual
            if (isValid) {
                input.style.borderColor = '#22c55e';
                input.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.15)';
            } else if (value.length > 0) {
                input.style.borderColor = '#f59e0b';
                input.style.boxShadow = '0 0 0 3px rgba(245, 158, 11, 0.15)';
            } else {
                input.style.borderColor = '';
                input.style.boxShadow = '';
            }

            // Auto-avançar se não precisar de confirmação
            if (isValid && !action.requireConfirm) {
                setTimeout(() => self.tour?.next(), 500);
            }
        };

        // Handler para Enter (confirmação)
        const keyHandler = function(e) {
            if ((e.key === 'Enter' || (e.ctrlKey && e.key === 'Enter')) &&
                input.value.trim().length >= minLength) {
                e.preventDefault();
                setTimeout(() => self.tour?.next(), 100);
            }
        };

        input.addEventListener('input', inputHandler);
        this.listeners.push({ el: input, event: 'input', handler: inputHandler });

        if (action.requireConfirm) {
            input.addEventListener('keydown', keyHandler);
            this.listeners.push({ el: input, event: 'keydown', handler: keyHandler });
        }

        // Focar no input
        setTimeout(() => input.focus(), 200);
    }

    setupClickAction(selector, step) {
        const elements = document.querySelectorAll(selector);
        if (elements.length === 0) {
            console.warn('[TourRunner] Elemento não encontrado:', selector);
            return;
        }

        const self = this;

        elements.forEach(el => {
            const handler = function(e) {
                // Feedback visual
                el.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    el.style.transform = '';
                }, 100);

                // Avançar após clique
                setTimeout(() => self.tour?.next(), 300);
            };

            el.addEventListener('click', handler);
            self.listeners.push({ el, event: 'click', handler });
        });
    }

    setupNavigateAction(url, step) {
        // A navegação será feita pelo usuário clicando no elemento
        // Salvamos o estado antes para continuar na próxima página

        const element = document.querySelector(step.element);
        if (!element) return;

        const self = this;

        const handler = function(e) {
            // Salvar estado para próxima página
            const pageConfig = self.tourConfig.pages[self.currentPage];
            const steps = pageConfig?.steps || [];
            const currentIndex = steps.indexOf(step);

            // Calcular próximo step global
            let nextGlobalStep = pageConfig?.startGlobalStep || 0;
            nextGlobalStep += currentIndex + 1;

            // Salvar para a próxima página
            localStorage.setItem(self.storageKey + 'step', '0'); // Começar do início na próxima página
            localStorage.setItem(self.storageKey + 'page', url);

            // Navegar (se não for um link natural)
            if (!element.href) {
                e.preventDefault();
                window.location.href = url;
            }
        };

        element.addEventListener('click', handler);
        this.listeners.push({ el: element, event: 'click', handler });
    }

    // ========================================
    // UTILITÁRIOS
    // ========================================

    cleanup() {
        this.listeners.forEach(({ el, event, handler }) => {
            try {
                el.removeEventListener(event, handler);
                // Limpar estilos de validação
                if (event === 'input') {
                    el.style.borderColor = '';
                    el.style.boxShadow = '';
                }
            } catch (e) {
                // Ignorar erros de elementos removidos
            }
        });
        this.listeners = [];
    }

    clearState() {
        localStorage.removeItem(this.storageKey + 'active');
        localStorage.removeItem(this.storageKey + 'step');
        localStorage.removeItem(this.storageKey + 'page');
    }

    showValidationError(element, message) {
        // Feedback visual de erro
        element.style.borderColor = '#ef4444';
        element.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.15)';

        // Shake animation
        element.style.animation = 'none';
        element.offsetHeight; // Trigger reflow
        element.style.animation = 'shake 0.5s ease';

        // Remover após 2s
        setTimeout(() => {
            element.style.borderColor = '';
            element.style.boxShadow = '';
            element.style.animation = '';
        }, 2000);

        console.warn('[TourRunner] Validação falhou:', message);
    }
}

// Injetar CSS de shake animation se não existir
if (!document.querySelector('#tour-runner-styles')) {
    const style = document.createElement('style');
    style.id = 'tour-runner-styles';
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
            20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
    `;
    document.head.appendChild(style);
}

// Expor globalmente
window.TourRunner = TourRunner;
