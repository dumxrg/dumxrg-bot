import { DisconnectReason } from '@whiskeysockets/baileys';
import type {  WASocket } from '@whiskeysockets/baileys';
import qrcode from "qrcode-terminal"
import { createNewSocket } from './createNewSocket';
export const handleBotConnection = (
  sock: WASocket,
  saveCreds: any,
  jid: string,
  lang: any
): WASocket => {
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) qrcode.generate(qr, { small: true });

    if (connection === 'close') {
      const err = lastDisconnect?.error;
      const shouldReconnect =
        (err as any)?.output?.statusCode !== DisconnectReason.loggedOut;
      if (shouldReconnect) setTimeout(() => createNewSocket(jid, lang), 2000);
    } else if (connection === 'open') {
      console.log(lang.connectedSuccessfully);
      console.log(lang.yourJidIs, jid);
    }
  });

  return sock;
};
