// A URL deve apontar para o endereço do seu backend
const API_URL = 'http://localhost:3000/api/produtos'; 

const tbody = document.getElementById('lista-produtos');
const infoPaginacao = document.getElementById('info-paginacao');
const filtroCategoria = document.getElementById('filtro-categoria');
const inputBusca = document.getElementById('busca');

let todosProdutos = [];

const formatarPreco = (valor) => {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

async function carregarProdutos() {
    try {
        // Aqui ele vai bater na sua rota -> controller -> model
        const response = await fetch(API_URL);
        
        if (!response.ok) throw new Error('Erro na requisição');
        
        todosProdutos = await response.json();
        
        renderizarTabela(todosProdutos);
        popularCategorias(todosProdutos);

    } catch (error) {
        console.error("Erro detalhado:", error);
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center; padding: 20px; color: #b91c1c;">
                    Erro ao carregar os produtos. Verifique se o backend está rodando e se o CORS está habilitado.
                </td>
            </tr>`;
        infoPaginacao.textContent = 'Erro na conexão';
    }
}

function renderizarTabela(produtos) {
    tbody.innerHTML = '';

    if (produtos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Nenhum produto encontrado.</td></tr>';
        infoPaginacao.textContent = 'Exibindo 0 produtos';
        return;
    }

    produtos.forEach(produto => {
        let statusClass = 'status-ativo';
        let statusText = 'Ativo';

        if (!produto.ativo || produto.estoque === 0) {
            statusClass = 'status-indisponivel';
            statusText = 'Indisponível';
        } else if (produto.estoque <= 5) {
            statusClass = 'status-baixo';
            statusText = 'Estoque baixo';
        }

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div class="product-cell">
                    <div class="product-img"></div>
                    <div class="product-details">
                        <span class="name">${produto.nome}</span>
                        <span class="code">P00${produto.id} | ${produto.categoria}</span>
                    </div>
                </div>
            </td>
            <td class="price">${formatarPreco(produto.preco)}</td>
            <td class="stock">${produto.estoque}</td>
            <td><span class="badge ${statusClass}">${statusText}</span></td>
            <td>
                <div class="actions">
                    <button class="btn-action btn-view">Ver</button>
                    <button class="btn-action btn-edit">Editar</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });

    infoPaginacao.textContent = `Exibindo ${produtos.length} produtos`;
}

function popularCategorias(produtos) {
    // Limpa as opções antigas (menos a primeira "Todas")
    filtroCategoria.innerHTML = '<option value="">Todas as categorias</option>';
    
    const categorias = [...new Set(produtos.map(p => p.categoria))];
    categorias.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        filtroCategoria.appendChild(option);
    });
}

function aplicarFiltros() {
    const termo = inputBusca.value.toLowerCase();
    const categoriaSelecionada = filtroCategoria.value;

    const filtrados = todosProdutos.filter(p => {
        const matchNome = p.nome.toLowerCase().includes(termo);
        const matchCategoria = categoriaSelecionada === '' || p.categoria === categoriaSelecionada;
        return matchNome && matchCategoria;
    });

    renderizarTabela(filtrados);
}

inputBusca.addEventListener('input', aplicarFiltros);
filtroCategoria.addEventListener('change', aplicarFiltros);

document.addEventListener('DOMContentLoaded', carregarProdutos);