# Diari de crisis

[Llegeix-ho en català: què fa i per a què serveix](README.ca.md)

A seizure diary that installs on a phone like an app. One tap logs a seizure; a
daily check-in takes a few taps and no typing. It keeps a history, draws the
patterns, and exports CSV for the neurologist.

The interface is in Catalan and calls a seizure an *absència*, the word the
family it was built for uses. The daily questions ask only for facts that can
be checked (when he went to bed and got up, how busy the day was, drinks,
coffees, things that happened), never for how he felt, because not everyone
notices their own stress. Medication is not ticked off every day: the current
medication lives in settings and each change is saved with its date. A seizure
someone else noticed during sleep can be logged the next morning as a less
certain entry.

No framework and no build step: `public/` is the app, and one small Netlify
function stores its data.

The look is the "La llibreta" design system (tokens and components in
`public/llibreta.css`). The app's markup uses its class names directly, so a
new version of that file can be dropped in. In it, the stamp colour means a
seizure and nothing else, and the three tones belong to medication answers.
The designs themselves, and where the app departs from them, are in
[`design/`](design/README.md).

## How privacy works

Each diary is reached through a personal link:

```
https://<site>/#k=XXXX-XXXX-XXXX-XXXX
```

Browsers never send the part after `#` to a server. The phone stretches that
key (PBKDF2, 300,000 rounds, then HKDF) into two unrelated values:

| Value | Who has it | Used for |
| --- | --- | --- |
| storage id (128 bits) | phone and server | the name of this diary's stored document |
| AES-256-GCM key | phone only | encrypting and decrypting the diary |

The server holds one opaque document per id and nothing else. It cannot read a
diary, cannot tell which diary belongs to whom, and has no list of keys.

What follows from that:

- **Isolation.** A different link gives a different id and a different key.
  Diaries cannot read, overwrite or detect each other. The id is also bound into
  the encryption, so a document copied under another id fails to open.
- **Independence.** Diaries share no account, user table or settings. Deleting
  one document removes one diary and affects no other.
- **On the phone too.** The local cache is filed per key. Opening a second
  diary on the same phone switches caches; entries are never merged across.
- **Merging happens on the phone.** A sync downloads the document if it changed,
  merges field by field (newest edit of each field wins), and uploads only when
  this phone has something new. Uploads are compare-and-swap, so two phones
  writing at once cannot lose each other's entries.

Limits worth knowing:

- The link is the only credential. Whoever has it can read and write that diary.
  There is no way to revoke one holder; move to a new diary instead (export,
  create, import).
- A lost link cannot be recovered by anyone. A phone that already opened the
  diary still shows the key under Ajustos.
- The site operator can see how many diaries exist, their sizes, when they were
  written and the usual request metadata such as IP addresses. Not the contents.
- A key is 16 characters from a 31-letter alphabet, about 79 bits before
  stretching.
- The phone itself stores the diary and the key unencrypted in the browser's
  storage, protected by the phone's own lock.

## Creating diaries

New diaries need an invite code, set as the `DIARI_INVITE` environment variable
on the site. With no code set, nobody can create one.

- In the app: open `https://<site>/#nou=<invite>` and tap "Crea el diari". The
  key is generated on that phone and the link is shown once.
- From a terminal: `node scripts/diari.mjs new --invite <invite>`

Reading and writing an existing diary never needs the invite.

## Layout

```
public/
  index.html            shell
  llibreta.css          the "La llibreta" design system from Claude Design, kept as delivered
  app.css               fonts, page frame and the few pieces the design does not cover
  app.js                the whole app: views, actions, sync
  merge.js              field-level merge, shared with the scripts
  crypto.js             key stretching, AES-GCM seal and open
  sw.js                 offline cache for the app shell
netlify/functions/
  diary.mts             GET and PUT /api/d/:id, compare-and-swap, rolling backups
scripts/diari.mjs       create, read and merge into diaries from a terminal
design/                 the reference designs: artboards as delivered, and each one rendered to an image
test/                   merge and crypto tests, and a two-phone end-to-end suite
```

## Run, test, deploy

```
npm test                 # merge and crypto, Node 20+ only
npm run test:e2e         # needs Python with Playwright; starts its own local server
```

Deploy to Netlify with `public/` as the publish directory (already set in
`netlify.toml`) and `DIARI_INVITE` defined for functions. Netlify Blobs needs no
setup. The function keeps a backup of each diary before the first write of a
day: a rolling week plus the first version of every month, all still encrypted.

## Importing existing records

Write the entries as a JSON file in the diary's own shape (see `emptyState` in
`public/merge.js`; every record carries `_t`, the edit time of each field) and
merge it in:

```
node scripts/diari.mjs merge --key XXXX-XXXX-XXXX-XXXX entries.json
```

The same file can be loaded on the phone under Ajustos, "Importa un fitxer".

## Licence

The code is under the MIT licence (see `LICENSE`).

The typefaces in `public/fonts/` are not: Atkinson Hyperlegible Next and Besley
are distributed under the SIL Open Font License 1.1, and their licence texts
sit next to the font files. Commits from before the redesign also contain
Source Sans 3 (Adobe), under the same licence.
