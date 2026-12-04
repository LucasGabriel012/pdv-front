// Produtos fictícios. Os preços são armazenados em centavos.
const produtos = [
  { id: 1, nome: 'Refrigerante 350 ml', categoria: 'Bebidas', preco: 500, estoque: 48, icone: '🥤' },
  { id: 2, nome: 'Salgadinho 100 g', categoria: 'Alimentos', preco: 450, estoque: 32, icone: '🍿' },
  { id: 3, nome: 'Água mineral 500 ml', categoria: 'Bebidas', preco: 250, estoque: 60, icone: '💧' },
  { id: 4, nome: 'Chocolate 90 g', categoria: 'Alimentos', preco: 690, estoque: 28, icone: '🍫' },
  { id: 5, nome: 'Leite integral 1 L', categoria: 'Alimentos', preco: 499, estoque: 40, icone: '🥛' },
  { id: 6, nome: 'Pão de forma 500 g', categoria: 'Alimentos', preco: 750, estoque: 18, icone: '🍞' }
];
let carrinho = [];
let categoria = 'Todos';
let pagamento = 'Dinheiro';
const moeda = valor => (valor / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function mostrarProdutos() {
  const busca = document.getElementById('busca').value.toLowerCase();
  const lista = produtos.filter(p => (categoria === 'Todos' || p.categoria === categoria) && (p.nome.toLowerCase().includes(busca) || String(p.id).includes(busca)));
  document.getElementById('produtos').innerHTML = lista.map(p => {
    const item = carrinho.find(i => i.id === p.id);
    const disponivel = p.estoque - (item ? item.quantidade : 0);
    return `<article class="produto"><div class="figura">${p.icone}</div><h3>${p.nome}</h3><strong>${moeda(p.preco)}</strong><div class="estoque">${disponivel} un.<button onclick="adicionar(${p.id})" ${disponivel === 0 ? 'disabled' : ''} aria-label="Adicionar ${p.nome}">+</button></div></article>`;
  }).join('') || '<p>Nenhum produto encontrado.</p>';
}
function adicionar(id) {
  const produto = produtos.find(p => p.id === id);
  const item = carrinho.find(i => i.id === id);
  if (produto.estoque <= (item ? item.quantidade : 0)) return;
  if (item) item.quantidade++;
  else carrinho.push({ ...produto, quantidade: 1 });
  document.getElementById('mensagem').textContent = '';
  atualizar();
}
function remover(id) {
  const item = carrinho.find(i => i.id === id);
  if (!item) return;
  item.quantidade--;
  carrinho = carrinho.filter(i => i.quantidade > 0);
  atualizar();
}
function calcularTotal() {
  return carrinho.reduce((total, item) => total + item.preco * item.quantidade, 0);
}
function atualizar() {
  document.getElementById('itens').innerHTML = carrinho.map(i => `<tr><td><strong>${i.nome}</strong></td><td><button onclick="remover(${i.id})" aria-label="Remover uma unidade">−</button> ${i.quantidade}</td><td>${moeda(i.preco)}</td><td><strong>${moeda(i.preco * i.quantidade)}</strong></td></tr>`).join('') || '<tr><td colspan="4">Nenhum item adicionado.</td></tr>';
  document.getElementById('total').textContent = moeda(calcularTotal());
  document.getElementById('contador').textContent = carrinho.length + ' itens';
  document.getElementById('finalizar').disabled = carrinho.length === 0;
  mostrarProdutos();
}
document.getElementById('busca').addEventListener('input', mostrarProdutos);
document.querySelectorAll('#categorias button').forEach(botao => {
  botao.addEventListener('click', () => {
    categoria = botao.textContent;
    document.querySelector('#categorias .ativo').classList.remove('ativo');
    botao.classList.add('ativo');
    mostrarProdutos();
  });
});
document.querySelectorAll('#pagamentos button').forEach(botao => {
  botao.addEventListener('click', () => {
    pagamento = botao.textContent;
    document.querySelector('#pagamentos .ativo').classList.remove('ativo');
    botao.classList.add('ativo');
  });
});
document.getElementById('finalizar').addEventListener('click', () => {
  if (!carrinho.length) return;
  const total = calcularTotal();
  const cliente = document.getElementById('cliente').value.trim() || 'Consumidor final';
  if (!confirm(`Finalizar venda de ${moeda(total)} em ${pagamento}?`)) return;
  carrinho.forEach(item => { produtos.find(p => p.id === item.id).estoque -= item.quantidade; });
  carrinho = [];
  document.getElementById('cliente').value = '';
  atualizar();
  document.getElementById('mensagem').textContent = `Venda simulada com sucesso! ${cliente} — ${moeda(total)} — ${pagamento}.`;
});
atualizar();