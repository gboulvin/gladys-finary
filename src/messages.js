// Texts shown by the code (action results, widget toasts, status): every one in
// the four languages of the manifest.

import { FinaryError } from './finary.js';

const ERRORS = {
  no_credentials: {
    en: 'Enter your Finary email and password in the configuration first.',
    fr: "Renseignez d'abord l'e-mail et le mot de passe Finary dans la configuration.",
    de: 'Geben Sie zuerst E-Mail und Passwort von Finary in der Konfiguration ein.',
    es: 'Introduzca primero el correo y la contraseña de Finary en la configuración.',
  },
  bad_credentials: {
    en: 'Finary refused the email or password.',
    fr: "Finary a refusé l'e-mail ou le mot de passe.",
    de: 'Finary hat E-Mail oder Passwort abgelehnt.',
    es: 'Finary ha rechazado el correo o la contraseña.',
  },
  second_factor: {
    en: 'Accounts with two-factor authentication are not supported.',
    fr: 'Les comptes avec authentification à deux facteurs ne sont pas pris en charge.',
    de: 'Konten mit Zwei-Faktor-Authentifizierung werden nicht unterstützt.',
    es: 'Las cuentas con autenticación de dos factores no son compatibles.',
  },
  network: {
    en: 'Finary is unreachable, try again later.',
    fr: 'Finary est injoignable, réessayez plus tard.',
    de: 'Finary ist nicht erreichbar, versuchen Sie es später erneut.',
    es: 'Finary no está disponible, inténtelo más tarde.',
  },
  unexpected_response: {
    en: 'Finary answered something unexpected (its unofficial API may have changed).',
    fr: 'Finary a répondu de façon inattendue (son API non officielle a peut-être changé).',
    de: 'Finary hat unerwartet geantwortet (die inoffizielle API hat sich evtl. geändert).',
    es: 'Finary respondió algo inesperado (su API no oficial pudo haber cambiado).',
  },
};

/** Translated message of an error raised by the Finary client. */
export function errorMessage(err) {
  return ERRORS[err instanceof FinaryError ? err.code : 'unexpected_response'];
}

// The ack of an action or widget carries a thrown error's text: English, the
// language every Gladys instance understands.
export function toUserError(err) {
  return new Error(errorMessage(err).en, { cause: err });
}

const money = (value, currency) =>
  new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: 0 }).format(
    value,
  );

/** Result message of a successful read. */
export function refreshedMessage(snapshot) {
  const total = money(snapshot.netWorth, snapshot.currency);
  const gain = `${snapshot.gainPercent > 0 ? '+' : ''}${snapshot.gainPercent}%`;
  return {
    en: `Finary OK: net worth ${total} (${gain}).`,
    fr: `Finary OK : patrimoine de ${total} (${gain}).`,
    de: `Finary OK: Vermögen ${total} (${gain}).`,
    es: `Finary OK: patrimonio de ${total} (${gain}).`,
  };
}
