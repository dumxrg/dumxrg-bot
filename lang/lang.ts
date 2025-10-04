import rawTranslations from './translations.json' assert { type: 'json' }

export type Language = {
  [key: string]: string
}

export type Translations = {
  [langCode: string]: Language
}

const translations = rawTranslations as Translations

export const availableTranslations = Object.keys(translations)

export default translations
