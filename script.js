
// Selecionando os elementos do HTML

const form = document.getElementById("form-transacao");
const lista = document.getElementById("lista-transacoes");

const saldo = document.getElementById("saldo");
const receitas = document.getElementById("receitas");
const despesas = document.getElementById("despesas");

// Array que armazena as transações

let transacoes = JSON.parse(
    localStorage.getItem("transacoes")
) || [];

function salvarTransacoes() {
    localStorage.setItem(
        "transacoes",
        JSON.stringify(transacoes)
    );
}

// Formatação dos valores em reais

function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// Cadastro de transações

form.addEventListener("submit", function(evento) {

    evento.preventDefault();

    const descricao = document.getElementById("descricao").value.trim();
    const valor = Number(document.getElementById("valor").value);
    const tipo = document.getElementById("tipo").value;
    const categoria = document.getElementById("categoria");
    const data = document.getElementById("data").value;

    // Validação dos dados

    if (!descricao || !Number.isFinite(valor) || valor <= 0) {
        alert("Preencha os dados corretamente!");
        return;
    }

    // Criando uma nova transação

    const transacao = {
        id: crypto.randomUUID(),
        descricao: descricao,
        valor: Math.round(valor * 100),
        tipo: tipo,
        categoria: categoria.options[categoria.selectedIndex].text,
        data: data
    };

    // Adicionando ao array

    transacoes.push(transacao);
    
    salvarTransacoes();
    atualizarTabela();
    atualizarResumo();

    form.reset();
});

// Filtrando as transações

function filtrarTransacoes() {

    const tipo = document.getElementById("filtro-tipo").value;
    const mes = document.getElementById("filtro-mes").value;

    return transacoes.filter(function(transacao) {

        const correspondeTipo =
            tipo === "todos" || transacao.tipo === tipo;

        const correspondeMes =
            mes === "" || transacao.data.startsWith(mes);

        return correspondeTipo && correspondeMes;
    });
}

// Atualizando o histórico

function atualizarTabela() {

    lista.innerHTML = "";

    filtrarTransacoes().forEach(function(transacao) {

        const linha = document.createElement("tr");

        const sinal = transacao.tipo === "receita" ? "+" : "-";

        const classe = transacao.tipo === "receita"
            ? "valor-receita"
            : "valor-despesa";

        const valores = [
            transacao.descricao,
            transacao.categoria,
            transacao.data.split("-").reverse().join("/"),
            sinal + " " + formatarMoeda(transacao.valor / 100)
        ];

        valores.forEach(function(valor, indice) {
            const celula = document.createElement("td");
            celula.textContent = valor;

            if (indice === 3) {
                celula.className = classe;
            }

            linha.appendChild(celula);
        });

        const acoes = document.createElement("td");
        const botao = document.createElement("button");

        botao.textContent = "Excluir";
        botao.className = "btn-excluir";

        botao.addEventListener("click", function() {
            excluirTransacao(transacao.id);
        });

        acoes.appendChild(botao);
        linha.appendChild(acoes);

        lista.appendChild(linha);
    });
}

// Calculando receitas, despesas e saldo

function atualizarResumo() {

    let totalReceitas = 0;
    let totalDespesas = 0;

    transacoes.forEach(function(transacao) {

        if (transacao.tipo === "receita") {
            totalReceitas += transacao.valor;
        } else {
            totalDespesas += transacao.valor;
        }

    });

    const saldoTotal = totalReceitas - totalDespesas;

    receitas.textContent = formatarMoeda(totalReceitas / 100);
    despesas.textContent = formatarMoeda(totalDespesas / 100);
    saldo.textContent = formatarMoeda(saldoTotal / 100);
}

// Excluindo uma transação

// Excluindo uma transação

function excluirTransacao(id) {

    const confirmar = confirm(
        "Tem certeza de que deseja excluir esta transação?"
    );

    if (!confirmar) {
        return;
    }

    transacoes = transacoes.filter(function(transacao) {
        return transacao.id !== id;
    });


}


// Variável que controla o gráfico

let graficoDespesas = null;

// Atualizando o gráfico

function atualizarGrafico() {

    const categorias = {};

    transacoes.forEach(function(transacao) {

        if (transacao.tipo === "despesa") {

            const categoria = transacao.categoria;

            categorias[categoria] =
                (categorias[categoria] || 0)
                + transacao.valor;
        }
    });

    const nomes = Object.keys(categorias);

    const valores = Object.values(categorias)
        .map(valor => valor / 100);

    const canvas = document.getElementById("graficoDespesas");

    // Remove o gráfico anterior

    if (graficoDespesas) {
        graficoDespesas.destroy();
        graficoDespesas = null;
    }

    // Cria um novo gráfico

    graficoDespesas = new Chart(canvas, {

        type: "doughnut",

        data: {
            labels: nomes,
            datasets: [{
                data: valores,
                backgroundColor: [
                    "#7955c7",
                    "#ac91df",
                    "#d2bff0",
                    "#e7c38e",
                    "#82b5a5",
                    "#e79ba5",
                    "#8ba9d4",
                    "#b5a6c8"
                ],
                borderColor: "#ffffff",
                borderWidth: 3,
                hoverOffset: 8
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "65%",

            plugins: {
                legend: {
                    position: "bottom"
                },

                tooltip: {
                    callbacks: {
                        label: function(contexto) {
                            return contexto.label + ": "
                                + formatarMoeda(contexto.raw);
                        }
                    }
                }
            }
        }
    });
}

// Eventos dos filtros

document.getElementById("filtro-tipo")
    .addEventListener("change", atualizarTabela);

document.getElementById("filtro-mes")
    .addEventListener("change", atualizarTabela);

// Limpar filtros

document.getElementById("limpar-filtros")
    .addEventListener("click", function() {

        document.getElementById("filtro-tipo").value = "todos";
        document.getElementById("filtro-mes").value = "";

        atualizarTabela();
    });

    salvarTransacoes();
    atualizarTabela();
    atualizarResumo();
    atualizarGrafico();