import {Plano, CaixaParquimetro} from "./classes.js";
import {formatarMoeda, formatarTempo} from "./utils.js";

// Definição dos planos idênticos aos botões do HTML
const listaPlanos = [
    new Plano('Básico', 1.00, 30 ),
    new Plano('Médio', 1.75, 60),
    new Plano('Completo', 3.00, 120)
];

const caixa = new CaixaParquimetro(listaPlanos);

// Seleção de elementos do DOM - referências
// (IDs exatamente iguais aos do index.html)
const displayTempo = document.querySelector('.display-tempo');
const displaySaldo = document.getElementById('saldo-atual');
const inputInserirSaldo = document.getElementById('inserirSaldo');
const btnAdicionarSaldo = document.getElementById('btnAdicionarSaldo');

const botoesPlanos = document.querySelectorAll('#planos button');
const inputCalcularPlano = document.getElementById('calcularPlano');
const btnCalcularPlano = document.getElementById('btnCalcularPlano')

const textoCredito = document.getElementById('credito');
const textoTroco = document.getElementById('troco');

// Atualiza todos os textos da interface dinamicamente (na tela)
    const atualizarInterface = (totalPago = 0) => {
        displaySaldo.textContent = formatarMoeda(caixa.saldo);
        displayTempo.textContent = formatarTempo(caixa.segundosRestantes);
        textoCredito.textContent = `Total pago: ${formatarMoeda(totalPago)}`;
        textoTroco.textContent = `Troco: ${formatarMoeda(caixa.ultimoTroco)}`;
    };

    // Evento 1: Adicionar Saldo
    btnAdicionarSaldo.addEventListener('click', () => {
        const valor = parseFloat(inputInserirSaldo.value);
        const resultado = caixa.adicionarSaldo(valor);

        if (!resultado.sucesso) {
            alert(resultado.mensagem);
            return;
        }

        console.log('Saldo atualizado: ', resultado);
        inputInserirSaldo.value = '';
        atualizarInterface()
    });

    // Evento 2: Clicar em um dos cartões de Plano preenche automaticamente o valor desejado
    botoesPlanos.forEach((botao) => {
        botao.addEventListener('click', () => {
            inputCalcularPlano.value = botao.dataset.valor;
        });
    });

    // Evento 3: Calcular Plano / Pagamento
    btnCalcularPlano.addEventListener('click', () => {
        const valorDesejado = parseFloat(inputCalcularPlano.value);
        const resultado = caixa.processarPagamento(valorDesejado);

        if (!resultado.sucesso) {
            alert(resultado.mensagem);
            return;
        }

        console.log('Pagamento processado:', resultado);
        console.log('Histórico de transações:', caixa.transacoes);

        inputCalcularPlano.value = '';
        atualizarInterface(resultado.totalPagoAcumulado);

        // Inicia a contagem regressiva no mostrador
        caixa.iniciarContagemRegressiva((segundosAtuais) => {
            displayTempo.textContent = formatarTempo(segundosAtuais);
        });
    });