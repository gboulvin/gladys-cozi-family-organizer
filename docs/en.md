# Cozi Family Organizer

Syncs your [Cozi](https://www.cozi.com) family calendar into Gladys. Read-only: Gladys never writes back to Cozi.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Cozi Family Organizer** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Each user enables the integration for themselves, in the **My calendars** block of its page, and fills in:

- **Cozi email** and **Cozi password**: your Cozi account (the password is stored as a secret);
- **Time zone** (optional, e.g. `Europe/Paris`): the zone of your Cozi times. Empty: the server's zone.

The integration-level setting **Sync interval** (15 minutes to 24 hours, 30 by default) sets how often Cozi is read.

## Usage

The integration creates one **Cozi** calendar per user: last month and the next 12 months of appointments. A new calendar is private; use its **sync** toggle to skip it and its **shared** toggle to show it to the household and to your scenes. Everything appears in the Gladys calendar view, in the `calendar.event-is-coming` scene trigger and for the assistant. Appointments without a time are all-day events.

Notes:

- Cozi publishes no official API: the integration uses the endpoints of the Cozi apps, which can change without notice.
- Only appointments are synced, not lists or the shopping list.
- Your credentials are only sent to Cozi.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-cozi-family-organizer/issues).
