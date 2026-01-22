/**
 * Tour Multi-Página - Criar Categoria
 * Fluxo: Dashboard → Categorias → Preencher formulário → Salvar
 */

const { IntroTour } = window.IntroTour;

// Página atual
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
console.log('[TOUR] Página:', currentPage);

// Chaves do localStorage
const TOUR_ACTIVE = 'demo_tour_active';
const TOUR_STEP = 'demo_tour_step';
const TOUR_PAGE = 'demo_tour_page';

// ============================================
// CONFIGURAÇÃO DOS STEPS POR PÁGINA
// ============================================

const tourConfig = {
    'index.html': {
        startGlobalStep: 0,
        steps: [
            {
                element: '#page-header',
                title: '👋 Bem-vindo ao Sistema!',
                intro: 'Vamos criar sua primeira categoria.<br><br>Siga os passos e clique nos elementos destacados.',
                position: 'bottom'
            },
            {
                element: '#action-nova-categoria',
                title: '📂 Nova Categoria',
                intro: '👆 <strong>Clique aqui</strong> para ir à página de categorias.',
                position: 'bottom',
                tooltipClass: 'introjs-tooltip-action'
            }
        ]
    },
    'categorias.html': {
        startGlobalStep: 2,
        steps: [
            {
                element: '#categoria-nome',
                title: '✏️ Nome da Categoria',
                intro: '<strong>Digite o nome</strong> da categoria.<br><br><small>Mínimo 10 caracteres. Clique em "Próximo" ou pressione Enter para continuar.</small>',
                position: 'right',
                tooltipClass: 'introjs-tooltip-action',
                _action: { type: 'input', minLength: 10, requireConfirm: true }
            },
            {
                element: '#campo-cor',
                title: '🎨 Cor de Identificação',
                intro: '<strong>Clique em uma cor</strong> para identificar a categoria.',
                position: 'left',
                tooltipClass: 'introjs-tooltip-action',
                _action: { type: 'click', selector: '.color-option' }
            },
            {
                element: '#categoria-descricao',
                title: '📝 Descrição',
                intro: '<strong>Digite uma descrição</strong> para a categoria.<br><br><small>Mínimo 10 caracteres. Clique em "Próximo" ou Ctrl+Enter para continuar.</small>',
                position: 'right',
                tooltipClass: 'introjs-tooltip-action',
                _action: { type: 'input', minLength: 10, requireConfirm: true }
            },
            {
                element: '#campo-status',
                title: '✅ Status',
                intro: '<strong>Clique no checkbox</strong> para definir se a categoria está ativa.',
                position: 'left',
                tooltipClass: 'introjs-tooltip-action',
                _action: { type: 'click', selector: '#categoria-ativa' }
            },
            {
                element: '#categoria-form .btn-primary',
                title: '💾 Salvar Categoria',
                intro: '<strong>Clique em "Criar Categoria"</strong> para salvar.',
                position: 'top',
                tooltipClass: 'introjs-tooltip-action',
                _action: { type: 'submit' }
            },
            {
                element: '#lista-categorias',
                title: '🎉 Pronto!',
                intro: '<strong>Categoria criada com sucesso!</strong><br><br>Veja sua nova categoria na lista abaixo.',
                position: 'top'
            }
        ]
    }
};

// ============================================
// GERENCIADOR DO TOUR
// ============================================

class TourManager {
    constructor() {
        this.tour = null;
        this.listeners = [];
        this.pageConfig = tourConfig[currentPage];
        this.currentStepIndex = 0;
        this.currentInputValidation = null;
    }

    // Criar instância do tour
    createTour() {
        return new IntroTour({
            nextLabel: 'Próximo →',
            prevLabel: '← Voltar',
            doneLabel: '✓ Finalizar',
            skipLabel: '✕',
            showProgress: true,
            showBullets: true,
            exitOnOverlayClick: false,
            exitOnEsc: true,
            disableInteraction: false,
            scrollToElement: true,
            scrollPadding: 100,
            theme: {
                primaryColor: '#c9a86c',
                textColor: '#1a1a2e',
                borderRadius: '12px',
                overlayColor: 'rgba(0, 0, 0, 0.7)'
            },
            congratulations: { enabled: false }
        });
    }

    // Salvar estado
    saveState(globalStep, page) {
        console.log('[TOUR] Salvando estado:', globalStep, page);
        localStorage.setItem(TOUR_ACTIVE, 'true');
        localStorage.setItem(TOUR_STEP, globalStep.toString());
        localStorage.setItem(TOUR_PAGE, page);
    }

    // Carregar estado
    loadState() {
        return {
            active: localStorage.getItem(TOUR_ACTIVE) === 'true',
            step: parseInt(localStorage.getItem(TOUR_STEP) || '0'),
            page: localStorage.getItem(TOUR_PAGE) || 'index.html'
        };
    }

    // Limpar estado
    clearState() {
        localStorage.removeItem(TOUR_ACTIVE);
        localStorage.removeItem(TOUR_STEP);
        localStorage.removeItem(TOUR_PAGE);
    }

    // Iniciar tour do zero
    start() {
        console.log('[TOUR] Iniciando tour');
        this.clearState();

        // Se não está no dashboard, redirecionar
        if (currentPage !== 'index.html') {
            this.saveState(0, 'index.html');
            window.location.href = 'index.html';
            return;
        }

        this.run(0);
    }

    // Executar tour a partir de um step global
    run(fromGlobalStep) {
        if (!this.pageConfig) {
            console.error('[TOUR] Página não configurada:', currentPage);
            return;
        }

        // Calcular step local
        let localStep = fromGlobalStep - this.pageConfig.startGlobalStep;
        if (localStep < 0) localStep = 0;
        if (localStep >= this.pageConfig.steps.length) localStep = 0;

        console.log('[TOUR] Executando do step local:', localStep);
        this.currentStepIndex = localStep;

        this.tour = this.createTour();

        // Salvar estado inicial
        const globalStep = this.pageConfig.startGlobalStep + localStep;
        this.saveState(globalStep, currentPage);

        // Configurar callbacks
        this.setupCallbacks(localStep);

        // Iniciar tour
        this.tour.start(this.pageConfig.steps.slice(localStep), 0);
        this.updateStatus('Tour iniciado');

        // PARA INDEX.HTML: Configurar navegação especial
        if (currentPage === 'index.html') {
            this.setupIndexPageNavigation();
        }
    }

    // Configurar navegação especial para index.html
    setupIndexPageNavigation() {
        const card = document.querySelector('#action-nova-categoria');
        if (!card) {
            console.error('[TOUR] Card Nova Categoria não encontrado');
            return;
        }

        console.log('[TOUR] Configurando navegação para categorias.html');

        const self = this;
        const handler = function(e) {
            console.log('[TOUR] ✓ Clique no card Nova Categoria!');
            e.preventDefault();
            e.stopPropagation();

            // Salvar estado para continuar em categorias.html
            self.saveState(2, 'categorias.html');
            console.log('[TOUR] Estado salvo: step 2, categorias.html');

            // Navegar
            window.location.href = 'categorias.html';
        };

        // Adicionar listener no card e em todos os filhos
        card.addEventListener('click', handler, true);
        this.listeners.push({ el: card, event: 'click', handler, capture: true });

        card.querySelectorAll('*').forEach(child => {
            child.addEventListener('click', handler, true);
            this.listeners.push({ el: child, event: 'click', handler, capture: true });
        });

        console.log('[TOUR] ✓ Listeners de navegação configurados');
    }

    // Configurar callbacks
    setupCallbacks(startLocalStep) {
        // Rastrear step atual usando onStepChange com elemento
        this.tour.onStepChange((stepIndex, element) => {
            // Descobrir qual step estamos baseado no elemento (mais confiável que stepIndex)
            const steps = this.pageConfig.steps.slice(startLocalStep);
            let foundStep = -1;

            for (let i = 0; i < steps.length; i++) {
                const stepEl = document.querySelector(steps[i].element);
                if (stepEl === element || stepEl?.contains(element) || element?.contains(stepEl)) {
                    foundStep = i;
                    break;
                }
            }

            // Se encontrou pelo elemento, usar; senão usar stepIndex
            const localIdx = foundStep >= 0 ? foundStep : stepIndex;
            this.currentStepIndex = startLocalStep + localIdx;
            const globalStep = this.pageConfig.startGlobalStep + this.currentStepIndex;

            console.log('[TOUR] StepChange - Index:', stepIndex, 'Elemento:', element?.id || element?.className, 'Step calculado:', this.currentStepIndex, 'Global:', globalStep);

            this.saveState(globalStep, currentPage);
            this.updateStatus(`Passo ${globalStep + 1} de 8`);

            // Configurar ação do step atual (apenas para categorias.html)
            if (currentPage === 'categorias.html') {
                this.cleanup();
                const stepConfig = this.pageConfig.steps[this.currentStepIndex];
                if (stepConfig?._action) {
                    this.setupAction(stepConfig);
                }
            }
        });

        // Bloquear botão "Próximo/Finalizar" quando estamos no step de navegação (index.html)
        if (currentPage === 'index.html') {
            this.tour.onBeforeChange(() => {
                // Se estamos no step 1 (card de navegação), bloquear avanço via botão
                // O usuário deve clicar no card para navegar
                if (this.currentStepIndex === 1) {
                    console.log('[TOUR] Bloqueando avanço - clique no card para navegar');
                    return false;
                }
                return true;
            });
        }

        // Validar inputs antes de permitir avanço (categorias.html)
        if (currentPage === 'categorias.html') {
            this.tour.onBeforeChange(() => {
                // Se temos uma validação de input pendente
                if (this.currentInputValidation) {
                    const { isValid, minLength, selector } = this.currentInputValidation;
                    if (!isValid()) {
                        const input = document.querySelector(selector);
                        const currentLength = input ? input.value.trim().length : 0;
                        console.log('[TOUR] Bloqueando - input inválido:', currentLength, '/', minLength);

                        // Mostrar erro
                        if (input) {
                            input.style.borderColor = '#ef4444';
                            input.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.3)';
                            this.showInputError(input, `Mínimo ${minLength} caracteres (você digitou ${currentLength})`);
                            input.focus();
                        }
                        return false;
                    }
                    // Limpar validação após sucesso
                    this.currentInputValidation = null;
                }
                return true;
            });
        }

        // Quando sai
        this.tour.onExit(() => {
            console.log('[TOUR] Tour encerrado');
            this.cleanup();
            this.clearState();
            this.updateStatus('Tour encerrado', '#f59e0b');
        });

        // Quando completa
        this.tour.onComplete(() => {
            const globalStep = this.pageConfig.startGlobalStep + this.currentStepIndex;

            console.log('[TOUR] onComplete - Step global:', globalStep);

            // Só mostrar modal de sucesso se estiver no último step (7)
            if (globalStep >= 7) {
                console.log('[TOUR] Tour realmente completo!');
                this.cleanup();
                this.clearState();
                this.showSuccessModal();
            } else {
                console.log('[TOUR] Tour interrompido no step', globalStep);
                this.cleanup();
                this.clearState();
                this.updateStatus('Tour encerrado', '#f59e0b');
            }
        });
    }

    // Configurar ação do step
    setupAction(stepConfig) {
        const action = stepConfig._action;
        console.log('[TOUR] Configurando ação:', action.type);

        switch (action.type) {
            case 'input':
                this.setupInputAction(stepConfig.element, action);
                break;
            case 'click':
                this.setupClickAction(action.selector);
                break;
            case 'submit':
                this.setupSubmitAction();
                break;
        }
    }

    // Ação: digitar no input
    setupInputAction(selector, action) {
        const input = document.querySelector(selector);
        if (!input) return;

        const self = this;
        const minLength = action.minLength || 1;
        const requireConfirm = action.requireConfirm || false;

        // Guardar info para validação
        this.currentInputValidation = {
            selector,
            minLength,
            isValid: () => input.value.trim().length >= minLength
        };

        // Feedback visual ao digitar
        const inputHandler = function() {
            const value = input.value.trim();
            const isValid = value.length >= minLength;

            // Atualizar visual do input
            if (isValid) {
                input.style.borderColor = '#22c55e';
                input.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.2)';
            } else {
                input.style.borderColor = '#f59e0b';
                input.style.boxShadow = '0 0 0 3px rgba(245, 158, 11, 0.2)';
            }

            // Se não requer confirmação, avançar automaticamente
            if (!requireConfirm && isValid) {
                console.log('[TOUR] ✓ Input válido (auto-advance)');
                input.removeEventListener('input', inputHandler);
                setTimeout(() => {
                    if (self.tour) self.tour.next();
                }, 300);
            }
        };

        // Handler para Enter (só para inputs que requerem confirmação)
        // Para textarea: Ctrl+Enter avança | Para input: Enter avança
        const isTextarea = input.tagName.toLowerCase() === 'textarea';
        const keyHandler = function(e) {
            const shouldAdvance = isTextarea
                ? (e.key === 'Enter' && e.ctrlKey)
                : (e.key === 'Enter');

            if (shouldAdvance) {
                e.preventDefault();
                const value = input.value.trim();
                if (value.length >= minLength) {
                    console.log('[TOUR] ✓ Input válido (Enter/Ctrl+Enter)');
                    setTimeout(() => {
                        if (self.tour) self.tour.next();
                    }, 100);
                } else {
                    // Feedback de erro
                    input.style.borderColor = '#ef4444';
                    input.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.3)';
                    self.showInputError(input, `Mínimo ${minLength} caracteres (você digitou ${value.length})`);
                }
            }
        };

        input.addEventListener('input', inputHandler);
        this.listeners.push({ el: input, event: 'input', handler: inputHandler });

        if (requireConfirm) {
            input.addEventListener('keydown', keyHandler);
            this.listeners.push({ el: input, event: 'keydown', handler: keyHandler });
        }

        // Focar no input
        setTimeout(() => input.focus(), 200);
    }

    // Mostrar erro temporário no input
    showInputError(input, msg) {
        // Remover erro anterior se existir
        const existingError = input.parentElement.querySelector('.tour-input-error');
        if (existingError) existingError.remove();

        const errorEl = document.createElement('div');
        errorEl.className = 'tour-input-error';
        errorEl.textContent = msg;
        errorEl.style.cssText = `
            color: #ef4444;
            font-size: 0.8rem;
            margin-top: 0.5rem;
            animation: tourShake 0.5s ease;
        `;
        input.parentElement.appendChild(errorEl);

        // Remover após 3 segundos
        setTimeout(() => errorEl.remove(), 3000);
    }

    // Ação: clicar em elemento
    setupClickAction(selector) {
        const elements = document.querySelectorAll(selector);
        const self = this;

        elements.forEach(el => {
            const handler = function() {
                console.log('[TOUR] ✓ Click detectado');
                setTimeout(() => {
                    if (self.tour) self.tour.next();
                }, 300);
            };

            el.addEventListener('click', handler);
            self.listeners.push({ el, event: 'click', handler });
        });
    }

    // Ação: submeter formulário
    setupSubmitAction() {
        const self = this;

        // Aguardar evento de categoria criada
        const handler = function(e) {
            console.log('[TOUR] ✓ Categoria criada:', e.detail?.nome);
            setTimeout(() => {
                if (self.tour) self.tour.next();
            }, 600);
        };

        window.addEventListener('categoria-created', handler);
        this.listeners.push({ el: window, event: 'categoria-created', handler });
    }

    // Limpar listeners
    cleanup() {
        this.listeners.forEach(({ el, event, handler, capture }) => {
            el.removeEventListener(event, handler, capture || false);
        });
        this.listeners = [];
        this.currentInputValidation = null;
    }

    // Atualizar status
    updateStatus(msg, color = '#3b82f6') {
        const el = document.getElementById('tour-status');
        if (el) {
            el.innerHTML = `<span class="status-dot" style="background:${color}"></span><span>${msg}</span>`;
        }
    }

    // Modal de sucesso
    showSuccessModal() {
        this.updateStatus('Tour completo!', '#22c55e');

        const modal = document.createElement('div');
        modal.id = 'tour-success-modal';
        modal.innerHTML = `
            <div class="tour-modal-overlay">
                <div class="tour-modal-content">
                    <div class="tour-modal-icon">🎉</div>
                    <h2>Parabéns!</h2>
                    <p>Você criou sua primeira categoria com sucesso!</p>
                    <p class="tour-modal-hint">Os dados ficam salvos no navegador.</p>
                    <button onclick="document.getElementById('tour-success-modal').remove()" class="tour-modal-btn">
                        Continuar
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    // Resetar tour
    reset() {
        this.cleanup();
        this.clearState();
        if (this.tour) this.tour.exit();
        this.updateStatus('Tour resetado', '#22c55e');
    }
}

// ============================================
// ESTILOS DO TOUR
// ============================================

const tourStyles = document.createElement('style');
tourStyles.textContent = `
    .introjs-tooltip-action {
        border: 2px solid #c9a86c !important;
        box-shadow: 0 0 20px rgba(201, 168, 108, 0.3) !important;
    }

    .introjs-tooltip-action::before {
        content: '👆 Execute a ação';
        display: block;
        background: linear-gradient(135deg, #c9a86c, #a08050);
        color: #1a1a2e;
        padding: 0.5rem 1rem;
        margin: -1rem -1rem 1rem -1rem;
        border-radius: 8px 8px 0 0;
        font-weight: 600;
        font-size: 0.85rem;
        text-align: center;
    }

    .tour-modal-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.85);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 999999;
        animation: tourFadeIn 0.3s ease;
    }

    .tour-modal-content {
        background: #fff;
        padding: 2.5rem;
        border-radius: 16px;
        text-align: center;
        max-width: 400px;
        margin: 1rem;
        animation: tourScaleIn 0.3s ease;
    }

    .tour-modal-icon {
        font-size: 4rem;
        margin-bottom: 1rem;
    }

    .tour-modal-content h2 {
        color: #22c55e;
        margin-bottom: 0.5rem;
        font-size: 1.8rem;
    }

    .tour-modal-content p {
        color: #333;
        margin-bottom: 0.5rem;
        line-height: 1.6;
    }

    .tour-modal-hint {
        color: #666 !important;
        font-size: 0.9rem;
        margin-bottom: 1.5rem !important;
    }

    .tour-modal-btn {
        padding: 0.875rem 2.5rem;
        background: linear-gradient(135deg, #22c55e, #16a34a);
        border: none;
        border-radius: 8px;
        color: #fff;
        font-weight: 600;
        cursor: pointer;
        font-size: 1rem;
        transition: transform 0.2s;
    }

    .tour-modal-btn:hover {
        transform: scale(1.05);
    }

    @keyframes tourFadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    @keyframes tourScaleIn {
        from { transform: scale(0.8); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
    }

    @keyframes tourShake {
        0%, 100% { transform: translateX(0); }
        20%, 60% { transform: translateX(-5px); }
        40%, 80% { transform: translateX(5px); }
    }

    .tour-input-error {
        animation: tourShake 0.5s ease;
    }
`;
document.head.appendChild(tourStyles);

// ============================================
// INICIALIZAÇÃO
// ============================================

const manager = new TourManager();

// Verificar se deve continuar tour
const state = manager.loadState();
console.log('[TOUR] Estado carregado:', state);

if (state.active && state.step > 0) {
    if (state.page === currentPage) {
        // Página correta, continuar tour
        console.log('[TOUR] Continuando tour do step:', state.step);
        setTimeout(() => manager.run(state.step), 500);
    } else {
        // Página errada, redirecionar
        console.log('[TOUR] Redirecionando para:', state.page);
        window.location.href = state.page;
    }
} else if (state.active && state.step === 0) {
    console.log('[TOUR] Step 0, limpando estado');
    manager.clearState();
}

// Botão Iniciar Tour
const startBtn = document.getElementById('start-tour');
if (startBtn) {
    startBtn.addEventListener('click', () => manager.start());
}

// Botão Resetar Tour
const resetBtn = document.getElementById('reset-tour');
if (resetBtn) {
    resetBtn.addEventListener('click', () => {
        manager.reset();
        if (typeof showToast === 'function') {
            showToast('Tour resetado!', 'info');
        }
    });
}

// Expor para debug
window.tourManager = manager;
