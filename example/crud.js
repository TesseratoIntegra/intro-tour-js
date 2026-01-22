/**
 * CRUD - Gerenciamento de Dados (localStorage)
 * Sistema de Gestao - Demo
 */

// ============================================
// STORAGE KEYS
// ============================================
const STORAGE_KEYS = {
    CATEGORIAS: 'sistema_categorias',
    PRODUTOS: 'sistema_produtos'
};

// ============================================
// DADOS INICIAIS
// ============================================
const CATEGORIAS_INICIAIS = [
    { id: 1, nome: 'Eletronicos', descricao: 'Produtos eletronicos e gadgets', cor: '#3b82f6', ativa: true, produtos: 45 },
    { id: 2, nome: 'Vestuario', descricao: 'Roupas e acessorios', cor: '#22c55e', ativa: true, produtos: 78 },
    { id: 3, nome: 'Alimentos', descricao: 'Produtos alimenticios', cor: '#f97316', ativa: false, produtos: 25 }
];

const PRODUTOS_INICIAIS = [
    { id: 1, nome: 'Smartphone XYZ', descricao: 'Smartphone ultima geracao', preco: 2499.90, estoque: 50, categoriaId: 1, ativo: true },
    { id: 2, nome: 'Notebook Pro', descricao: 'Notebook para trabalho', preco: 4999.90, estoque: 25, categoriaId: 1, ativo: true },
    { id: 3, nome: 'Camiseta Basica', descricao: 'Camiseta 100% algodao', preco: 49.90, estoque: 200, categoriaId: 2, ativo: true },
    { id: 4, nome: 'Calca Jeans', descricao: 'Calca jeans tradicional', preco: 129.90, estoque: 80, categoriaId: 2, ativo: true }
];

// ============================================
// INICIALIZAÇÃO
// ============================================
function initStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIAS)) {
        localStorage.setItem(STORAGE_KEYS.CATEGORIAS, JSON.stringify(CATEGORIAS_INICIAIS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.PRODUTOS)) {
        localStorage.setItem(STORAGE_KEYS.PRODUTOS, JSON.stringify(PRODUTOS_INICIAIS));
    }
}

// Inicializar ao carregar
initStorage();

// ============================================
// CATEGORIAS - CRUD
// ============================================

const Categorias = {
    // Listar todas
    getAll() {
        const data = localStorage.getItem(STORAGE_KEYS.CATEGORIAS);
        return data ? JSON.parse(data) : [];
    },

    // Buscar por ID
    getById(id) {
        const categorias = this.getAll();
        return categorias.find(c => c.id === id);
    },

    // Criar nova
    create(categoria) {
        const categorias = this.getAll();
        const novaCategoria = {
            id: Date.now(),
            nome: categoria.nome,
            descricao: categoria.descricao || '',
            cor: categoria.cor || '#3b82f6',
            ativa: categoria.ativa !== false,
            produtos: 0,
            criadoEm: new Date().toISOString()
        };
        categorias.push(novaCategoria);
        localStorage.setItem(STORAGE_KEYS.CATEGORIAS, JSON.stringify(categorias));
        return novaCategoria;
    },

    // Atualizar
    update(id, dados) {
        const categorias = this.getAll();
        const index = categorias.findIndex(c => c.id === id);
        if (index !== -1) {
            categorias[index] = { ...categorias[index], ...dados };
            localStorage.setItem(STORAGE_KEYS.CATEGORIAS, JSON.stringify(categorias));
            return categorias[index];
        }
        return null;
    },

    // Deletar
    delete(id) {
        const categorias = this.getAll();
        const filtered = categorias.filter(c => c.id !== id);
        localStorage.setItem(STORAGE_KEYS.CATEGORIAS, JSON.stringify(filtered));
        return true;
    },

    // Atualizar contagem de produtos
    updateProductCount(categoriaId, delta) {
        const categoria = this.getById(categoriaId);
        if (categoria) {
            this.update(categoriaId, { produtos: Math.max(0, (categoria.produtos || 0) + delta) });
        }
    }
};

// ============================================
// PRODUTOS - CRUD
// ============================================

const Produtos = {
    // Listar todos
    getAll() {
        const data = localStorage.getItem(STORAGE_KEYS.PRODUTOS);
        return data ? JSON.parse(data) : [];
    },

    // Buscar por ID
    getById(id) {
        const produtos = this.getAll();
        return produtos.find(p => p.id === id);
    },

    // Listar por categoria
    getByCategoria(categoriaId) {
        const produtos = this.getAll();
        return produtos.filter(p => p.categoriaId === categoriaId);
    },

    // Criar novo
    create(produto) {
        const produtos = this.getAll();
        const novoProduto = {
            id: Date.now(),
            nome: produto.nome,
            descricao: produto.descricao || '',
            preco: parseFloat(produto.preco) || 0,
            estoque: parseInt(produto.estoque) || 0,
            categoriaId: parseInt(produto.categoriaId) || null,
            ativo: produto.ativo !== false,
            criadoEm: new Date().toISOString()
        };
        produtos.push(novoProduto);
        localStorage.setItem(STORAGE_KEYS.PRODUTOS, JSON.stringify(produtos));

        // Atualizar contagem na categoria
        if (novoProduto.categoriaId) {
            Categorias.updateProductCount(novoProduto.categoriaId, 1);
        }

        return novoProduto;
    },

    // Atualizar
    update(id, dados) {
        const produtos = this.getAll();
        const index = produtos.findIndex(p => p.id === id);
        if (index !== -1) {
            const produtoAntigo = produtos[index];
            produtos[index] = { ...produtoAntigo, ...dados };
            localStorage.setItem(STORAGE_KEYS.PRODUTOS, JSON.stringify(produtos));

            // Se mudou de categoria, atualizar contagens
            if (dados.categoriaId && dados.categoriaId !== produtoAntigo.categoriaId) {
                Categorias.updateProductCount(produtoAntigo.categoriaId, -1);
                Categorias.updateProductCount(dados.categoriaId, 1);
            }

            return produtos[index];
        }
        return null;
    },

    // Deletar
    delete(id) {
        const produtos = this.getAll();
        const produto = produtos.find(p => p.id === id);
        if (produto && produto.categoriaId) {
            Categorias.updateProductCount(produto.categoriaId, -1);
        }
        const filtered = produtos.filter(p => p.id !== id);
        localStorage.setItem(STORAGE_KEYS.PRODUTOS, JSON.stringify(filtered));
        return true;
    }
};

// ============================================
// UI - RENDERIZAÇÃO DE CATEGORIAS
// ============================================

function renderCategoriasTable() {
    const tbody = document.querySelector('#lista-categorias tbody');
    if (!tbody) return;

    const categorias = Categorias.getAll();

    if (categorias.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 2rem; color: #666;">
                    Nenhuma categoria cadastrada
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = categorias.map(cat => `
        <tr data-id="${cat.id}">
            <td><span class="color-badge" style="background: ${cat.cor};"></span></td>
            <td>${cat.nome}</td>
            <td>${cat.descricao || '-'}</td>
            <td>${cat.produtos || 0}</td>
            <td>
                <span class="badge ${cat.ativa ? 'badge-success' : 'badge-warning'}">
                    ${cat.ativa ? 'Ativa' : 'Inativa'}
                </span>
            </td>
            <td class="actions">
                <button class="btn btn-icon btn-secondary" onclick="editCategoria(${cat.id})">&#9998;</button>
                <button class="btn btn-icon btn-danger" onclick="deleteCategoria(${cat.id})">&#128465;</button>
            </td>
        </tr>
    `).join('');
}

function setupCategoriaForm() {
    const form = document.getElementById('categoria-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const nome = document.getElementById('categoria-nome').value.trim();
        const descricao = document.getElementById('categoria-descricao')?.value.trim() || '';
        const ativa = document.getElementById('categoria-ativa')?.checked !== false;
        const corElement = document.querySelector('.color-option.selected');
        const cor = corElement?.dataset.color || '#3b82f6';

        if (!nome) {
            showToast('Digite o nome da categoria', 'error');
            return;
        }

        const novaCategoria = Categorias.create({ nome, descricao, cor, ativa });

        // Limpar formulário
        form.reset();
        document.querySelectorAll('.color-option').forEach((opt, i) => {
            opt.classList.toggle('selected', i === 0);
        });

        // Atualizar tabela
        renderCategoriasTable();

        // Mostrar feedback
        showToast(`Categoria "${novaCategoria.nome}" criada com sucesso!`, 'success');

        // Disparar evento customizado para o tour
        window.dispatchEvent(new CustomEvent('categoria-created', { detail: novaCategoria }));
    });
}

function editCategoria(id) {
    const categoria = Categorias.getById(id);
    if (!categoria) return;

    // Preencher formulário
    document.getElementById('categoria-nome').value = categoria.nome;
    const descEl = document.getElementById('categoria-descricao');
    if (descEl) descEl.value = categoria.descricao || '';
    const ativaEl = document.getElementById('categoria-ativa');
    if (ativaEl) ativaEl.checked = categoria.ativa;

    // Selecionar cor
    document.querySelectorAll('.color-option').forEach(opt => {
        opt.classList.toggle('selected', opt.dataset.color === categoria.cor);
    });

    // Mudar botão para "Atualizar"
    const submitBtn = document.querySelector('#categoria-form .btn-primary');
    if (submitBtn) {
        submitBtn.textContent = 'Atualizar Categoria';
        submitBtn.dataset.editId = id;
    }

    // Scroll para o formulário
    document.getElementById('form-nova-categoria')?.scrollIntoView({ behavior: 'smooth' });
}

function deleteCategoria(id) {
    const categoria = Categorias.getById(id);
    if (!categoria) return;

    if (confirm(`Tem certeza que deseja excluir a categoria "${categoria.nome}"?`)) {
        Categorias.delete(id);
        renderCategoriasTable();
        showToast(`Categoria "${categoria.nome}" excluída`, 'success');
    }
}

// ============================================
// UI - RENDERIZAÇÃO DE PRODUTOS
// ============================================

function renderProdutosTable() {
    const tbody = document.querySelector('#lista-produtos tbody');
    if (!tbody) return;

    const produtos = Produtos.getAll();
    const categorias = Categorias.getAll();

    if (produtos.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 2rem; color: #666;">
                    Nenhum produto cadastrado
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = produtos.map(prod => {
        const categoria = categorias.find(c => c.id === prod.categoriaId);
        return `
            <tr data-id="${prod.id}">
                <td>${prod.nome}</td>
                <td>
                    ${categoria ? `
                        <span class="badge" style="background: ${categoria.cor}20; color: ${categoria.cor}; border: 1px solid ${categoria.cor};">
                            ${categoria.nome}
                        </span>
                    ` : '-'}
                </td>
                <td>R$ ${prod.preco.toFixed(2)}</td>
                <td>${prod.estoque}</td>
                <td>
                    <span class="badge ${prod.ativo ? 'badge-success' : 'badge-warning'}">
                        ${prod.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                </td>
                <td class="actions">
                    <button class="btn btn-icon btn-secondary" onclick="editProduto(${prod.id})">&#9998;</button>
                    <button class="btn btn-icon btn-danger" onclick="deleteProduto(${prod.id})">&#128465;</button>
                </td>
            </tr>
        `;
    }).join('');
}

function populateCategoriaSelect() {
    const select = document.getElementById('produto-categoria');
    if (!select) return;

    const categorias = Categorias.getAll().filter(c => c.ativa);

    select.innerHTML = `
        <option value="">Selecione uma categoria</option>
        ${categorias.map(cat => `
            <option value="${cat.id}">${cat.nome}</option>
        `).join('')}
    `;
}

function setupProdutoForm() {
    const form = document.getElementById('produto-form');
    if (!form) return;

    // Popular select de categorias
    populateCategoriaSelect();

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const nome = document.getElementById('produto-nome').value.trim();
        const descricao = document.getElementById('produto-descricao')?.value.trim() || '';
        const preco = document.getElementById('produto-preco').value;
        const estoque = document.getElementById('produto-estoque')?.value || 0;
        const categoriaId = document.getElementById('produto-categoria').value;
        const ativo = document.getElementById('produto-ativo')?.checked !== false;

        if (!nome) {
            showToast('Digite o nome do produto', 'error');
            return;
        }

        if (!preco || parseFloat(preco) <= 0) {
            showToast('Digite um preco valido', 'error');
            return;
        }

        if (!categoriaId) {
            showToast('Selecione uma categoria', 'error');
            return;
        }

        const novoProduto = Produtos.create({
            nome,
            descricao,
            preco: parseFloat(preco),
            estoque: parseInt(estoque),
            categoriaId: parseInt(categoriaId),
            ativo
        });

        // Limpar formulário
        form.reset();

        // Atualizar tabela
        renderProdutosTable();

        // Mostrar feedback
        showToast(`Produto "${novoProduto.nome}" cadastrado com sucesso!`, 'success');

        // Disparar evento customizado para o tour
        window.dispatchEvent(new CustomEvent('produto-created', { detail: novoProduto }));
    });
}

function editProduto(id) {
    const produto = Produtos.getById(id);
    if (!produto) return;

    document.getElementById('produto-nome').value = produto.nome;
    const descEl = document.getElementById('produto-descricao');
    if (descEl) descEl.value = produto.descricao || '';
    document.getElementById('produto-preco').value = produto.preco;
    const estoqueEl = document.getElementById('produto-estoque');
    if (estoqueEl) estoqueEl.value = produto.estoque;
    document.getElementById('produto-categoria').value = produto.categoriaId;
    const ativoEl = document.getElementById('produto-ativo');
    if (ativoEl) ativoEl.checked = produto.ativo;

    const submitBtn = document.querySelector('#produto-form .btn-primary');
    if (submitBtn) {
        submitBtn.textContent = 'Atualizar Produto';
        submitBtn.dataset.editId = id;
    }

    document.getElementById('form-novo-produto')?.scrollIntoView({ behavior: 'smooth' });
}

function deleteProduto(id) {
    const produto = Produtos.getById(id);
    if (!produto) return;

    if (confirm(`Tem certeza que deseja excluir o produto "${produto.nome}"?`)) {
        Produtos.delete(id);
        renderProdutosTable();
        showToast(`Produto "${produto.nome}" excluído`, 'success');
    }
}

// ============================================
// TOAST NOTIFICATIONS
// ============================================

function showToast(message, type = 'info') {
    // Remover toast anterior
    const existing = document.querySelector('.crud-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `crud-toast crud-toast-${type}`;

    const colors = {
        success: { bg: '#22c55e', icon: '&#10004;' },
        error: { bg: '#ef4444', icon: '&#10006;' },
        info: { bg: '#3b82f6', icon: '&#8505;' }
    };

    const { bg, icon } = colors[type] || colors.info;

    toast.innerHTML = `<span>${icon}</span> ${message}`;
    toast.style.cssText = `
        position: fixed;
        bottom: 80px;
        right: 20px;
        background: ${bg};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        font-weight: 500;
        z-index: 99999;
        animation: slideInRight 0.3s ease;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============================================
// INICIALIZAÇÃO DA PÁGINA
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Categorias
    if (document.getElementById('lista-categorias')) {
        renderCategoriasTable();
        setupCategoriaForm();
        setupColorPicker();
    }

    // Produtos
    if (document.getElementById('lista-produtos')) {
        renderProdutosTable();
        setupProdutoForm();
    }
});

// Setup para seletor de cores
function setupColorPicker() {
    const colorOptions = document.querySelectorAll('.color-option');
    colorOptions.forEach(option => {
        option.addEventListener('click', () => {
            colorOptions.forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');

            // Disparar evento para o tour
            window.dispatchEvent(new CustomEvent('color-selected', { detail: option.dataset.color }));
        });
    });
}

// Adicionar estilos de animação
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    .color-badge {
        display: inline-block;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 2px solid rgba(0,0,0,0.1);
    }
`;
document.head.appendChild(style);

// Exportar para uso global
window.Categorias = Categorias;
window.Produtos = Produtos;
window.renderCategoriasTable = renderCategoriasTable;
window.renderProdutosTable = renderProdutosTable;
window.editCategoria = editCategoria;
window.deleteCategoria = deleteCategoria;
window.editProduto = editProduto;
window.deleteProduto = deleteProduto;
window.showToast = showToast;
