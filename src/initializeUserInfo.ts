import translations, { availableTranslations } from "../lang/lang";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const INFO_DIR = path.join(__dirname, "../info");
const PHONE_FILE_PATH = path.join(INFO_DIR, "phone.txt");
const LANG_FILE_PATH = path.join(INFO_DIR, "lang.txt");
const PHONE_REGEX = /^\+?[0-9]{8,15}$/;
const PHONE_EXAMPLE = "+34123456789";
const ERRORS = {
  FILE_ACCESS: (file: string, err: unknown) => `Error accessing or creating file ${file}: ${err}`,
  INVALID_PHONE: `Número inválido. Debe contener solo dígitos, opcionalmente un '+' al inicio, y tener entre 8 y 15 caracteres.`,
};

type LangStrings = typeof translations[string];

const isValidLangCode = ( code: any): code is keyof typeof translations => {
  return typeof code === "string" && code in translations;
}

export const UserSetup = {
  ensureFiles: () => {
    try {
      if (!fs.existsSync(INFO_DIR)) fs.mkdirSync(INFO_DIR, { recursive: true });
      if (!fs.existsSync(PHONE_FILE_PATH)) fs.writeFileSync(PHONE_FILE_PATH, "", "utf-8");
      if (!fs.existsSync(LANG_FILE_PATH)) fs.writeFileSync(LANG_FILE_PATH, "", "utf-8");
    } catch (err) {
      console.error(ERRORS.FILE_ACCESS("User files", err));
      process.exit(1);
    }
  },

  askUser: (prompt: string): Promise<string> =>
    new Promise((resolve) => {
      process.stdout.write(prompt);
      process.stdin.setEncoding("utf-8");

      const onData = (chunk: string) => {
        const input = chunk.toString().trim();
        if (input) {
          process.stdin.off("data", onData);
          resolve(input);
        }
      };

      process.stdin.on("data", onData);
    }),

  promptLanguage: async (): Promise<LangStrings> => {
    const langFile = Bun.file(LANG_FILE_PATH);
    let langCode = (await langFile.text()).trim();

    if (!isValidLangCode(langCode)) {
      const input = await UserSetup.askUser(
        `Choose language (${availableTranslations.join(", ")}): `
      );
      if (isValidLangCode(input.toLowerCase())) {
        langCode = input.toLowerCase();
      } else {
        console.log(`Input inválido. Se usará el idioma por defecto: ${availableTranslations[0]}`);
        langCode = availableTranslations[0];
      }
      await langFile.write(langCode);
    }

    return translations[langCode];
  },

  promptPhoneNumber: async (langStrings: LangStrings): Promise<string> => {
    const phoneFile = Bun.file(PHONE_FILE_PATH);
    let jid = (await phoneFile.text()).trim();

    while (!PHONE_REGEX.test(jid)) {
      const num = await UserSetup.askUser(
        `${langStrings.insertYourNumber} (ej: ${PHONE_EXAMPLE}): `
      );
      if (!PHONE_REGEX.test(num)) {
        console.log(ERRORS.INVALID_PHONE);
        continue;
      }
      await phoneFile.write(num);
      jid = num;
    }

    return `${jid}@s.whatsapp.net`;
  },

  initializeUserInfo: async (): Promise<{ jid: string; lang: LangStrings }> => {
    UserSetup.ensureFiles();
    const langStrings = await UserSetup.promptLanguage();
    const jid = await UserSetup.promptPhoneNumber(langStrings);

    return { jid, lang: langStrings };
  },
};
