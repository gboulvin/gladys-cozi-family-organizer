# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.2] - 2026-12-26

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

### Fixed

- Memory growth: date formatters are now built once and reused instead of at every call.

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-04

### Added

- First version of the Cozi Family Organizer integration, created from the Gladys JavaScript template.
- Calendar integration (`type: "calendar"`): each user who enables it gets a read-only `Cozi` calendar (last month and next 12 months of appointments), refreshed every 30 minutes by default (`sync_interval_minutes`).
- Per-user account form: Cozi email, password (secret) and optional time zone.
- Descriptions, labels and user documentation in English, French, German and Spanish.
- Cover image drawn for the integration.

### Changed

- Checked the SDK: `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

### Removed

- The template's demo devices, Open-Meteo weather driver, scene triggers/actions and widget, with their manifest entries, tests and documentation (they do not apply to a calendar integration).

[Unreleased]: https://github.com/gboulvin/gladys-cozi-family-organizer/compare/v1.1.2...HEAD
[1.1.2]: https://github.com/gboulvin/gladys-cozi-family-organizer/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/gboulvin/gladys-cozi-family-organizer/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-cozi-family-organizer/releases/tag/v1.1.0
