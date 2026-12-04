# Finary

Verfolgen Sie Ihr Finary-Vermögen und Ihre Gewinne in Gladys (inoffiziell).

## Installation

Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen. Suchen Sie **Finary**, klicken Sie auf **Installieren** und warten Sie, bis der Container gestartet ist.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und geben Sie **E-Mail** und **Passwort** Ihres Finary-Kontos ein (von Gladys gespeichert, nie in den Logs). Konten mit Zwei-Faktor-Authentifizierung werden nicht unterstützt. Optional: die **Alarmschwelle** (in %) und das **Aktualisierungsintervall** (mindestens 15 Minuten). Mit **Finary-Verbindung testen** prüfen Sie alles.

## Verwendung

Die Integration erstellt ein Gerät **Finary-Portfolio** mit zwei Werten, **Vermögen** und **Gewinn** (in Euro, mit Verlauf). Fügen Sie es Ihren Dashboards und Szenen hinzu.

## Szenen und Dashboards

- **Auslöser „Vermögen geändert“**: wird ausgelöst, wenn sich das Vermögen seit dem letzten Alarm um mehr als die Alarmschwelle verändert (Filter nach Richtung, Anstieg oder Rückgang; Variablen: Richtung, Vermögen, Betrag und Prozent der Veränderung).
- **Aktion „Finary-Portfolio aktualisieren“**: liest Finary jetzt und gibt Vermögen, Gewinnbetrag und Gewinnprozent zurück.
- **Widget „Finary-Portfolio“**: Vermögen live, Veränderung und eine Schaltfläche zum Aktualisieren.

## Grenzen

Diese Integration ist **inoffiziell**: Sie nutzt die Web-API von finary.com, die sich ohne Vorankündigung ändern kann. Sie funktioniert nur über die Cloud und deckt das Gesamtportfolio in Euro ab.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-finary/issues).
