# Cozi Family Organizer

Synchronisiert Ihren [Cozi](https://www.cozi.com)-Familienkalender mit Gladys. Nur Lesezugriff: Gladys schreibt nie zurück zu Cozi.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Cozi Family Organizer** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Jeder Benutzer aktiviert die Integration für sich selbst im Block **Meine Kalender** ihrer Seite und gibt an:

- **Cozi-E-Mail** und **Cozi-Passwort**: Ihr Cozi-Konto (das Passwort wird als Geheimnis gespeichert);
- **Zeitzone** (optional, z. B. `Europe/Berlin`): die Zone Ihrer Cozi-Zeiten. Leer: die Zone des Servers.

Die Einstellung **Synchronisierungsintervall** (15 Minuten bis 24 Stunden, standardmäßig 30) legt fest, wie oft Cozi gelesen wird.

## Verwendung

Die Integration erstellt pro Benutzer einen Kalender **Cozi**: den letzten Monat und die nächsten 12 Monate. Ein neuer Kalender ist privat; mit dem Schalter **sync** wird er übersprungen, mit dem Schalter **geteilt** ist er für den Haushalt und Ihre Szenen sichtbar. Alles erscheint in der Gladys-Kalenderansicht, im Szenen-Auslöser `calendar.event-is-coming` und für den Assistenten. Termine ohne Uhrzeit werden ganztägige Ereignisse.

Hinweise:

- Cozi bietet keine offizielle API: Die Integration nutzt die Schnittstellen der Cozi-Apps, die sich ohne Vorankündigung ändern können.
- Nur Termine werden synchronisiert, keine Listen und keine Einkaufsliste.
- Ihre Zugangsdaten werden nur an Cozi gesendet.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-cozi-family-organizer/issues).
