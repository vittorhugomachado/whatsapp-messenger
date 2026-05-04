// schedule-manager.js
// Gerencia qual número está ativo baseado no horário

const NUMERO_1 = '5511999999991'  // Diurno: 08:01 às 22:00
const NUMERO_2 = '5511999999992'  // Noturno: 22:01 às 08:00

// Função que retorna qual número DEVE estar ativo neste momento
export const getNumeroAtivoPorHorario = () => {
  const agora = new Date()
  const hora = agora.getHours()
  const minutos = agora.getMinutes()
  const horaDecimal = hora + minutos / 60
  
  // Horário diurno: 08:01 até 22:00
  if (horaDecimal >= 8.0167 && horaDecimal < 22) {
    return NUMERO_1
  }
  
  // Horário noturno: 22:00 até 08:00
  return NUMERO_2
}

// Verifica se deve trocar de número agora
export const verificarTrocaHorario = (numeroAtual) => {
  const numeroDesejado = getNumeroAtivoPorHorario()
  
  if (numeroAtual !== numeroDesejado) {
    console.log(`🔄 Trocando de número: ${numeroAtual} → ${numeroDesejado} (mudança de turno)`)
    return { deveTrocar: true, novoNumero: numeroDesejado }
  }
  
  return { deveTrocar: false, novoNumero: numeroAtual }
}

// Agenda a verificação de troca para o próximo horário de mudança
export const agendarProximaTroca = (callback) => {
  const agora = new Date()
  let proximaMudanca
  
  // Próxima mudança: 08:01 ou 22:00
  if (agora.getHours() < 8 || (agora.getHours() === 8 && agora.getMinutes() < 1)) {
    proximaMudanca = new Date(agora)
    proximaMudanca.setHours(8, 1, 0, 0)
  } else if (agora.getHours() < 22) {
    proximaMudanca = new Date(agora)
    proximaMudanca.setHours(22, 0, 0, 0)
  } else {
    proximaMudanca = new Date(agora)
    proximaMudanca.setDate(proximaMudanca.getDate() + 1)
    proximaMudanca.setHours(8, 1, 0, 0)
  }
  
  const tempoAteProxima = proximaMudanca.getTime() - agora.getTime()
  console.log(`⏰ Próxima troca de turno em ${Math.round(tempoAteProxima / 60000)} minutos`)
  
  setTimeout(callback, tempoAteProxima)
}

export default {
  getNumeroAtivoPorHorario,
  verificarTrocaHorario,
  agendarProximaTroca
}