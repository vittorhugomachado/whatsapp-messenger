export const AUTHENTICATOR_SUCCESS_VARIATIONS = [
  (barbearia, url, slug) => `✅ *CONTA ATIVADA!* ✅

Parabéns, sua conta foi ativada com sucesso em *${barbearia}*!

Acesse sua área exclusiva:
${url}/${slug}

Agende seus horários e acompanhe seus cortes.`,

  (barbearia, url, slug) => `✅ *ACESSO LIBERADO!* ✅

Sua conta em *${barbearia}* foi ativada com sucesso!

👉 Acesse agora:
${url}/${slug}

Agende seus horários e gerencie seus cortes.`,

  (barbearia, url, slug) => `✅ *TUDO CERTO!* ✅

Cadastro confirmado em *${barbearia}*!

Clique no link para acessar sua conta:
${url}/${slug}

✂️ Agende seu próximo horário!`,
];