/**
 * EXEMPLO DE USO DO MÓDULO
 * 
 * Seu backend pode importar e usar assim:
 */

import whatsapp from './index.js'

// 1. initializeao subir o servidor
await whatsapp.initialize()

// 2. Enviar código de autenticação
const resultadoAuth = await whatsapp.enviarAutenticacao('5511999999999', '123456')
console.log('Auth:', resultadoAuth)

// 3. Enviar confirmação de sucesso
const resultadoConfirm = await whatsapp.sendConfirmation('5511999999999', true)
console.log('Confirm:', resultadoConfirm)

// 4. Enviar confirmação de erro
const resultadoErro = await whatsapp.sendConfirmation('5511999999999', false)
console.log('Erro:', resultadoErro)

// 5. Enviar lembrete
const resultadoLembrete = await whatsapp.sendReminder('5511999999999', 'João', '14:30')
console.log('Lembrete:', resultadoLembrete)

// 6. Iniciar worker de lembretes
whatsapp.iniciarWorkerLembretes(10, async () => {
  // Seu código que busca agendamentos no banco
  return [
    { numero: '5511999999999', nome: 'João', horario: '14:30' },
    { numero: '5511888888888', nome: 'Maria', horario: '15:00' }
  ]
})

// 7. Verificar status dos números
const status = whatsapp.getStatusNumbers()
console.log('Status:', status)

// 8. Forçar troca de número em emergência
whatsapp.forceChangeNumber()