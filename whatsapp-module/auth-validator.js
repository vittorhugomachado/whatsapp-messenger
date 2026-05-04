// auth-validator.js
import { createClient } from '@supabase/supabase-js';
// import { enviarMensagem } from './fallback';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export const validarCodigoWhatsApp = async (numero, codigo, socket) => {
  try {
    // Busca código pendente
    const { data, error } = await supabase
      .from('auth_codes')
      .select('*')
      .eq('numero', numero)
      .eq('codigo', codigo)
      .eq('status', 'pending')
      .single();
    
    if (error || !data) {
      // Código inválido
      await socket.sendMessage(`${numero}@s.whatsapp.net`, {
        text: `❌ *CÓDIGO INVÁLIDO* ❌\n\nO código informado está incorreto.\n\nTente novamente ou solicite um novo código no site.`
      });
      return false;
    }
    
    // Verifica expiração
    const expiresAt = new Date(data.expires_at);
    if (expiresAt < new Date()) {
      await socket.sendMessage(`${numero}@s.whatsapp.net`, {
        text: `⏱️ *CÓDIGO EXPIRADO* ⏱️\n\nSeu código expirou.\n\nSolicite um novo código no site.`
      });
      return false;
    }
    
    // Código válido!
    await supabase
      .from('auth_codes')
      .update({ status: 'verified' })
      .eq('id', data.id);
    
    await socket.sendMessage(`${numero}@s.whatsapp.net`, {
      text: `✅ *LOGIN CONFIRMADO!* ✅\n\nAcesse sua conta:\nhttps://barbeariax.com/dashboard\n\nBem-vindo! ✂️`
    });
    
    return true;
  } catch (error) {
    console.error('Erro na validação:', error);
    return false;
  }
};