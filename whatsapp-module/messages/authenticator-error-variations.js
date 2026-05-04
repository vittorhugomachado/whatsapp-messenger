export const AUTHENTICATOR_ERROR_VARIATIONS = [
  (barbearia, url, slug) => `❌ *CÓDIGO INVÁLIDO* ❌

O código informado está incorreto.

Você pode tentar novamente ou solicitar um novo código na página de *${barbearia}*.

🔁 Clique em 'Enviar novo código' no site: ${url}/${slug}`,

  (barbearia, url, slug) => `❌ *FALHA NA VERIFICAÇÃO* ❌

O código que você digitou não confere.

Tente novamente ou peça um novo código no site de *${barbearia}*:
${url}/${slug}`,

  (barbearia, url, slug) => `❌ *CÓDIGO NÃO RECONHECIDO* ❌

Verifique o código e tente outra vez.

Precisa de ajuda? Clique em 'Enviar novo código' na página de *${barbearia}*:
${url}/${slug}

⏱️ Lembre-se: o código expira em 5 minutos.`,
];