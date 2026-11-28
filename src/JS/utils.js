// Função pura para formatar moeda em Real (R$ 0,00)
export const formatarMoeda = (valor) => {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    })
};

// Função pura para formatar minutos no padrão HH:MM:SS (ex: 30 -> 00:30:00)
export const formatarTempo = (segundosTotais) => {
    const horas = Math.floor(segundosTotais/ 3600);
    const minutos = Math.floor((segundosTotais % 3600) / 60);
    const segundos = segundosTotais % 60;

    const pad = (num) => String(num).padStart(2, '0');
    return `${pad(horas)}:${pad(minutos)}:${pad(segundos)}`;
};

// Função pura com find() para encontrar o plano compatível com o valor informado
export const encontrarPlanoPorValor = (valor, listaPlanos) => {
    // Ordena do maior para o menor sem mutar o array original
    const planosOrdenados = [...listaPlanos].sort((a, b) => b.preco - a.preco);
    return planosOrdenados.find((plano) => valor >= plano.preco) || null;
};

// Função pura para calcular o troco
export const calcularTroco = (valorPago, precoPlano) => {
    return Number ((valorPago - precoPlano).toFixed(2))
};

// Função pura usando map() e reduce() para somar todo_ o histórico de pagamentos
export const calcularTotalPagoHistorico = (transacoes) => {
    const valores = transacoes.map((item) => item.valorCobrado);
    const soma = valores.reduce((acc, atual) => acc + atual, 0);
    return Number(soma.toFixed(2))
};

// Gera um alerta sonoro (bipe duplo) usando a Web Audio API nativa do navegador
export const tocarAlertaSonoro = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const contexto = new AudioCtx();
    const agora = contexto.currentTime;

    [0, 0.25].forEach((atraso) => {
        const oscilador = contexto.createOscillator();
        const ganho = contexto.createGain();

        oscilador.type = 'sine';
        oscilador.frequency.setValueAtTime(880, agora + atraso); // Nota Lá (880 Hz)
        ganho.gain.setValueAtTime(0.2, agora + atraso);
        ganho.gain.exponentialRampToValueAtTime(0.001, agora + atraso + 0.18);

        oscilador.connect(ganho);
        ganho.connect(contexto.destination);

        oscilador.start(agora + atraso);
        oscilador.stop(agora + atraso + 0.18);
    });
};

