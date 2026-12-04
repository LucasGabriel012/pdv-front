const API_URL = 'http://localhost:3000/produtos';

// Produtos carregados da API
let produtos = [];
let carrinho = [];
let categoria = 'Todos';
let pagamento = 'Dinheiro';

const moeda = valor =>
  (valor / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });

// Carregar produtos do backend
async function carregarProdutos() {
  const lista = document.getElementById('produtos');

  lista.innerHTML = '<p>Carregando produtos...</p>';

  try {
    const resposta = await fetch(API_URL);

    if (!resposta.ok) {
      throw new Error(`Erro HTTP: ${resposta.status}`);
    }

    const dados = await resposta.json();

    produtos = dados.map(p => ({
      ...p,
      preco: Math.round(Number(p.preco) * 100),
      icone: '📦'
    }));

    atualizar();

  } catch (erro) {
    console.error('Erro ao carregar produtos:', erro);

    lista.innerHTML = `
      <p>Não foi possível carregar os produtos.</p>
      <p>Verifique se o servidor está funcionando.</p>
    `;

    document.getElementById('mensagem').textContent =
      'Falha na conexão com o servidor.';
  }
}

// Exibir produtos
function mostrarProdutos() {
  const busca = document.getElementById('busca').value.toLowerCase();

  const lista = produtos.filter(p =>
    p.ativo &&
    (categoria === 'Todos' || p.categoria === categoria) &&
    (
      p.nome.toLowerCase().includes(busca) ||
      String(p.id).includes(busca)
    )
  );

  document.getElementById('produtos').innerHTML =
    lista.map(p => {
      const item = carrinho.find(i => i.id === p.id);
      const disponivel = p.estoque - (item ? item.quantidade : 0);

      return `
        <article class="produto">
          <div class="figura">${p.icone}</div>
          <h3>${p.nome}</h3>
          <strong>${moeda(p.preco)}</strong>
          <div class="estoque">
            ${disponivel} un.
            <button
              onclick="adicionar(${p.id})"
              ${disponivel <= 0 ? 'disabled' : ''}
              aria-label="Adicionar ${p.nome}"
            >+</button>
          </div>
        </article>
      `;
    }).join('') || '<p>Nenhum produto encontrado.</p>';
}

// Adicionar produto ao carrinho
function adicionar(id) {
  const produto = produtos.find(p => p.id === id);

  if (!produto || !produto.ativo) return;

  const item = carrinho.find(i => i.id === id);

  if (produto.estoque <= (item ? item.quantidade : 0)) return;

  if (item) {
    item.quantidade++;
  } else {
    carrinho.push({ ...produto, quantidade: 1 });
  }

  document.getElementById('mensagem').textContent = '';

  atualizar();
}

// Remover produto do carrinho
function remover(id) {
  const item = carrinho.find(i => i.id === id);

  if (!item) return;

  item.quantidade--;

  carrinho = carrinho.filter(i => i.quantidade > 0);

  atualizar();
}

// Calcular total
function calcularTotal() {
  return carrinho.reduce(
    (total, item) => total + item.preco * item.quantidade,
    0
  );
}

// Atualizar carrinho e produtos
function atualizar() {
  document.getElementById('itens').innerHTML =
    carrinho.map(i => `
      <tr>
        <td><strong>${i.nome}</strong></td>
        <td>
          <button onclick="remover(${i.id})"
            aria-label="Remover uma unidade">−</button>
          ${i.quantidade}
        </td>
        <td>${moeda(i.preco)}</td>
        <td><strong>${moeda(i.preco * i.quantidade)}</strong></td>
      </tr>
    `).join('') || '<tr><td colspan="4">Nenhum item adicionado.</td></tr>';

  document.getElementById('total').textContent =
    moeda(calcularTotal());

  document.getElementById('contador').textContent =
    carrinho.length + ' itens';

  document.getElementById('finalizar').disabled =
    carrinho.length === 0;

  mostrarProdutos();
}

// Pesquisa de produtos
document.getElementById('busca').addEventListener(
  'input',
  mostrarProdutos
);

// Filtros de categoria
document.querySelectorAll('#categorias button').forEach(botao => {
  botao.addEventListener('click', () => {
    categoria = botao.textContent.trim();

    document.querySelector('#categorias .ativo')
      ?.classList.remove('ativo');

    botao.classList.add('ativo');

    mostrarProdutos();
  });
});

// Seleção de pagamento
document.querySelectorAll('#pagamentos button').forEach(botao => {
  botao.addEventListener('click', () => {
    pagamento = botao.textContent.trim();

    document.querySelector('#pagamentos .ativo')
      ?.classList.remove('ativo');

    botao.classList.add('ativo');
  });
});

// Finalização de venda (simulação local)
document.getElementById('finalizar').addEventListener('click', () => {
  if (!carrinho.length) return;

  const total = calcularTotal();

  const cliente =
    document.getElementById('cliente').value.trim() ||
    'Consumidor final';

  if (!confirm(`Finalizar venda de ${moeda(total)} em ${pagamento}?`)) {
    return;
  }

  // Esta alteração é apenas local, não atualiza o backend.
  carrinho.forEach(item => {
    const produto = produtos.find(p => p.id === item.id);

    if (produto) {
      produto.estoque -= item.quantidade;
    }
  });

  carrinho = [];

  document.getElementById('cliente').value = '';

  atualizar();

  document.getElementById('mensagem').textContent =
    `Venda simulada com sucesso! ${cliente} — ${moeda(total)} — ${pagamento}.`;
});

// Inicialização
atualizar();
carregarProdutos();