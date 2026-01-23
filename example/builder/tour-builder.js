/**
 * Tour Builder - Editor Visual de Tours
 * @version 1.0.0
 *
 * Permite criar tours interativos em qualquer site de forma visual.
 */
class TourBuilder {
    constructor() {
        // Estado
        this.steps = [];
        this.currentPage = '';
        this.tourConfig = {};
        this.isSelecting = false;
        this.isPreviewing = false;
        this.editingStepIndex = null;
        this.storageKey = 'tour_builder_';

        // Referências DOM
        this.panel = null;
        this.modal = null;
        this.highlightEl = null;

        // Callbacks de seleção
        this.selectionCallback = null;
        this._onMouseMove = null;
        this._onClick = null;
        this._onKeyDown = null;

        // Preview
        this._previewTour = null;

        this.init();
    }

    // ========================================
    // INICIALIZAÇÃO
    // ========================================

    init() {
        this.currentPage = this.getCurrentPageName();
        this.createPanel();
        this.createModal();
        this.loadFromStorage();
        this.bindEvents();
        this.renderStepsList();
        this.setupNavigationInterceptor();

        // Verificar se deve continuar um preview em andamento
        this._checkAndContinuePreview();
    }

    getCurrentPageName() {
        return window.location.pathname.split('/').pop() || 'index.html';
    }

    // ========================================
    // CRIAÇÃO DO PAINEL
    // ========================================

    createPanel() {
        this.panel = document.createElement('div');
        this.panel.id = 'tour-builder-panel';
        this.panel.className = 'tour-builder-panel';
        this.panel.innerHTML = `
            <div class="tour-builder-header">
                <span class="tour-builder-logo">🎯 Tour Builder</span>
                <button class="tour-builder-btn-icon tour-builder-close" title="Fechar">✕</button>
            </div>
            <div class="tour-builder-toolbar">
                <button class="tour-builder-btn tour-builder-btn-primary" id="tb-new-step">
                    + Novo Step
                </button>
                <button class="tour-builder-btn tour-builder-btn-secondary" id="tb-preview">
                    ▶ Preview Tour
                </button>
            </div>
            <div class="tour-builder-page-info">
                📍 Página atual: <strong>${this.currentPage}</strong>
            </div>
            <div class="tour-builder-steps-container">
                <div class="tour-builder-steps-header">
                    📋 Tour Completo (<span id="tb-steps-count">0</span> steps)
                </div>
                <div class="tour-builder-steps-list" id="tb-steps-list">
                </div>
            </div>
            <div class="tour-builder-footer">
                <button class="tour-builder-btn tour-builder-btn-secondary" id="tb-save">
                    💾 Salvar
                </button>
                <button class="tour-builder-btn tour-builder-btn-secondary" id="tb-export">
                    📤 Exportar
                </button>
                <button class="tour-builder-btn tour-builder-btn-secondary" id="tb-import">
                    📥 Importar
                </button>
            </div>
        `;
        document.body.appendChild(this.panel);
    }

    // ========================================
    // MODAL DE EDIÇÃO
    // ========================================

    createModal() {
        this.modal = document.createElement('div');
        this.modal.id = 'tour-builder-modal';
        this.modal.className = 'tour-builder-modal-overlay';
        this.modal.style.display = 'none';
        this.modal.innerHTML = `
            <div class="tour-builder-modal">
                <div class="tour-builder-modal-header">
                    <span id="tb-modal-title">Novo Step</span>
                    <button class="tour-builder-btn-icon" id="tb-modal-close">✕</button>
                </div>
                <div class="tour-builder-modal-body">
                    <div class="tour-builder-form-group">
                        <label>Elemento</label>
                        <div class="tour-builder-selector-row">
                            <input type="text" id="tb-step-element" class="tour-builder-input" readonly placeholder="Clique em 'Selecionar' para escolher">
                            <button class="tour-builder-btn tour-builder-btn-secondary" id="tb-reselect">
                                🎯 Selecionar
                            </button>
                        </div>
                    </div>
                    <div class="tour-builder-form-group">
                        <label>Título</label>
                        <input type="text" id="tb-step-title" class="tour-builder-input" placeholder="Ex: Bem-vindo!">
                    </div>
                    <div class="tour-builder-form-group">
                        <label>Descrição</label>
                        <textarea id="tb-step-intro" class="tour-builder-textarea" placeholder="Descreva o que o usuário deve fazer..."></textarea>
                    </div>
                    <div class="tour-builder-form-group">
                        <label>Posição do Tooltip</label>
                        <select id="tb-step-position" class="tour-builder-select">
                            <option value="bottom">Abaixo (bottom)</option>
                            <option value="top">Acima (top)</option>
                            <option value="left">Esquerda (left)</option>
                            <option value="right">Direita (right)</option>
                            <option value="floating">Flutuante (floating)</option>
                        </select>
                    </div>
                    <div class="tour-builder-form-group">
                        <label>Tipo de Ação</label>
                        <div class="tour-builder-radio-group">
                            <label>
                                <input type="radio" name="tb-action-type" value="none" checked>
                                <span>Nenhuma (só mostrar)</span>
                            </label>
                            <label>
                                <input type="radio" name="tb-action-type" value="click">
                                <span>Clicar no elemento</span>
                            </label>
                            <label>
                                <input type="radio" name="tb-action-type" value="input">
                                <span>Digitar no campo</span>
                            </label>
                            <label>
                                <input type="radio" name="tb-action-type" value="navigate">
                                <span>Navegar para URL</span>
                            </label>
                        </div>
                    </div>
                    <div id="tb-action-options" style="display: none;"></div>
                </div>
                <div class="tour-builder-modal-footer">
                    <button class="tour-builder-btn tour-builder-btn-secondary" id="tb-modal-cancel">
                        Cancelar
                    </button>
                    <button class="tour-builder-btn tour-builder-btn-primary" id="tb-modal-save">
                        Salvar Step
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(this.modal);
    }

    // ========================================
    // MODO SELEÇÃO
    // ========================================

    startSelection(callback = null) {
        this.isSelecting = true;
        this.selectionCallback = callback;
        document.body.classList.add('tour-builder-selecting');

        // Criar elemento de highlight
        this.highlightEl = document.createElement('div');
        this.highlightEl.className = 'tour-builder-highlight';
        document.body.appendChild(this.highlightEl);

        // Bind eventos
        this._onMouseMove = this.handleMouseMove.bind(this);
        this._onClick = this.handleClick.bind(this);
        this._onKeyDown = this.handleKeyDown.bind(this);

        document.addEventListener('mousemove', this._onMouseMove, true);
        document.addEventListener('click', this._onClick, true);
        document.addEventListener('keydown', this._onKeyDown, true);

        this.showNotification('Passe o mouse sobre um elemento e clique para selecionar. ESC para cancelar.', 'info');
    }

    stopSelection() {
        this.isSelecting = false;
        this.selectionCallback = null;
        document.body.classList.remove('tour-builder-selecting');

        if (this.highlightEl) {
            this.highlightEl.remove();
            this.highlightEl = null;
        }

        document.removeEventListener('mousemove', this._onMouseMove, true);
        document.removeEventListener('click', this._onClick, true);
        document.removeEventListener('keydown', this._onKeyDown, true);
    }

    handleMouseMove(e) {
        if (!this.isSelecting || !this.highlightEl) return;

        const target = e.target;

        // Ignorar elementos do builder
        if (this.isBuilderElement(target)) {
            this.highlightEl.style.display = 'none';
            return;
        }

        // Posicionar highlight
        const rect = target.getBoundingClientRect();
        this.highlightEl.style.top = (rect.top + window.scrollY) + 'px';
        this.highlightEl.style.left = (rect.left + window.scrollX) + 'px';
        this.highlightEl.style.width = rect.width + 'px';
        this.highlightEl.style.height = rect.height + 'px';
        this.highlightEl.style.display = 'block';
    }

    handleClick(e) {
        if (!this.isSelecting) return;

        const target = e.target;

        // Ignorar elementos do builder
        if (this.isBuilderElement(target)) {
            return;
        }

        e.preventDefault();
        e.stopPropagation();

        const selector = this.getSelector(target);
        const callback = this.selectionCallback;

        this.stopSelection();

        if (callback) {
            callback(selector, target);
        } else {
            this.openEditModal({ element: selector });
        }
    }

    handleKeyDown(e) {
        if (e.key === 'Escape' && this.isSelecting) {
            this.stopSelection();
            this.showNotification('Seleção cancelada', 'warning');
        }
    }

    isBuilderElement(element) {
        return element.closest('#tour-builder-panel') ||
               element.closest('#tour-builder-modal') ||
               element.closest('.tour-builder-highlight') ||
               element.closest('.tour-builder-notification');
    }

    // ========================================
    // GERAÇÃO DE SELETOR CSS
    // ========================================

    getSelector(element) {
        // 1. ID único
        if (element.id) {
            return '#' + element.id;
        }

        // 2. Classe única
        if (element.className && typeof element.className === 'string') {
            const classes = element.className.split(' ').filter(c => c.trim());
            for (const cls of classes) {
                // Ignorar classes do builder ou frameworks
                if (cls.startsWith('tour-builder-') ||
                    cls.startsWith('introjs-') ||
                    cls.startsWith('ng-') ||
                    cls.startsWith('v-')) continue;

                try {
                    if (document.querySelectorAll('.' + CSS.escape(cls)).length === 1) {
                        return '.' + cls;
                    }
                } catch (e) {
                    continue;
                }
            }
        }

        // 3. Atributos únicos
        const attrs = ['name', 'data-id', 'data-testid', 'aria-label', 'for', 'data-action'];
        for (const attr of attrs) {
            const value = element.getAttribute(attr);
            if (value) {
                try {
                    const selector = `[${attr}="${CSS.escape(value)}"]`;
                    if (document.querySelectorAll(selector).length === 1) {
                        return selector;
                    }
                } catch (e) {
                    continue;
                }
            }
        }

        // 4. Caminho completo (fallback)
        const path = [];
        let current = element;
        while (current && current !== document.body && path.length < 5) {
            let selector = current.tagName.toLowerCase();

            if (current.id) {
                selector = '#' + current.id;
                path.unshift(selector);
                break;
            }

            const parent = current.parentElement;
            if (parent) {
                const siblings = Array.from(parent.children);
                const sameTag = siblings.filter(s => s.tagName === current.tagName);
                if (sameTag.length > 1) {
                    const index = sameTag.indexOf(current) + 1;
                    selector += `:nth-of-type(${index})`;
                }
            }

            path.unshift(selector);
            current = parent;
        }

        return path.join(' > ');
    }

    // ========================================
    // CRUD DE STEPS (Tour Global)
    // ========================================

    addStep(stepData) {
        const step = {
            page: this.currentPage,  // Página onde o step está
            element: stepData.element,
            title: stepData.title || '',
            intro: stepData.intro || '',
            position: stepData.position || 'bottom',
            _action: stepData._action || null
        };
        this.steps.push(step);
        this.saveToStorage();
        this.renderStepsList();
        return step;
    }

    editStep(index, stepData) {
        if (index >= 0 && index < this.steps.length) {
            this.steps[index] = { ...this.steps[index], ...stepData };
            this.saveToStorage();
            this.renderStepsList();
        }
    }

    deleteStep(index) {
        if (index >= 0 && index < this.steps.length) {
            this.steps.splice(index, 1);
            this.saveToStorage();
            this.renderStepsList();
        }
    }

    reorderSteps(fromIndex, toIndex) {
        if (fromIndex === toIndex) return;
        const [step] = this.steps.splice(fromIndex, 1);
        this.steps.splice(toIndex, 0, step);
        this.saveToStorage();
        this.renderStepsList();
    }

    // ========================================
    // RENDERIZAÇÃO DA LISTA (Tour Global)
    // ========================================

    renderStepsList() {
        const list = document.getElementById('tb-steps-list');
        const countEl = document.getElementById('tb-steps-count');

        if (!list) return;

        countEl.textContent = this.steps.length;

        if (this.steps.length === 0) {
            list.innerHTML = `
                <div class="tour-builder-empty">
                    <p>Nenhum step criado</p>
                    <small>Clique em "+ Novo Step" para começar</small>
                </div>
            `;
            return;
        }

        list.innerHTML = this.steps.map((step, index) => {
            const isCurrentPage = step.page === this.currentPage;
            const hasNavigate = step._action?.type === 'navigate';
            const navigateTo = hasNavigate ? step._action.url : null;

            return `
            <div class="tour-builder-step-item ${isCurrentPage ? 'current-page' : 'other-page'}" data-index="${index}" draggable="true">
                <div class="tour-builder-step-number">${index + 1}</div>
                <div class="tour-builder-step-info">
                    <div class="tour-builder-step-page">${step.page}</div>
                    <div class="tour-builder-step-title">${this.escapeHtml(step.title) || '(Sem título)'}</div>
                    <div class="tour-builder-step-selector">${this.escapeHtml(step.element)}</div>
                    ${step._action ? `<span class="tour-builder-action-badge">${step._action.type}${navigateTo ? ' → ' + navigateTo : ''}</span>` : ''}
                </div>
                <div class="tour-builder-step-actions">
                    ${isCurrentPage ? `<button class="tour-builder-btn-icon" data-action="edit" title="Editar">✏️</button>` : `<button class="tour-builder-btn-icon" data-action="goto" title="Ir para página">🔗</button>`}
                    <button class="tour-builder-btn-icon" data-action="delete" title="Excluir">🗑️</button>
                </div>
            </div>`;
        }).join('');

        this.bindStepItemEvents();
    }

    bindStepItemEvents() {
        const items = document.querySelectorAll('.tour-builder-step-item');

        items.forEach(item => {
            const index = parseInt(item.dataset.index);
            const step = this.steps[index];

            // Botões de ação
            const editBtn = item.querySelector('[data-action="edit"]');
            const deleteBtn = item.querySelector('[data-action="delete"]');
            const gotoBtn = item.querySelector('[data-action="goto"]');

            if (editBtn) {
                editBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.openEditModal(step, index);
                });
            }

            if (gotoBtn) {
                gotoBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    // Navegar para a página do step
                    window.location.href = step.page;
                });
            }

            if (deleteBtn) {
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (confirm('Excluir este step?')) {
                        this.deleteStep(index);
                        this.showNotification('Step excluído', 'success');
                    }
                });
            }

            // Drag & drop
            item.addEventListener('dragstart', this.handleDragStart.bind(this));
            item.addEventListener('dragover', this.handleDragOver.bind(this));
            item.addEventListener('drop', this.handleDrop.bind(this));
            item.addEventListener('dragend', this.handleDragEnd.bind(this));
        });
    }

    // ========================================
    // DRAG & DROP
    // ========================================

    handleDragStart(e) {
        e.target.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', e.target.dataset.index);
    }

    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';

        const item = e.target.closest('.tour-builder-step-item');
        if (item && !item.classList.contains('dragging')) {
            // Remover classe de outros
            document.querySelectorAll('.tour-builder-step-item.drag-over').forEach(el => {
                if (el !== item) el.classList.remove('drag-over');
            });
            item.classList.add('drag-over');
        }
    }

    handleDrop(e) {
        e.preventDefault();
        const fromIndex = parseInt(e.dataTransfer.getData('text/plain'));
        const toItem = e.target.closest('.tour-builder-step-item');

        if (toItem) {
            const toIndex = parseInt(toItem.dataset.index);
            if (fromIndex !== toIndex) {
                this.reorderSteps(fromIndex, toIndex);
            }
        }

        document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
    }

    handleDragEnd(e) {
        e.target.classList.remove('dragging');
        document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
    }

    // ========================================
    // MODAL DE EDIÇÃO
    // ========================================

    openEditModal(step = {}, index = null) {
        this.editingStepIndex = index;

        const modalTitle = document.getElementById('tb-modal-title');
        modalTitle.textContent = index !== null ? 'Editar Step' : 'Novo Step';

        // Preencher campos
        document.getElementById('tb-step-element').value = step.element || '';
        document.getElementById('tb-step-title').value = step.title || '';
        document.getElementById('tb-step-intro').value = step.intro || '';
        document.getElementById('tb-step-position').value = step.position || 'bottom';

        // Tipo de ação
        const actionType = step._action?.type || 'none';
        const radio = document.querySelector(`input[name="tb-action-type"][value="${actionType}"]`);
        if (radio) radio.checked = true;

        this.updateActionOptions(actionType, step._action);

        this.modal.style.display = 'flex';
    }

    closeEditModal() {
        this.modal.style.display = 'none';
        this.editingStepIndex = null;
    }

    updateActionOptions(type, action = {}) {
        const container = document.getElementById('tb-action-options');

        if (type === 'none') {
            container.style.display = 'none';
            container.innerHTML = '';
            return;
        }

        container.style.display = 'block';

        switch (type) {
            case 'input':
                container.innerHTML = `
                    <div class="tour-builder-form-group">
                        <label>Mínimo de caracteres</label>
                        <input type="number" id="tb-action-minLength" class="tour-builder-input"
                               value="${action.minLength || 1}" min="1">
                    </div>
                    <div class="tour-builder-form-group">
                        <label>
                            <input type="checkbox" id="tb-action-requireConfirm"
                                   ${action.requireConfirm ? 'checked' : ''}>
                            Confirmar com Enter
                        </label>
                    </div>
                `;
                break;

            case 'click':
                container.innerHTML = `
                    <div class="tour-builder-form-group">
                        <label>Seletor do elemento a clicar (opcional)</label>
                        <input type="text" id="tb-action-selector" class="tour-builder-input"
                               value="${action.selector || ''}"
                               placeholder="Deixe vazio para usar o mesmo elemento">
                    </div>
                `;
                break;

            case 'navigate':
                const availablePages = this.getAvailablePages();
                const currentUrl = action.url || '';
                container.innerHTML = `
                    <div class="tour-builder-form-group">
                        <label>Página de destino</label>
                        <select id="tb-action-url" class="tour-builder-select">
                            <option value="">-- Selecione uma página --</option>
                            ${availablePages.map(page => `
                                <option value="${page.url}" ${page.url === currentUrl ? 'selected' : ''}>
                                    ${page.label}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                `;
                break;

            default:
                container.innerHTML = '';
        }
    }

    saveStepFromModal() {
        const element = document.getElementById('tb-step-element').value;

        if (!element) {
            this.showNotification('Selecione um elemento', 'error');
            return;
        }

        const stepData = {
            element: element,
            title: document.getElementById('tb-step-title').value.trim(),
            intro: document.getElementById('tb-step-intro').value.trim(),
            position: document.getElementById('tb-step-position').value,
            _action: this.getActionFromModal()
        };

        if (this.editingStepIndex !== null) {
            this.editStep(this.editingStepIndex, stepData);
            this.showNotification('Step atualizado!', 'success');
        } else {
            this.addStep(stepData);
            this.showNotification('Step adicionado!', 'success');
        }

        this.closeEditModal();
    }

    getActionFromModal() {
        const typeEl = document.querySelector('input[name="tb-action-type"]:checked');
        const type = typeEl ? typeEl.value : 'none';

        if (type === 'none') return null;

        const action = { type };

        switch (type) {
            case 'input':
                const minLengthEl = document.getElementById('tb-action-minLength');
                const confirmEl = document.getElementById('tb-action-requireConfirm');
                action.minLength = parseInt(minLengthEl?.value) || 1;
                action.requireConfirm = confirmEl?.checked || false;
                break;

            case 'click':
                const selectorEl = document.getElementById('tb-action-selector');
                const selector = selectorEl?.value?.trim();
                if (selector) action.selector = selector;
                break;

            case 'navigate':
                const urlEl = document.getElementById('tb-action-url');
                action.url = urlEl?.value?.trim() || '';
                break;
        }

        return action;
    }

    // ========================================
    // STORAGE (localStorage) - Tour Global
    // ========================================

    saveToStorage() {
        try {
            const config = {
                tourId: this.tourConfig.tourId || 'tour_' + Date.now(),
                name: this.tourConfig.name || 'Meu Tour',
                steps: this.steps  // Array global de steps
            };
            localStorage.setItem(this.storageKey + 'global', JSON.stringify(config));
        } catch (e) {
            console.error('[TourBuilder] Erro ao salvar:', e);
        }
    }

    loadFromStorage() {
        try {
            const saved = localStorage.getItem(this.storageKey + 'global');
            if (saved) {
                const config = JSON.parse(saved);
                this.tourConfig = config;
                this.steps = config.steps || [];
            }
        } catch (e) {
            console.error('[TourBuilder] Erro ao carregar:', e);
        }
    }

    // Gerar configuração no formato do demo.js (agrupado por página)
    getTourConfigByPage() {
        const config = {
            tourId: this.tourConfig.tourId || 'tour_' + Date.now(),
            name: this.tourConfig.name || 'Meu Tour',
            pages: {}
        };

        let globalStepIndex = 0;

        this.steps.forEach((step, index) => {
            const page = step.page;

            if (!config.pages[page]) {
                config.pages[page] = {
                    startGlobalStep: globalStepIndex,
                    steps: []
                };
            }

            // Step sem a propriedade 'page' (ela é implícita)
            const stepForPage = { ...step };
            delete stepForPage.page;
            config.pages[page].steps.push(stepForPage);

            globalStepIndex++;
        });

        return config;
    }

    // ========================================
    // EXPORT/IMPORT JSON
    // ========================================

    exportJSON() {
        // Exportar no formato compatível com demo.js (agrupado por página)
        const config = this.getTourConfigByPage();
        const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `tour-config-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        URL.revokeObjectURL(url);
        this.showNotification('Tour exportado!', 'success');
    }

    importJSON(file) {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const config = JSON.parse(e.target.result);

                // Detectar formato: global (steps[]) ou por página (pages{})
                if (config.steps && Array.isArray(config.steps)) {
                    // Formato global - usar diretamente
                    this.tourConfig = config;
                    this.steps = config.steps;
                } else if (config.pages) {
                    // Formato por página - converter para global
                    this.steps = [];
                    const pages = Object.keys(config.pages);
                    pages.forEach(page => {
                        const pageSteps = config.pages[page].steps || [];
                        pageSteps.forEach(step => {
                            this.steps.push({ ...step, page });
                        });
                    });
                    this.tourConfig = { ...config, steps: this.steps };
                }

                this.saveToStorage();
                this.renderStepsList();
                this.showNotification('Tour importado!', 'success');

            } catch (err) {
                console.error('[TourBuilder] Erro ao importar:', err);
                this.showNotification('Arquivo JSON inválido', 'error');
            }
        };

        reader.readAsText(file);
    }

    // ========================================
    // PREVIEW (Multi-página com navegação automática)
    // ========================================

    startPreview(fromGlobalStep = 0) {
        if (this.steps.length === 0) {
            this.showNotification('Adicione pelo menos um step', 'error');
            return;
        }

        this.isPreviewing = true;

        // Atualizar botão
        const previewBtn = document.getElementById('tb-preview');
        if (previewBtn) {
            previewBtn.innerHTML = '⏹ Parar Preview';
        }

        console.log('[TourBuilder] startPreview - fromGlobalStep:', fromGlobalStep);
        console.log('[TourBuilder] currentPage:', this.currentPage);
        console.log('[TourBuilder] all steps:', this.steps.map(s => ({ page: s.page, title: s.title })));

        // Filtrar steps da página atual a partir do globalStep informado
        // Os steps dessa página podem ser consecutivos a partir do fromGlobalStep
        const currentPageSteps = [];
        let localStepIndex = 0;

        for (let i = fromGlobalStep; i < this.steps.length; i++) {
            const step = this.steps[i];

            // Coletar apenas steps da página atual
            if (step.page === this.currentPage) {
                currentPageSteps.push({
                    globalIndex: i,
                    localIndex: localStepIndex,
                    element: step.element,
                    title: step.title,
                    intro: step.intro,
                    position: step.position,
                    _action: step._action
                });
                localStepIndex++;
            } else {
                // Encontrou step de outra página - parar de coletar
                // (queremos apenas os steps consecutivos da página atual)
                break;
            }
        }

        console.log('[TourBuilder] currentPageSteps:', currentPageSteps.length);

        if (currentPageSteps.length === 0) {
            // Não há steps na página atual a partir deste ponto
            // Verificar se o step atual é de outra página
            const nextStep = this.steps[fromGlobalStep];
            console.log('[TourBuilder] nextStep:', nextStep);

            if (nextStep && nextStep.page !== this.currentPage) {
                // Navegar para a página do próximo step
                console.log('[TourBuilder] Navegando para:', nextStep.page);
                this._savePreviewState(fromGlobalStep);
                window.location.href = nextStep.page;
                return;
            }

            this.showNotification('Nenhum step para esta página', 'warning');
            this.stopPreview();
            return;
        }

        // Converter para formato intro.js
        const introSteps = currentPageSteps.map(step => ({
            element: step.element,
            title: step.title,
            intro: step.intro,
            position: step.position
        }));

        // Usar intro.js
        if (window.introJs) {
            const intro = window.introJs();
            intro.setOptions({
                steps: introSteps,
                showProgress: true,
                showBullets: false,
                exitOnOverlayClick: false,
                exitOnEsc: true,
                showStepNumbers: false,
                disableInteraction: false
            });

            // Callback quando avança para próximo step
            intro.onbeforechange(() => {
                const currentLocalStep = intro.currentStep();
                const stepData = currentPageSteps[currentLocalStep];

                if (stepData && stepData._action) {
                    this._executeAction(stepData._action);
                }
            });

            // Variável para controlar se deve navegar para outra página
            let pendingNavigation = null;
            let currentHighlightedElement = null;

            // Callback APÓS mudar de step - verificar se precisa navegar
            intro.onafterchange(() => {
                const currentLocalStep = intro.currentStep();
                const stepData = currentPageSteps[currentLocalStep];

                console.log('[TourBuilder] onafterchange - localStep:', currentLocalStep, 'stepData:', stepData);

                // Resetar navegação pendente
                pendingNavigation = null;

                // Guardar referência ao elemento atual
                if (stepData && stepData.element) {
                    currentHighlightedElement = document.querySelector(stepData.element);
                }

                // Se este step tem ação navigate, preparar para navegar quando clicar Next ou no elemento
                if (stepData && stepData._action?.type === 'navigate') {
                    const nextGlobalIndex = stepData.globalIndex + 1;

                    // Verificar se há próximo step e se é de outra página
                    if (nextGlobalIndex < this.steps.length) {
                        const nextStep = this.steps[nextGlobalIndex];

                        if (nextStep.page !== this.currentPage) {
                            console.log('[TourBuilder] Próximo step é de outra página:', nextStep.page);

                            // Marcar navegação pendente
                            pendingNavigation = {
                                globalStep: nextGlobalIndex,
                                targetUrl: stepData._action.url || nextStep.page,
                                triggerElement: currentHighlightedElement
                            };

                            // Mudar o texto do botão Next para indicar navegação
                            const nextBtn = document.querySelector('.introjs-nextbutton');
                            if (nextBtn) {
                                nextBtn.textContent = 'Ir para ' + pendingNavigation.targetUrl + ' →';
                            }

                            // Adicionar estilo visual ao elemento clicável
                            if (currentHighlightedElement) {
                                currentHighlightedElement.style.cursor = 'pointer';
                            }
                        }
                    }
                }
            });

            // Interceptar clique no botão Next ou no elemento destacado para navegação entre páginas
            const clickHandler = (e) => {
                if (!pendingNavigation) return;

                const target = e.target;
                const isNextButton = target.classList.contains('introjs-nextbutton') ||
                                     target.closest('.introjs-nextbutton');

                // Verificar se clicou no elemento destacado (trigger element)
                const isHighlightedElement = pendingNavigation.triggerElement &&
                    (target === pendingNavigation.triggerElement ||
                     pendingNavigation.triggerElement.contains(target));

                console.log('[TourBuilder] Click detectado:', target.className, 'isNextButton:', isNextButton, 'isHighlightedElement:', isHighlightedElement);

                if (isNextButton || isHighlightedElement) {
                    e.preventDefault();
                    e.stopPropagation();
                    e.stopImmediatePropagation();

                    console.log('[TourBuilder] Navegando para próxima página...', pendingNavigation);
                    this._savePreviewState(pendingNavigation.globalStep);

                    // Pequeno delay para garantir que o localStorage foi atualizado
                    setTimeout(() => {
                        window.location.href = pendingNavigation.targetUrl;
                    }, 50);
                    return false;
                }
            };

            document.addEventListener('click', clickHandler, true); // capture: true

            // Guardar referência para cleanup
            this._clickHandler = clickHandler;

            // Callback quando completa todos os steps desta página (clicou Done no último)
            intro.oncomplete(() => {
                const lastStepData = currentPageSteps[currentPageSteps.length - 1];
                const nextGlobalIndex = lastStepData.globalIndex + 1;

                console.log('[TourBuilder] oncomplete - nextGlobalIndex:', nextGlobalIndex, 'total:', this.steps.length);

                // Verificar se há mais steps
                if (nextGlobalIndex < this.steps.length) {
                    const nextStep = this.steps[nextGlobalIndex];

                    // Se próximo step é em outra página, navegar
                    if (nextStep.page !== this.currentPage) {
                        this._savePreviewState(nextGlobalIndex);

                        // Se o último step tinha ação navigate, usar essa URL
                        if (lastStepData._action?.type === 'navigate' && lastStepData._action.url) {
                            window.location.href = lastStepData._action.url;
                        } else {
                            window.location.href = nextStep.page;
                        }
                        return;
                    }
                }

                // Tour completo!
                this._clearPreviewState();
                this.stopPreview();
                this.showNotification('Tour completo!', 'success');
            });

            // Callback quando sai do tour (ESC ou botão skip)
            intro.onexit(() => {
                this._clearPreviewState();
                this.stopPreview();
            });

            intro.start();
            this._previewTour = intro;

        } else {
            this.showNotification('Biblioteca intro.js não encontrada', 'error');
            this.stopPreview();
        }
    }

    // Executar ação do step (input, click, etc)
    _executeAction(action) {
        if (!action || !action.type) return;

        switch (action.type) {
            case 'input':
                // Simular digitação - não bloqueia, usuário pode digitar
                break;

            case 'click':
                // Click será feito manualmente pelo usuário
                break;

            case 'navigate':
                // Navegação será feita ao completar o step
                break;
        }
    }

    // Salvar estado do preview para continuar após navegação
    _savePreviewState(globalStepIndex) {
        const state = {
            active: true,
            globalStep: globalStepIndex,
            timestamp: Date.now()
        };
        console.log('[TourBuilder] Salvando preview state:', state);
        localStorage.setItem(this.storageKey + 'preview_state', JSON.stringify(state));
    }

    // Limpar estado do preview
    _clearPreviewState() {
        localStorage.removeItem(this.storageKey + 'preview_state');
    }

    // Verificar e continuar preview se estava ativo
    _checkAndContinuePreview() {
        try {
            const stateJson = localStorage.getItem(this.storageKey + 'preview_state');
            console.log('[TourBuilder] _checkAndContinuePreview - stateJson:', stateJson);

            if (!stateJson) {
                console.log('[TourBuilder] Nenhum estado de preview encontrado');
                return;
            }

            const state = JSON.parse(stateJson);
            console.log('[TourBuilder] Preview state:', state);

            // Verificar se não expirou (5 minutos)
            if (Date.now() - state.timestamp > 5 * 60 * 1000) {
                console.log('[TourBuilder] Estado expirado');
                this._clearPreviewState();
                return;
            }

            if (state.active && typeof state.globalStep === 'number') {
                console.log('[TourBuilder] Continuando preview do step:', state.globalStep);
                // Aguardar um pouco para a página carregar completamente
                setTimeout(() => {
                    this.showNotification('Continuando tour...', 'info');
                    this.startPreview(state.globalStep);
                }, 500);
            }
        } catch (e) {
            console.error('[TourBuilder] Erro ao continuar preview:', e);
            this._clearPreviewState();
        }
    }

    stopPreview() {
        this.isPreviewing = false;
        this.panel.classList.remove('tour-builder-minimized');

        if (this._previewTour) {
            try {
                this._previewTour.exit();
            } catch (e) {
                // Ignorar erros ao sair do preview
            }
            this._previewTour = null;
        }

        // Remover click handler
        if (this._clickHandler) {
            document.removeEventListener('click', this._clickHandler, true);
            this._clickHandler = null;
        }

        // Atualizar botão
        const previewBtn = document.getElementById('tb-preview');
        if (previewBtn) {
            previewBtn.innerHTML = '▶ Preview Tour';
        }
    }

    // ========================================
    // EVENTOS
    // ========================================

    bindEvents() {
        // Botão fechar
        const closeBtn = this.panel.querySelector('.tour-builder-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.destroy());
        }

        // Novo step
        const newStepBtn = document.getElementById('tb-new-step');
        if (newStepBtn) {
            newStepBtn.addEventListener('click', () => this.startSelection());
        }

        // Preview
        const previewBtn = document.getElementById('tb-preview');
        if (previewBtn) {
            previewBtn.addEventListener('click', () => {
                if (this.isPreviewing) {
                    this.stopPreview();
                } else {
                    this.startPreview();
                }
            });
        }

        // Salvar
        const saveBtn = document.getElementById('tb-save');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                this.saveToStorage();
                this.showNotification('Tour salvo!', 'success');
            });
        }

        // Exportar
        const exportBtn = document.getElementById('tb-export');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportJSON());
        }

        // Importar
        const importBtn = document.getElementById('tb-import');
        if (importBtn) {
            importBtn.addEventListener('click', () => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.json';
                input.onchange = (e) => {
                    if (e.target.files[0]) {
                        this.importJSON(e.target.files[0]);
                    }
                };
                input.click();
            });
        }

        // Modal: fechar
        const modalCloseBtn = document.getElementById('tb-modal-close');
        if (modalCloseBtn) {
            modalCloseBtn.addEventListener('click', () => this.closeEditModal());
        }

        const modalCancelBtn = document.getElementById('tb-modal-cancel');
        if (modalCancelBtn) {
            modalCancelBtn.addEventListener('click', () => this.closeEditModal());
        }

        // Modal: salvar
        const modalSaveBtn = document.getElementById('tb-modal-save');
        if (modalSaveBtn) {
            modalSaveBtn.addEventListener('click', () => this.saveStepFromModal());
        }

        // Modal: re-selecionar elemento
        const reselectBtn = document.getElementById('tb-reselect');
        if (reselectBtn) {
            reselectBtn.addEventListener('click', () => {
                this.modal.style.display = 'none';
                this.startSelection((selector) => {
                    document.getElementById('tb-step-element').value = selector;
                    this.modal.style.display = 'flex';
                });
            });
        }

        // Modal: mudar tipo de ação
        const actionRadios = document.querySelectorAll('input[name="tb-action-type"]');
        actionRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.updateActionOptions(e.target.value);
            });
        });

        // Fechar modal ao clicar fora
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.closeEditModal();
            }
        });

        // Atalhos de teclado
        document.addEventListener('keydown', (e) => {
            // ESC fecha modal
            if (e.key === 'Escape' && this.modal.style.display === 'flex') {
                this.closeEditModal();
            }
        });
    }

    // ========================================
    // PERSISTÊNCIA ENTRE PÁGINAS
    // ========================================

    setupNavigationInterceptor() {
        // Marcar que o builder está aberto (para reabrir após navegação)
        sessionStorage.setItem('tour_builder_open', 'true');
    }

    // ========================================
    // UTILITÁRIOS
    // ========================================

    getAvailablePages() {
        const pages = [];

        // Detectar links de navegação na página atual
        const navLinks = document.querySelectorAll('a[href]');
        const seen = new Set();

        navLinks.forEach(link => {
            const href = link.getAttribute('href');

            // Filtrar apenas links HTML locais (não externos, não âncoras, não javascript)
            if (!href ||
                href.startsWith('#') ||
                href.startsWith('javascript:') ||
                href.startsWith('http://') ||
                href.startsWith('https://') ||
                href.startsWith('mailto:') ||
                href.startsWith('tel:') ||
                seen.has(href)) {
                return;
            }

            // Aceitar apenas arquivos .html ou links sem extensão
            if (href.endsWith('.html') || href.endsWith('.htm') || !href.includes('.')) {
                seen.add(href);

                // Extrair nome legível do link
                let label = link.textContent?.trim() || href;
                // Limpar label se muito longo
                if (label.length > 30) {
                    label = label.substring(0, 27) + '...';
                }

                pages.push({
                    url: href,
                    label: `${label} (${href})`
                });
            }
        });

        // Adicionar páginas conhecidas do tourConfig (multi-página)
        if (this.tourConfig.pages) {
            Object.keys(this.tourConfig.pages).forEach(page => {
                if (!seen.has(page)) {
                    seen.add(page);
                    pages.push({
                        url: page,
                        label: page
                    });
                }
            });
        }

        // Ordenar por URL
        pages.sort((a, b) => a.url.localeCompare(b.url));

        return pages;
    }

    showNotification(message, type = 'info') {
        // Remover notificação anterior
        const existing = document.querySelector('.tour-builder-notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = `tour-builder-notification tour-builder-notification-${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    destroy() {
        this.stopSelection();
        this.stopPreview();

        // Marcar que o builder foi fechado
        sessionStorage.removeItem('tour_builder_open');

        if (this.panel) {
            this.panel.remove();
            this.panel = null;
        }

        if (this.modal) {
            this.modal.remove();
            this.modal = null;
        }

        // Remover notificações
        document.querySelectorAll('.tour-builder-notification').forEach(el => el.remove());

        // Atualizar botão se existir
        const btn = document.getElementById('open-builder');
        if (btn) {
            btn.textContent = '🎯 Tour Builder';
        }

        window._tourBuilderLoaded = false;
        window._tourBuilder = null;
    }
}

// Expor globalmente
window.TourBuilder = TourBuilder;
