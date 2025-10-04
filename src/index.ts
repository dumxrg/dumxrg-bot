import { createNewSocket } from './createNewSocket'
import { UserSetup } from "./initializeUserInfo"
import { messageHandler } from './message_handler';
const main = async () => {
  const { jid, lang } = await UserSetup.initializeUserInfo();
  const sock =  await createNewSocket(jid, lang);
  messageHandler(sock, jid)

} 

await main()