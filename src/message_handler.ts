import type { WASocket, WAMessage, MessageUpsertType } from '@whiskeysockets/baileys';

type MessageUpsert = {
  messages: WAMessage[];
  type: MessageUpsertType;
  requestId?: string;
};

export const messageHandler = (sock: WASocket, jid: string) => {
  sock.ev.on('messages.upsert', async (msg: MessageUpsert) => {
    for (const m of msg.messages) {
      if (!m.message) continue;

      const fromMe = m.key.fromMe;
      const quotedContext = m.message.extendedTextMessage?.contextInfo;
      const quoted = quotedContext?.quotedMessage;

      if (fromMe && quoted?.imageMessage) {
        try {
          await sock.sendMessage(jid, { text: 'q' });
        } catch (err) {
          console.error('❌ Error enviando mensaje:', err);
        }
      }
    }
  });
};
