// Consistency checks between `gladys-assistant-integration.json` and the code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DEFAULT_CONFIG } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const LANGUAGES = ['en', 'fr', 'de', 'es'];

const fields = [...manifest.config_schema, ...manifest.account_schema];

function minGladysVersion() {
  const match = manifest.gladys_version.match(/>=\s*(\d+)\.(\d+)\.(\d+)/);
  assert.ok(match, 'gladys_version must declare a minimum version');
  return match.slice(1).map(Number);
}

function isAtLeast(version, required) {
  for (let i = 0; i < required.length; i += 1) {
    if (version[i] !== required[i]) return version[i] > required[i];
  }
  return true;
}

test('a calendar integration declares no devices, scenes or widgets', () => {
  assert.equal(manifest.type, 'calendar');
  for (const key of ['scene_triggers', 'scene_actions', 'widgets', 'actions']) {
    assert.equal(manifest[key], undefined, `${key} does not apply to a calendar integration`);
  }
  assert.ok(manifest.account_schema.length > 0, 'the users need an account form');
});

test('the integration only uses the cloud', () => {
  assert.deepEqual(manifest.transports, ['cloud']);
  assert.equal(manifest.countries, undefined, 'Cozi works worldwide');
});

test('categories need Gladys >= 4.86.0', () => {
  assert.ok(manifest.categories.length >= 1 && manifest.categories.length <= 3);
  assert.ok(isAtLeast(minGladysVersion(), [4, 86, 0]));
});

test('config_schema defaults stay consistent with DEFAULT_CONFIG', () => {
  for (const field of manifest.config_schema) {
    if (field.default !== undefined) {
      assert.equal(DEFAULT_CONFIG[field.key], field.default, `default of ${field.key}`);
    }
  }
});

test('the account form carries what the sync reads', () => {
  const keys = manifest.account_schema.map((f) => f.key);
  assert.deepEqual(keys, ['email', 'password', 'timezone']);
  assert.equal(manifest.account_schema.find((f) => f.key === 'password').type, 'secret');
});

test('every text is a multi-language object in en, fr, de and es', () => {
  const texts = [
    manifest.description,
    ...fields.flatMap((f) => [f.label, f.description, f.placeholder].filter(Boolean)),
  ];
  for (const text of texts) {
    assert.equal(typeof text, 'object');
    for (const lang of LANGUAGES)
      assert.ok(text[lang], `missing "${lang}" in ${JSON.stringify(text)}`);
  }
});

test('the manifest version is the package version, and the image is tagged with it', () => {
  assert.equal(manifest.version, pkg.version);
  assert.ok(manifest.docker_image.endsWith(`:${manifest.version}`));
});

test('the catalog description holds 10 to 100 characters per language', () => {
  for (const lang of LANGUAGES) {
    const text = manifest.description[lang];
    assert.ok(text.length >= 10 && text.length <= 100, `description.${lang}: ${text.length}`);
  }
});
