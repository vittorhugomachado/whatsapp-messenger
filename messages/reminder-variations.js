export const REMINDERS_VARIATIONS = [
  (nomeCliente, horario, barbearia) => `✂️ *${barbearia} - LEMBRETE* ✂️

Olá ${nomeCliente}!

Seu agendamento está marcado para as *${horario}*.

📍 Endereço: Rua das Barbearias, 123

Confirme sua presença respondendo OK.

*Nos vemos lá!*`,

  (nomeCliente, horario, barbearia) => `✂️ *${barbearia}* ✂️

Oi ${nomeCliente}, tudo bem?

Lembrando que você tem horário marcado às *${horario}*.

📍 Nosso endereço: Rua das Barbearias, 123

Por favor, confirme se virá respondendo OK.

Aguardamos você! ✨`,

  (nomeCliente, horario, barbearia) => `📅 *${barbearia} - AGENDAMENTO* 📅

${nomeCliente}, seu horário está agendado para *${horario}*.

📍 Local: Rua das Barbearias, 123

Responda OK para confirmar sua presença.

Cancele com antecedência se precisar.

*Até lá!* ✂️`,

  (nomeCliente, horario, barbearia) => `✂️ *${barbearia}* ✂️

Olá ${nomeCliente}!

⚠️ **LEMBRETE IMPORTANTE**

Seu agendamento é às *${horario}*.

📍 Endereço: Rua das Barbearias, 123

Confirme presença com OK.

*Nos vemos em breve!*`,

  (nomeCliente, horario, barbearia) => `🔔 *${barbearia} - LEMBREte* 🔔

${nomeCliente}, seu horário está chegando!

⏰ *${horario}*

📍 Rua das Barbearias, 123

Confirme sua presença respondendo OK.

⚠️ Confirme presença com OK.

*Equipe ${barbearia}*`,

  (nomeCliente, horario, barbearia) => `✂️ *${barbearia}* ✂️

Ei ${nomeCliente}!

Seu agendamento de hoje é às *${horario}*.

📍 Rua das Barbearias, 123

Por favor, confirme sua presença respondendo OK.

Qualquer imprevisto, avise com antecedência.

*Te esperamos!*`,

  (nomeCliente, horario, barbearia) => `📌 *${barbearia} - RECORDAÇÃO* 📌

Olá ${nomeCliente}!

Você tem um agendamento marcado para *${horario}*.

📍 Onde? Rua das Barbearias, 123

Responda OK para confirmar.

*Sua presença é importante para nós!* ✂️`,
];