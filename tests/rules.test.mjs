// Prüft database.rules.json gegen den Firebase-Emulator:
//   java -jar firebase-database-emulator-v4.11.2.jar --port 9000
//   node --test tests/rules.test.mjs
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const EMU = process.env.BG_DB_EMULATOR || 'http://127.0.0.1:9000';
const NS = 'ns=regeltest';
const A = 'a'.repeat(32), B = 'b'.repeat(32);
const game = { date: '2026-12-24T12:00:00.000Z', winner: 'Mia', loser: 'Tom', points: 2 };
const req = async (path, method = 'GET', body, query = '') =>
  (await fetch(`${EMU}/${path}.json?${NS}${query}`, { method, body: body === undefined ? undefined : JSON.stringify(body) })).status;
const publish = (key, id, on, rec = game) =>
  req('', 'PATCH', { [`public/${id}`]: on ? rec : null, [`proof/${id}`]: `${key}:${on ? 1 : 0}`, [`rooms/${key}/${id}/pub`]: on });
const PUB = '&orderBy="date"&limitToLast=1000';

before(async () => {
  const owner = { Authorization: 'Bearer owner' };
  await fetch(`${EMU}/.json?${NS}`, { method: 'DELETE', headers: owner });
  const r = await fetch(`${EMU}/.settings/rules.json?${NS}`, { method: 'PUT', headers: owner, body: readFileSync(new URL('../database.rules.json', import.meta.url)) });
  assert.equal(r.status, 200, await r.text());
});

test('Raum: schreiben einmal, lesen nur mit Schlüssel', async () => {
  assert.equal(await req(`rooms/${A}/g1`, 'PUT', game), 200);
  assert.equal(await req(`rooms/${A}/g1`, 'PUT', { ...game, winner: 'X' }), 401);
  assert.equal(await req(`rooms/${A}/g1`, 'DELETE'), 401);
  assert.equal(await req(`rooms/${A}`), 200);
  for (const p of ['', 'rooms', 'proof', 'public', 'proof/g1']) assert.equal(await req(p), 401, p);
});

test('Raum: ungültige Daten abgelehnt', async () => {
  assert.equal(await req('rooms/kurz/g1', 'PUT', game), 401);
  for (const bad of [{ points: 4 }, { points: 'x' }, { winner: 'x'.repeat(25) }, { date: 'heute' }, { extra: 1 }, { loser: null }])
    assert.equal(await req(`rooms/${A}/bad`, 'PUT', { ...game, ...bad }), 401, JSON.stringify(bad));
});

test('Veröffentlichen und zurückziehen nur mit dem Schlüssel des Raums', async () => {
  assert.equal(await req('public/g1', 'PUT', game), 401);
  assert.equal(await publish(B, 'g1', true), 401);
  assert.equal(await publish(A, 'g1', true), 200);
  assert.equal(await req('public', 'GET', undefined, PUB), 200);
  assert.equal(await req('public/g1', 'DELETE'), 401);
  assert.equal(await req(`rooms/${B}/g1`, 'PUT', game), 200);
  assert.equal(await publish(B, 'g1', false), 401);
  assert.equal(await publish(A, 'g1', false), 200);
  assert.equal(await publish(A, 'g1', true), 200);
});
