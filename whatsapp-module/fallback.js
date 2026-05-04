import { getSocket, isConnected, getStatusNumbers } from "./whatsapp-client.js";
import {
  getNumeroAtivoPorHorario,
} from "./schedule-manager.js";

let numeroAtivoPorHorario = getNumeroAtivoPorHorario();

const NUMERO_1 = "5511999999991";
const NUMERO_2 = "5511999999992";

let forcarNumero = null;

export const atualizarNumeroPorHorario = () => {
  const novoNumero = getNumeroAtivoPorHorario();
  if (novoNumero !== numeroAtivoPorHorario) {
    console.log(
      `🕐 Troca automática de turno: ${numeroAtivoPorHorario} → ${novoNumero}`,
    );
    numeroAtivoPorHorario = novoNumero;
  }
  return numeroAtivoPorHorario;
};

export const setForcarNumero = (numero) => {
  if (numero === NUMERO_1 || numero === NUMERO_2) {
    forcarNumero = numero;
    console.log(`⚠️ Forçado uso do número: ${numero}`);
  }
};

export const forceChangeNumber = () => {
  forcarNumero = null;
  console.log("🔄 Resetado força de número, voltando ao normal");
};

const formatarNumero = (numero) => {
  const numeroLimpo = numero.replace(/\D/g, "");
  if (numeroLimpo.length === 12 && numeroLimpo.startsWith("55")) {
    return numeroLimpo + "@s.whatsapp.net";
  }
  if (numeroLimpo.length === 13 && numeroLimpo.startsWith("55")) {
    return numeroLimpo + "@s.whatsapp.net";
  }
  return numeroLimpo + "@s.whatsapp.net";
};

const tentarEnviar = async (socket, numeroDestino, message) => {
  const jid = formatarNumero(numeroDestino);

  await socket.sendMessage(jid, { text: message });
  return { success: true };
};

export const enviarMensagem = async (numeroDestino, mensagem) => {
  // Atualiza qual número deve estar ativo agora
  atualizarNumeroPorHorario();

  // Se está forçado manualmente, ignora o schedule
  if (forcarNumero) {
    const socket = getSocket(forcarNumero);
    if (socket && isConnected(forcarNumero)) {
      try {
        await tentarEnviar(socket, numeroDestino, mensagem);
        console.log(`[${forcarNumero} - FORÇADO] Mensagem enviada`);
        return { success: true, numeroUsado: forcarNumero };
      } catch (error) {
        console.log(`[${forcarNumero}] Falha forçada, tentando fallback...`);
      }
    }
  }

  // TENTA PRIMEIRO O NÚMERO ATIVO NO HORÁRIO
  if (numeroAtivoPorHorario === NUMERO_1) {
    // Tenta número 1 primeiro (diurno)
    const socket1 = getSocket(NUMERO_1);
    if (socket1 && isConnected(NUMERO_1)) {
      try {
        await tentarEnviar(socket1, numeroDestino, mensagem);
        console.log(
          `[${NUMERO_1} - DIURNO] Mensagem enviada para ${numeroDestino}`,
        );
        return { success: true, numeroUsado: NUMERO_1 };
      } catch (error) {
        console.log(`[${NUMERO_1}] Falha, tentando número noturno...`);
      }
    }
    // Fallback para número 2
    const socket2 = getSocket(NUMERO_2);
    if (socket2 && isConnected(NUMERO_2)) {
      await tentarEnviar(socket2, numeroDestino, mensagem);
      console.log(`[${NUMERO_2} - NOTURNO] Mensagem enviada (fallback)`);
      return { success: true, numeroUsado: NUMERO_2, isFallback: true };
    }
  } else {
    // Horário noturno: tenta número 2 primeiro
    const socket2 = getSocket(NUMERO_2);
    if (socket2 && isConnected(NUMERO_2)) {
      try {
        await tentarEnviar(socket2, numeroDestino, mensagem);
        console.log(
          `[${NUMERO_2} - NOTURNO] Mensagem enviada para ${numeroDestino}`,
        );
        return { success: true, numeroUsado: NUMERO_2 };
      } catch (error) {
        console.log(`[${NUMERO_2}] Falha, tentando número diurno...`);
      }
    }
    // Fallback para número 1
    const socket1 = getSocket(NUMERO_1);
    if (socket1 && isConnected(NUMERO_1)) {
      await tentarEnviar(socket1, numeroDestino, mensagem);
      console.log(`[${NUMERO_1} - DIURNO] Mensagem enviada (fallback)`);
      return { success: true, numeroUsado: NUMERO_1, isFallback: true };
    }
  }

  throw new Error("Nenhum número disponível");
};

export const getStatus = () => getStatusNumbers();

export default {
  enviarMensagem,
  forceChangeNumber,
  setForcarNumero,
  getStatus,
};
