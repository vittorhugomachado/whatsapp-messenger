import makeWASocket from "@whiskeysockets/baileys";
import { useMultiFileAuthState } from "@whiskeysockets/baileys";
import pino from "pino";
import QRCode from "qrcode-terminal";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { agendarProximaTroca } from "./schedule-manager.js";
import { validarCodigoWhatsApp } from './whatsapp-module/auth-validator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const NUMERO_1 = "5511999999991";
const NUMERO_2 = "5511999999992";

const sessions = {};
const sockets = {};

const logger = pino({ level: "silent" });

const executarTrocaTurno = () => {
  console.log("\n🕐 MUDANÇA DE TURNO DETECTADA!");
  agendarProximaTroca(executarTrocaTurno);
};

const getSessionDir = (numero) => {
  const baseDir = path.join(__dirname, "sessions");
  const sessionDir = path.join(baseDir, numero);
  if (!fs.existsSync(sessionDir)) {
    fs.mkdirSync(sessionDir, { recursive: true });
  }
  return sessionDir;
};

export const initializeSessao = async (numero) => {
  if (sessions[numero]?.socket) {
    return { success: true, alreadyConnected: true };
  }

  const sessionDir = getSessionDir(numero);

  try {
    const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

    const sock = makeWASocket({
      auth: state,
      logger: logger,
      printQRInTerminal: false,
      browser: ["Chrome (Linux)", "", ""],
      markOnlineOnConnect: false,
      connectTimeoutMs: 60000,
      keepAliveIntervalMs: 30000,
    });

    sessions[numero] = {
      socket: sock,
      authState: { state, saveCreds },
      connected: false,
      dir: sessionDir,
    };

    sock.ev.on("creds.update", saveCreds);

    // ============================================
    // LISTENER DE MENSAGENS (CORRIGIDO)
    // ============================================
    sock.ev.on("messages.upsert", async ({ messages }) => {
      const msg = messages[0];
      if (!msg.message || msg.key.fromMe) return;
      
      const numero = msg.key.remoteJid.replace("@s.whatsapp.net", "");
      const texto = msg.message?.conversation || msg.message?.extendedTextMessage?.text || "";
      
      console.log(`📨 Mensagem recebida de ${numero}: ${texto}`);
      
      const codigoMatch = texto.match(/^\d{6}$/);
      if (codigoMatch) {
        console.log(`🔐 Código detectado: ${codigoMatch[0]} do número ${numero}`);
        await validarCodigoWhatsApp(numero, codigoMatch[0], sock);
      }
    });
    // ============================================
    // FIM DO LISTENER
    // ============================================

    sock.ev.on("connection.update", async (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        console.log(`\n📱 QR Code para ${numero}:`);
        QRCode.generate(qr, { small: true });
      }

      if (connection === "close") {
        const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== 401;
        if (shouldReconnect) {
          console.log(`[${numero}] Conexão fechada, tentando reconectar...`);
          await initializeSessao(numero);
        } else {
          console.log(`[${numero}] Sessão invalidada, QR necessário`);
          sessions[numero].connected = false;
        }
      } else if (connection === "open") {
        console.log(`[${numero}] ✅ Conectado com sucesso!`);
        sessions[numero].connected = true;
      }
    });

    sockets[numero] = sock;
    return { success: true, alreadyConnected: false };
  } catch (error) {
    console.error(`[${numero}] Erro ao initializesessão:`, error.message);
    return { success: false, error: error.message };
  }
};

export const getSocket = (numero) => {
  return sessions[numero]?.socket || null;
};

export const isConnected = (numero) => {
  return sessions[numero]?.connected || false;
};

export const getStatusNumbers = () => {
  return {
    numero1: isConnected(NUMERO_1),
    numero2: isConnected(NUMERO_2),
    ativo: isConnected(NUMERO_1)
      ? NUMERO_1
      : isConnected(NUMERO_2)
        ? NUMERO_2
        : null,
  };
};

export const desconectarSessao = async (numero) => {
  if (sessions[numero]?.socket) {
    sessions[numero].socket.end(undefined);
    delete sessions[numero];
    delete sockets[numero];
  }
};

export const startAllSessions = async () => {
  console.log("🔄 Inicializando sessões WhatsApp...\n");

  const result1 = await initializeSessao(NUMERO_1);
  console.log(`[${NUMERO_1}] ${result1.success ? "OK" : "Erro: " + result1.error}\n`);

  const result2 = await initializeSessao(NUMERO_2);
  console.log(`[${NUMERO_2}] ${result2.success ? "OK" : "Erro: " + result2.error}\n`);

  agendarProximaTroca(executarTrocaTurno);

  return getStatusNumbers();
};

export const healthCheck = async (numero) => {
  const sock = getSocket(numero);
  if (!sock) {
    console.log(`[${numero}] ❌ Sem socket para health check`);
    return false;
  }

  if (!isConnected(numero)) {
    console.log(`[${numero}] ❌ Desconectado para health check`);
    return false;
  }

  try {
    await sock.fetchStatus(`${numero}@s.whatsapp.net`);
    console.log(`[${numero}] ✅ Health check OK`);
    return true;
  } catch (error) {
    if (
      error.message?.includes("403") ||
      error.message?.includes("blocked") ||
      error.message?.includes("not-authorized")
    ) {
      console.log(`[${numero}] ⚠️ Número BLOQUEADO ou BANIDO!`);
      sessions[numero].connected = false;
      return false;
    }
    console.log(`[${numero}] ⚠️ Health check falhou: ${error.message}`);
    return true;
  }
};

export const iniciarHealthCheck = () => {
  setInterval(async () => {
    console.log("\n🩺 Executando health check...");

    const status1 = await healthCheck(NUMERO_1);
    const status2 = await healthCheck(NUMERO_2);

    console.log(`📊 Status: N1=${status1 ? "OK" : "FAIL"} | N2=${status2 ? "OK" : "FAIL"}`);

    if (!status1 && isConnected(NUMERO_1)) {
      console.log(`🔄 Tentando reconectar número 1...`);
      await desconectarSessao(NUMERO_1);
      await initializeSessao(NUMERO_1);
    }

    if (!status2 && isConnected(NUMERO_2)) {
      console.log(`🔄 Tentando reconectar número 2...`);
      await desconectarSessao(NUMERO_2);
      await initializeSessao(NUMERO_2);
    }
  }, 30 * 60 * 1000);
};

export default {
  initializeSessao,
  getSocket,
  isConnected,
  getStatusNumbers,
  desconectarSessao,
  startAllSessions,
  iniciarHealthCheck,
};