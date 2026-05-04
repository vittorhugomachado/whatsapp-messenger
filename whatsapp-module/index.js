import {
  startAllSessions,
  iniciarHealthCheck,
} from "./whatsapp-client.js";
import {
  enviarMensagem,
  forceChangeNumber as forceChangeNumberFallback,
  getStatus,
} from "./fallback.js";
import { AUTHENTICATOR_ERROR_VARIATIONS } from "./messages/authenticator-error-variations.js";
import { AUTHENTICATOR_SUCCESS_VARIATIONS } from "./messages/authenticator-success-variations.js";
import { REMINDERS_VARIATIONS } from "./messages/reminder-variations.js";

let workerInterval = null;
const lembretesEnviados = new Set();

const selectVariation = (variacoes) =>
  variacoes[Math.floor(Math.random() * variacoes.length)];

const getSuccessMessage = (barbearia, url, slug) => {
  const variation = selectVariation(AUTHENTICATOR_SUCCESS_VARIATIONS);
  return variation(barbearia, url, slug);
};

const getErrorMessage = (barbearia, url, slug) => {
  const variation = selectVariation(AUTHENTICATOR_ERROR_VARIATIONS);
  return variation(barbearia, url, slug);
};

const getReminderMessage = (nomeCliente, horario, barbearia) => {
  const variation = selectVariation(REMINDERS_VARIATIONS);
  return variation(nomeCliente, horario, barbearia);
};

export const sendConfirmation = async (numero, success, barbearia, url, slug) => {
  try {
    const message = success 
      ? getSuccessMessage(barbearia, url, slug)
      : getErrorMessage(barbearia, url, slug);
    await enviarMensagem(numero, message);
    return { success: true };
  } catch (error) {
    console.error("Erro ao enviar mensagem de confirmação:", error.message);
    return { success: false, error: error.message };
  }
};

export const sendReminder = async (numero, nomeCliente, horario, barbearia) => {
  try {
    const message = getReminderMessage(nomeCliente, horario, barbearia);
    await enviarMensagem(numero, message);

    const chave = `${numero}_${horario}`;
    lembretesEnviados.add(chave);

    return { success: true };
  } catch (error) {
    console.error("Erro ao enviar mensagem de lembrete:", error.message);
    return { success: false, error: error.message };
  }
};

export const iniciarWorkerLembretes = (
  intervaloMinutos,
  callbackBuscarAgendamentos,
) => {
  if (workerInterval) {
    console.log("⚠️ Worker já está em execução");
    return;
  }

  const intervalMs = intervaloMinutos * 60 * 1000;

  console.log(
    `🔄 Worker de lembretes iniciado (a cada ${intervaloMinutos} minutos)`,
  );

  const executarWorker = async () => {
    console.log("\n📋 Verificando agendamentos para lembrete...");

    try {
      const agendamentos = await callbackBuscarAgendamentos();

      if (!agendamentos || agendamentos.length === 0) {
        console.log("Nenhum agendamento encontrado");
        return;
      }

      const agendamentosOrdenados = agendamentos.sort((a, b) => {
        return new Date(a.horario) - new Date(b.horario);
      });

      for (const agendamento of agendamentosOrdenados) {
        const chave = `${agendamento.numero}_${agendamento.horario}`;

        if (!lembretesEnviados.has(chave)) {
          await new Promise(
            (resolve) => setTimeout(resolve, Math.random() * 5000 + 2000), // 2-7 segundos
          );
          console.log(`📱 Enviando lembrete para ${agendamento.nome}...`);
          await sendReminder(
            agendamento.numero,
            agendamento.nome,
            agendamento.horario,
          );
          await new Promise((resolve) =>
            setTimeout(resolve, Math.random() * 60000 + 30000),
          );
        }
      }
    } catch (error) {
      console.error("Erro no worker de lembretes:", error.message);
    }
  };

  executarWorker();
  workerInterval = setInterval(executarWorker, intervalMs);
};

export const stopSendingReminders = () => {
  if (workerInterval) {
    clearInterval(workerInterval);
    workerInterval = null;
    console.log("🛑 Worker de lembretes parado");
  }
};

export const getStatusNumbers = () => {
  return getStatus();
};

export const forceChangeNumber = () => {
  return forceChangeNumberFallback();
};

export const initialize= async () => {
  await startAllSessions();
  iniciarHealthCheck();
  return;
};

export default {
  initialize,
  sendConfirmation,
  sendReminder,
  iniciarWorkerLembretes,
  stopSendingReminders,
  getStatusNumbers,
  forceChangeNumber,
};
