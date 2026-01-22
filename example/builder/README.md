# Tour Builder - Editor Visual de Tours

## Objetivo

Criar um **Bookmarklet** que permite criar tours interativos em qualquer site de forma visual, sem programar.

---

## Funcionalidades

### 1. Modo Seleção
- Clicar em elementos da página para selecioná-los
- Highlight visual no elemento hover
- Captura automática do seletor CSS (id > classe > tag)

### 2. Editor de Step
Ao selecionar um elemento, abre painel para configurar:
- **Título** do step
- **Descrição** (texto/HTML)
- **Posição** do tooltip (top, bottom, left, right)
- **Tipo de ação** (nenhuma, clicar, digitar, navegar)
- **Validação** (minLength para inputs, requireConfirm)

### 3. Gerenciamento
- Lista de steps com drag & drop para reordenar
- Editar/Excluir steps
- Preview do tour
- Salvar/Carregar do localStorage
- Exportar JSON

---

## Arquitetura

```
builder/
├── bookmarklet.js       # Loader do builder (minificado para bookmarklet)
├── tour-builder.js      # Lógica principal do builder
├── tour-builder.css     # Estilos do painel
├── tour-runner.js       # Executor de tours (usa IntroTour)
└── index.html           # Página de demonstração
```

### Fluxo do Bookmarklet

1. Usuário clica no bookmarklet
2. `bookmarklet.js` injeta scripts e CSS na página
3. Abre painel lateral do Tour Builder
4. Usuário cria/edita steps visualmente
5. Salva no localStorage ou exporta JSON

---

## Interface do Builder

### Painel Principal

```
┌─────────────────────────────────┐
│  🎯 Tour Builder          [X]  │
├─────────────────────────────────┤
│  [+ Novo Step]  [▶ Preview]    │
├─────────────────────────────────┤
│  📋 Steps (3)                   │
│  ┌───────────────────────────┐ │
│  │ 1. Bem-vindo    [✏][🗑]  │ │
│  │    #page-header           │ │
│  └───────────────────────────┘ │
│  ┌───────────────────────────┐ │
│  │ 2. Clique aqui  [✏][🗑]  │ │
│  │    #btn-action            │ │
│  └───────────────────────────┘ │
│  ┌───────────────────────────┐ │
│  │ 3. Digite nome  [✏][🗑]  │ │
│  │    #input-nome            │ │
│  └───────────────────────────┘ │
├─────────────────────────────────┤
│  [💾 Salvar] [📤 Exportar]    │
└─────────────────────────────────┘
```

### Modal de Edição de Step

```
┌─────────────────────────────────┐
│  Editar Step              [X]  │
├─────────────────────────────────┤
│  Elemento: #categoria-nome     │
│  [🎯 Selecionar outro]         │
│                                 │
│  Título:                        │
│  ┌───────────────────────────┐ │
│  │ Nome da Categoria         │ │
│  └───────────────────────────┘ │
│                                 │
│  Descrição:                     │
│  ┌───────────────────────────┐ │
│  │ Digite o nome da categoria│ │
│  │                           │ │
│  └───────────────────────────┘ │
│                                 │
│  Posição: [▼ bottom         ]  │
│                                 │
│  Tipo de Ação:                  │
│  ○ Nenhuma (só mostrar)         │
│  ○ Clicar no elemento           │
│  ● Digitar no campo             │
│  ○ Navegar para URL             │
│                                 │
│  ┌─ Opções de Input ─────────┐ │
│  │ Mínimo caracteres: [10 ]  │ │
│  │ ☑ Confirmar com Enter     │ │
│  └───────────────────────────┘ │
│                                 │
│  [Cancelar]        [Salvar]    │
└─────────────────────────────────┘
```

---

## Estrutura de Dados

### Tour Config (localStorage)

```javascript
{
  "tourId": "tour_1705936800000",
  "name": "Tour Criar Categoria",
  "pages": {
    "index.html": {
      "startGlobalStep": 0,
      "steps": [
        {
          "element": "#page-header",
          "title": "👋 Bem-vindo!",
          "intro": "Vamos criar sua primeira categoria.",
          "position": "bottom",
          "_action": null
        },
        {
          "element": "#action-nova-categoria",
          "title": "📂 Nova Categoria",
          "intro": "Clique aqui para ir à página de categorias.",
          "position": "bottom",
          "_action": { "type": "navigate", "url": "categorias.html" }
        }
      ]
    },
    "categorias.html": {
      "startGlobalStep": 2,
      "steps": [
        {
          "element": "#categoria-nome",
          "title": "✏️ Nome",
          "intro": "Digite o nome da categoria.",
          "position": "right",
          "_action": { "type": "input", "minLength": 10, "requireConfirm": true }
        }
      ]
    }
  },
  "theme": {
    "primaryColor": "#c9a86c"
  }
}
```

---

## Passo a Passo de Implementação

### Fase 1: Estrutura Base
- [ ] Criar `tour-builder.css` com estilos do painel
- [ ] Criar `tour-builder.js` com classe TourBuilder
- [ ] Criar `index.html` página de teste
- [ ] Estrutura básica do painel lateral

### Fase 2: Seleção de Elementos
- [ ] Implementar modo seleção (ativar/desativar)
- [ ] Highlight no hover com outline colorido
- [ ] Captura de seletor CSS inteligente:
  - Prioridade: `#id` > `.classe` > `tag[atributo]` > `tag`
- [ ] Click para selecionar e abrir modal

### Fase 3: Editor de Steps
- [ ] Modal de edição com campos:
  - Elemento (readonly + botão re-selecionar)
  - Título (input text)
  - Descrição (textarea)
  - Posição (select: top, bottom, left, right)
- [ ] Tipos de ação (radio buttons):
  - Nenhuma
  - Click (selector do elemento a clicar)
  - Input (minLength, requireConfirm)
  - Navigate (URL destino)
- [ ] Validação e salvamento

### Fase 4: Gerenciamento de Steps
- [ ] Renderizar lista de steps no painel
- [ ] Botões editar/excluir em cada step
- [ ] Drag & drop para reordenar (opcional)
- [ ] Salvar automaticamente no localStorage
- [ ] Botão exportar JSON (download arquivo)
- [ ] Botão importar JSON (upload arquivo)

### Fase 5: Preview e Execução
- [ ] Botão "Preview" para testar o tour
- [ ] Integração com IntroTour library
- [ ] Parar preview e voltar ao builder
- [ ] Criar `tour-runner.js` para produção:
  - Carrega config do localStorage
  - Executa tour com IntroTour
  - Suporte multi-página

### Fase 6: Bookmarklet
- [ ] Criar `bookmarklet.js` - loader que:
  - Verifica se já está carregado
  - Injeta CSS do builder
  - Injeta JS do builder
  - Injeta dependências (intro.js, intro-tour)
  - Inicializa TourBuilder
- [ ] Minificar para bookmarklet
- [ ] Criar página com instruções de instalação
- [ ] Documentar uso

---

## Código Base

### tour-builder.js (esqueleto)

```javascript
/**
 * Tour Builder - Editor Visual de Tours
 */
class TourBuilder {
    constructor() {
        this.steps = [];
        this.currentPage = window.location.pathname.split('/').pop() || 'index.html';
        this.isSelecting = false;
        this.init();
    }

    init() {
        this.injectStyles();
        this.createPanel();
        this.loadFromStorage();
        this.bindEvents();
    }

    // Injetar CSS
    injectStyles() { /* ... */ }

    // Criar painel lateral
    createPanel() { /* ... */ }

    // Modo seleção
    startSelection() { /* ... */ }
    stopSelection() { /* ... */ }

    // Gerar seletor CSS
    getSelector(element) { /* ... */ }

    // CRUD Steps
    addStep(stepData) { /* ... */ }
    editStep(index) { /* ... */ }
    deleteStep(index) { /* ... */ }
    reorderSteps(fromIndex, toIndex) { /* ... */ }

    // Renderizar lista
    renderStepsList() { /* ... */ }

    // Modal de edição
    openEditModal(step, index) { /* ... */ }
    closeEditModal() { /* ... */ }

    // Storage
    saveToStorage() { /* ... */ }
    loadFromStorage() { /* ... */ }
    exportJSON() { /* ... */ }
    importJSON(file) { /* ... */ }

    // Preview
    startPreview() { /* ... */ }
    stopPreview() { /* ... */ }

    // Destruir builder
    destroy() { /* ... */ }
}

// Inicializar
window.TourBuilder = TourBuilder;
```

### bookmarklet.js (esqueleto)

```javascript
(function() {
    // Evitar carregar duas vezes
    if (window._tourBuilderLoaded) {
        window._tourBuilder?.destroy();
        window._tourBuilderLoaded = false;
        return;
    }

    // URLs dos assets (ajustar para produção)
    const baseUrl = 'https://seu-servidor.com/builder/';

    // Carregar CSS
    function loadCSS(url) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = url;
        document.head.appendChild(link);
        return link;
    }

    // Carregar JS
    function loadJS(url) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = url;
            script.onload = resolve;
            script.onerror = reject;
            document.body.appendChild(script);
        });
    }

    // Carregar dependências e inicializar
    async function init() {
        try {
            // CSS
            loadCSS('https://unpkg.com/intro.js/minified/introjs.min.css');
            loadCSS(baseUrl + 'tour-builder.css');

            // JS
            await loadJS('https://unpkg.com/intro.js/minified/intro.min.js');
            await loadJS(baseUrl + '../dist/intro-tour.umd.js');
            await loadJS(baseUrl + 'tour-builder.js');

            // Inicializar
            window._tourBuilder = new TourBuilder();
            window._tourBuilderLoaded = true;

        } catch (error) {
            console.error('Erro ao carregar Tour Builder:', error);
            alert('Erro ao carregar Tour Builder. Verifique o console.');
        }
    }

    init();
})();
```

---

## Verificação Final

1. [ ] Abrir qualquer página HTML
2. [ ] Clicar no bookmarklet
3. [ ] Ver painel do Tour Builder abrir na lateral direita
4. [ ] Clicar em "+ Novo Step"
5. [ ] Ver modo seleção ativado (cursor muda)
6. [ ] Passar mouse sobre elementos (ver highlight)
7. [ ] Clicar em um elemento
8. [ ] Ver modal de edição abrir
9. [ ] Preencher título e descrição
10. [ ] Escolher tipo de ação
11. [ ] Salvar step
12. [ ] Ver step na lista
13. [ ] Clicar em "Preview"
14. [ ] Ver tour funcionando
15. [ ] Parar preview
16. [ ] Exportar JSON
17. [ ] Verificar arquivo baixado

---

## Dependências

- **intro.js** (CDN: unpkg.com) - Biblioteca base de tours
- **intro-tour.umd.js** - Wrapper com features extras (do próprio projeto)
- **Vanilla JS** - Sem frameworks para máxima compatibilidade

---

## Notas Técnicas

### Captura de Seletor Inteligente

```javascript
getSelector(element) {
    // 1. ID único
    if (element.id) {
        return '#' + element.id;
    }

    // 2. Classe única
    if (element.className) {
        const classes = element.className.split(' ').filter(c => c);
        for (const cls of classes) {
            if (document.querySelectorAll('.' + cls).length === 1) {
                return '.' + cls;
            }
        }
    }

    // 3. Atributos únicos
    const attrs = ['name', 'data-id', 'data-testid', 'aria-label'];
    for (const attr of attrs) {
        const value = element.getAttribute(attr);
        if (value && document.querySelectorAll(`[${attr}="${value}"]`).length === 1) {
            return `[${attr}="${value}"]`;
        }
    }

    // 4. Caminho completo (fallback)
    const path = [];
    let current = element;
    while (current && current !== document.body) {
        let selector = current.tagName.toLowerCase();
        if (current.id) {
            selector = '#' + current.id;
            path.unshift(selector);
            break;
        }
        const siblings = Array.from(current.parentElement?.children || []);
        if (siblings.length > 1) {
            const index = siblings.indexOf(current) + 1;
            selector += `:nth-child(${index})`;
        }
        path.unshift(selector);
        current = current.parentElement;
    }
    return path.join(' > ');
}
```

### Highlight de Seleção

```css
.tour-builder-highlight {
    outline: 3px dashed #c9a86c !important;
    outline-offset: 2px !important;
    background-color: rgba(201, 168, 108, 0.1) !important;
    cursor: crosshair !important;
}
```
