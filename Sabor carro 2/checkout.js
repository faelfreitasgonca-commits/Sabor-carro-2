// Variáveis globais
let carrinho = [];

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    carregarCarrinho();
    renderizarProdutos();
    calcularTotais();
    initEventListeners();
});

// ✅ Carregar carrinho do localStorage (ALINHADO)
function carregarCarrinho() {
    const carrinhoSalvo = localStorage.getItem('cart');
    carrinho = carrinhoSalvo ? JSON.parse(carrinhoSalvo) : [];

    if (carrinho.length === 0) {
        alert('Seu carrinho está vazio!');
        window.location.href = 'carrinho.html';
    }
}

// Renderizar produtos no resumo
function renderizarProdutos() {
    const container = document.getElementById('produtos-lista');
    container.innerHTML = '';

    carrinho.forEach(produto => {
        const div = document.createElement('div');
        div.className = 'produto-item';
        div.innerHTML = `
            <span class="produto-nome">${produto.nome}</span>
            <span class="produto-qtd">x${produto.quantidade}</span>
            <span class="produto-preco">
                R$ ${formatarMoeda(produto.preco * produto.quantidade)}
            </span>
        `;
        container.appendChild(div);
    });
}

// Calcular valores
function calcularSubtotal() {
    return carrinho.reduce(
        (total, produto) => total + (produto.preco * produto.quantidade),
        0
    );
}

function calcularTotais() {
    const subtotal = calcularSubtotal();
    document.getElementById('subtotal').textContent = `R$ ${formatarMoeda(subtotal)}`;
    document.getElementById('frete').textContent = 'A combinar';
    document.getElementById('total').textContent = `R$ ${formatarMoeda(subtotal)}`;
}

function formatarMoeda(valor) {
    return valor.toFixed(2).replace('.', ',');
}

// Eventos
function initEventListeners() {
    document.getElementById('telefone').addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, '');
        v = v.replace(/^(\d{2})(\d)/g, '($1) $2');
        v = v.replace(/(\d)(\d{4})$/, '$1-$2');
        e.target.value = v;
    });

    document.querySelectorAll('input[name="pagamento"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const infoBox = document.getElementById('payment-info');
            const mensagens = {
                pix: 'O pagamento será processado via PIX na próxima etapa.',
                credito: 'O pagamento será processado via CREDITO na próxima etapa.',
                debito: 'O pagamento será processado via DEBITO na próxima etapa.'
            };
            infoBox.textContent = mensagens[e.target.value];
            infoBox.classList.add('show');
        });
    });

    document
        .getElementById('checkout-form')
        .addEventListener('submit', finalizarPedido);
}

// Finalizar pedido
function finalizarPedido(e) {
    e.preventDefault();

    const pagamento = document.querySelector('input[name="pagamento"]:checked');
    if (!pagamento) {
        alert('Selecione um método de pagamento');
        return;
    }

    const dados = {
        nome: document.getElementById('nome').value,
        email: document.getElementById('email').value,
        telefone: document.getElementById('telefone').value,
        endereco: {
            endereco: document.getElementById('endereco').value,
            numero: document.getElementById('numero').value,
            complemento: document.getElementById('complemento').value,
            bairro: document.getElementById('bairro').value,
            cidade: document.getElementById('cidade').value,
            estado: document.getElementById('estado').value
        },
        pagamento: pagamento.value,
        produtos: carrinho,
        total: calcularSubtotal()
    };

    processarPedido(dados);
}

// Processar pedido
function processarPedido(dados) {
    const btn = document.querySelector('.btn-finalizar');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processando...';
    btn.disabled = true;

    setTimeout(() => {
        const numero = Math.floor(Math.random() * 900000) + 100000;

        alert(
            `✅ Pedido #${numero} confirmado!\n\n` +
            `💰 Total: R$ ${formatarMoeda(dados.total)}\n` +
            `💳 Pagamento: ${dados.pagamento.toUpperCase()}\n` +
            `🚚 Frete a combinar`
        );

        // Histórico
        const historico = JSON.parse(
            localStorage.getItem('historicoPedidos') || '[]'
        );
        historico.push({ numero, ...dados, data: new Date().toISOString() });
        localStorage.setItem('historicoPedidos', JSON.stringify(historico));

        // ✅ Limpar carrinho corretamente
        localStorage.removeItem('cart');
        window.location.href = 'index.html';
    }, 2000);
}
