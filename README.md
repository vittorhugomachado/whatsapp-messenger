# Virtual Barber - Módulo WhatsApp

Módulo de automação WhatsApp usando Baileys para o Virtual Barber.

## Instalação

```bash
cd whatsapp-module
npm install
```

## Uso no seu Backend

```javascript
import whatsapp from './whatsapp-module/index.js'

// initializeao subir o servidor
await whatsapp.initialize()

// Enviar código de autenticação (6 dígitos)
await whatsapp.enviarAutenticacao('5511999999999', '123456')

// Enviar confirmação de sucesso
await whatsapp.sendConfirmation('5511999999999', true)

// Enviar confirmação de erro
await whatsapp.sendConfirmation('5511999999999', false)

// Enviar lembrete de agendamento
await whatsapp.sendReminder('5511999999999', 'João', '14:30')

// Iniciar worker de lembretes (a cada X minutos)
whatsapp.iniciarWorkerLembretes(10, async () => {
  // Retorna array de { numero, nome, horario }
  return await buscarAgendamentosProximos()
})

// Verificar status
const status = whatsapp.getStatusNumbers()
```

## Configuração

Os números estão configurados em `whatsapp-client.js`:
- Número 1 (principal): 5511999999991
- Número 2 (fallback): 5511999999992

As sessões são salvas em `./sessions/numero1/` e `./sessions/numero2/`.

## Primeira Execução

Na primeira vez que executar, será exibido o QR Code no terminal para escanear com o WhatsApp. Após escanear, a sessão será persistida e não será necessário escanear novamente.

## Funções Exportadas

| Função | Descrição |
|--------|------------|
| `initialize()` | Inicializa as duas sessões |
| `enviarAutenticacao(numero, codigo)` | Envia código de 6 dígitos |
| `sendConfirmation(numero, success)` | Envia sucesso ou erro |
| `sendReminder(numero, nome, horario)` | Envia lembrete de agendamento |
| `iniciarWorkerLembretes(minutos, callback)` | Inicia worker de lembretes |
| `getStatusNumbers()` | Retorna status dos números |
| `forceChangeNumber()` | Reset forçagem de número |