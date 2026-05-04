export class QueueWorker {
  constructor(intervalMinutes, callbackBuscarAgendamentos) {
    this.intervalMs = intervalMinutes * 60 * 1000
    this.callback = callbackBuscarAgendamentos
    this.interval = null
    this.enviados = new Set()
  }

  start() {
    console.log(`📋 QueueWorker iniciado (a cada ${this.intervalMs / 60000} min)`)
    this.run()
    this.interval = setInterval(() => this.run(), this.intervalMs)
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval)
      this.interval = null
      console.log('🛑 QueueWorker parado')
    }
  }

  async run() {
    console.log('\n🔄 Verificando fila de agendamentos...')
    
    try {
      const agendamentos = await this.callback()
      
      if (!agendamentos?.length) {
        console.log('Nenhum agendamento pendente')
        return
      }

      for (const item of agendamentos) {
        const key = `${item.numero}_${item.horario}`
        
        if (!this.enviados.has(key)) {
          console.log(`➡️ Processando: ${item.nome} às ${item.horario}`)
          this.enviados.add(key)
        }
      }
    } catch (error) {
      console.error('Erro no QueueWorker:', error.message)
    }
  }
}

export default QueueWorker