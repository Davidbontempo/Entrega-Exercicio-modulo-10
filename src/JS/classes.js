import {
    encontrarPlanoPorValor,
    calcularTroco,
    calcularTotalPagoHistorico
}  from './utils.js'; //(módulos ES nativos no navegador exigem .js).


export class Plano {
    constructor(nome, preco, minutos) {
        this.nome = nome;
        this.preco = preco;
        this.minutos = minutos;
    }
}

export class CaixaParquimetro {
    constructor(planos) {
        this.planos = planos;
        this.saldo = 0;
        this.segundosRestantes = 0; // Controla o cronômetro em segundos
        this.ultimoTroco = 0;
        this.transacoes = [];
    }

    // Método_ para adicionar saldo à conta.
    adicionarSaldo(valor) {
        if (isNaN(valor) || valor <= 0) {
            return {
                sucesso: false,
                mensagem: 'Insira um valor válido para adicionar saldo.'
            };
        }

            this.saldo = Number((this.saldo + valor).toFixed(2));
            return {sucesso: true, saldoAtual: this.saldo};
    }

    // Método_ para processar pagamentos
    processarPagamento(valorInformado) {
    // Se o usuário não digitar valor no campo de pagamento, tenta usar o saldo disponível
    const valorParaCalculo = !isNaN(valorInformado) && valorInformado > 0
        ? valorInformado
        : this.saldo;

    if (valorParaCalculo < 1.0) {
        return {
            sucesso: false,
            mensagem: 'Valor insuficiente! O plano mínimo custa R$ 1,00.'
        };
    }

        // Se o usuário digitou um valor maior que o saldo disponível (quando há saldo controlado)
        if (!isNaN(valorInformado) && valorInformado > 0 && this.saldo > 0 && valorInformado > this.saldo) {
            return {
                sucesso: false,
                mensagem: 'Saldo insuficiente para o valor desejado.'
            };
        }

        const planoEscolhido = encontrarPlanoPorValor(valorParaCalculo, this.planos)

        if (!planoEscolhido) {
            return {
                sucesso: false,
                mensagem: 'Nenhum plano encontrado para esse valor.'
            };
        }

        const troco = calcularTroco(valorParaCalculo, planoEscolhido.preco);

        // Converte os minutos do plano em segundos e respeita o limite máximo de 7200s (120 min)
        const segundosAdicionados = planoEscolhido.minutos * 60;
        this.segundosRestantes = Math.min(this.segundosRestantes + segundosAdicionados, 7200);
        this.ultimoTroco = troco;

        // Atualiza o saldo caso o usuário tenha utilizado o saldo da conta
        if (this.saldo >= valorParaCalculo) {
            this.saldo = Number((this.saldo - valorParaCalculo).toFixed(2));
        }

        // Registra o plano escolhido
        const registro = {
            plano: planoEscolhido.nome,
            valorCobrado: planoEscolhido.preco,
            minutosAdicionados: planoEscolhido.minutos,
            troco
        };

        this.transacoes = [...this.transacoes, registro];

        return {
            sucesso: true,
            registro,
            totalPagoAcumulado: calcularTotalPagoHistorico(this.transacoes),
            tempoTotal: this.segundosRestantes,
            troco: this.ultimoTroco,
            saldoRestante: this.saldo
        };
    }

    // Inicia ou mantém o cronômetro regredindo a cada 1 segundo
    iniciarContagemRegressiva(aoAtualizarTempo, aoFinalizar) {
        if (this.intervaloId) {
            clearInterval(this.intervaloId);
        } // Evita criar múltiplos timers ao mesmo tempo

        this.intervaloId = setInterval(() => {
            if (this.segundosRestantes > 0) {
                this.segundosRestantes -= 1;
                aoAtualizarTempo(this.segundosRestantes);

                // Dispara o alerta exatamente no segundo em que o relógio zera
                if (this.segundosRestantes === 0 && typeof aoFinalizar === 'function') {
                    clearInterval(this.intervaloId);
                    this.intervaloId = null;
                    aoFinalizar();
                }
            } else {
                clearInterval(this.intervaloId);
                this.intervaloId = null;
            }
        }, 1000); // <-- TEM QUE SER 1000 (1 segundo)
    }
}