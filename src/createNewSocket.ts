import { makeWASocket, fetchLatestBaileysVersion, useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys';
import type { proto, WASocket } from '@whiskeysockets/baileys';
import pino from 'pino';
import { handleBotConnection } from './handleSockConnection';
export const createNewSocket = async (jid: string, lang: any): Promise<WASocket> => {
  const logger = pino({ level: 'silent' });
  const { state, saveCreds } = await useMultiFileAuthState('auth_info');
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger,
    auth: state,
    printQRInTerminal: false,
    markOnlineOnConnect: true,
  }) as WASocket & {
    sendMesg: (m: proto.IWebMessageInfo, content: string) => Promise<any>;
  };

  return await handleBotConnection(sock, saveCreds, jid, lang);
};

