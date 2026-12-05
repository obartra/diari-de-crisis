// End-to-end encryption for a diary. Runs in the browser and in Node 20+.
//
// The key in the link (#k=XXXX-XXXX-XXXX-XXXX) never leaves the device. It is
// stretched once and split into two independent values:
//   id   what the server sees: the name of this diary's stored document
//   key  what the server never sees: the AES-256-GCM key for its contents
// A different link gives a different id and a different key, so diaries cannot
// read, overwrite or even detect one another.

const te = new TextEncoder(), td = new TextDecoder();
const SALT = te.encode('diari-de-crisis/v1');
const ITERATIONS = 300000;
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I/L

const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
const toB64 = (u8) => btoa(String.fromCharCode.apply(null, u8));
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const aad = (id) => te.encode('diari/1/' + id);

// Returns { id, raw }: the storage id (hex) and the AES key (base64).
// Takes a few hundred milliseconds by design; cache the result per key.
export async function derive(secret) {
  const base = await crypto.subtle.importKey('raw', te.encode(secret), 'PBKDF2', false, ['deriveBits']);
  const master = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: SALT, iterations: ITERATIONS }, base, 256);
  const hk = await crypto.subtle.importKey('raw', master, 'HKDF', false, ['deriveBits']);
  const part = (info, bits) => crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: te.encode(info) }, hk, bits);
  const [idBits, keyBits] = await Promise.all([part('storage-id', 128), part('aes-256-gcm', 256)]);
  return { id: hex(idBits), raw: toB64(new Uint8Array(keyBits)) };
}

export const importKey = (raw) => crypto.subtle.importKey('raw', fromB64(raw), 'AES-GCM', false, ['encrypt', 'decrypt']);

// Stored bytes: [version 1][12-byte nonce][ciphertext and tag]. The diary id is
// bound in as associated data, so a document cannot be replayed under another id.
export async function seal(key, id, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: aad(id) }, key, te.encode(JSON.stringify(obj)));
  const out = new Uint8Array(13 + ct.byteLength);
  out[0] = 1; out.set(iv, 1); out.set(new Uint8Array(ct), 13);
  return out;
}

export async function open(key, id, bytes) {
  const u8 = new Uint8Array(bytes);
  if (u8.length < 30 || u8[0] !== 1) throw new Error('unknown format');
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8.subarray(1, 13), additionalData: aad(id) }, key, u8.subarray(13));
  return JSON.parse(td.decode(pt));
}

// 16 characters from a 31-letter alphabet, about 79 bits, grouped in fours.
export function newSecret() {
  let out = '';
  while (out.length < 16) {
    for (const b of crypto.getRandomValues(new Uint8Array(32))) {
      if (b < 248 && out.length < 16) out += ALPHABET[b % 31]; // 248 = 8 * 31, keeps it uniform
    }
  }
  return out.match(/.{4}/g).join('-');
}
