import { createI18n } from 'vue-i18n'

// Example translations
const messages: any = {
  en: {
    welcome: 'Welcome to the testing and production of all this message by transation',
    language: 'Language',
  },
  fr: {
    welcome: 'Bienvenue',
    language: 'Langue',
  },
  sw: {
    welcome: 'Karibu',
    language: 'Lugha',
  },
}

export const i18n = createI18n({
  legacy: false, // composition API
  locale: 'en', // default locale
  fallbackLocale: 'en',
  messages,
})
