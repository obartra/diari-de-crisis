<p align="center"><img src="public/icon-192.png" width="96" height="96" alt="The app icon: a violet notebook with a label"></p>

<h1 align="center">Diari d'absències</h1>

<p align="center">
  A seizure diary for someone who does not want to learn an app.<br>
  <a href="https://diari-crisis.netlify.app"><b>diari-crisis.netlify.app</b></a>
</p>

<p align="center">
  <img src="docs/avui.png" width="24%" alt="Today: the stamp that logs a seizure, and the daily list">
  <img src="docs/absencia.png" width="24%" alt="The sheet of a seizure just logged, with the three things that can be added">
  <img src="docs/historial.png" width="24%" alt="History: a calendar of logged days and days with a seizure">
  <img src="docs/patrons.png" width="24%" alt="Patterns: the hours and weekdays seizures happen">
</p>
<p align="center"><sub>Screenshots with sample data. The look is called <a href="design/README.md">La llibreta</a>.</sub></p>

[Llegeix-ho en català: què fa i per a què serveix](README.ca.md)

A seizure diary that installs on a phone like an app, made for someone who
does not want to learn an app. One tap logs a seizure. The day is one more tap
("Dia normal") or a tick on whatever happened. It keeps a history, draws the
patterns, and exports CSV for the neurologist.

The interface is in Catalan and calls a seizure an *absència*, the word the
family it was built for uses. The daily list holds only things that can be
checked afterwards (went to bed late, missed a dose, had an argument), never a
rating of how he felt, because not everyone notices their own stress.
Medication is not ticked off every day: the current medication has its own
screen and each change is saved with its date. A seizure someone else noticed
during sleep can be logged the next morning as a less certain entry.

Nothing on his screens is there for anyone else. Sending the data and copying
the diary link are for whoever looks after the diary, and show only after a
tap on the sync line at the bottom of Medicació.

Open [diari-crisis.netlify.app](https://diari-crisis.netlify.app) on a phone to try it. Without a diary
link everything stays on that phone and nothing is uploaded; a diary link adds
the encrypted copy described below. The repository keeps the app's first name,
Diari de crisis.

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
  There is no way to revoke one holder; move to a new diary instead (read the
  old one with the script, create a new one, merge it in).
- A lost link cannot be recovered by anyone. A phone that already opened the
  diary can copy it: Medicació, tap the sync line, "Copia l'enllaç del diari".
- The site operator can see how many diaries exist, their sizes, when they were
  written and the usual request metadata such as IP addresses. Not the contents.
- A key is 16 characters from a 31-letter alphabet, about 79 bits before
  stretching.
- The phone itself stores the diary and the key unencrypted in the browser's
  storage, protected by the phone's own lock.

What keeps the surface small:

- **No third-party code, in the app or on the server.** No framework, no CDN,
  no analytics; the fonts are served from the site. The server has no
  dependencies either: it speaks to Netlify's blob storage directly, in
  `netlify/lib/blobs.mts`, with the same requests Netlify's own library sends.
- **A strict content security policy.** Nothing loads unless it is listed, and
  everything listed is this site only: no inline script or style, no `eval`, no
  frames in either direction.
- **The API answers only this site's own pages.** A request sent by another
  site's page is refused, and no cross-origin reading is allowed.
- **The usual headers**: HSTS, `nosniff`, no referrer, cross-origin isolation of
  the window and of every resource, and device features switched off.
- **The repository cannot leak a diary.** Every pull request is checked for
  anything shaped like a key, a link or an invitation.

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
netlify/lib/
  diary.mts             the whole server: GET and PUT /api/d/:id, compare-and-swap, rolling backups
  blobs.mts             the few calls it makes to Netlify's blob storage, by hand
netlify/functions/
  diary.mts             hands that code the storage context and the invitation
scripts/diari.mjs       create, read and merge into diaries from a terminal
design/                 the reference designs: artboards as delivered, and each one rendered to an image
test/                   merge and crypto tests, and a two-phone end-to-end suite
```

## Run, test, deploy

```
npm run check            # fails if a tracked file holds a diary key, link or invitation
npm test                 # merge, encryption and every answer the server gives; Node 22.18+ only
npm run test:e2e         # two phones, two diaries; needs Python with Playwright
BROWSER=webkit npm run test:e2e   # the same on the engine of Safari on iPhone
```

Every pull request runs all three (`.github/workflows/ci.yml`). The rules for
`main` are kept in `.github/rulesets/protect-main.json`: changes arrive by pull
request with both checks passing, history stays linear, and the branch cannot
be force-pushed or deleted. To report a security problem, see
[SECURITY.md](SECURITY.md).

The end-to-end suite starts a local server that serves `public/` with the
headers from `netlify.toml` and answers the API with the real server code over
a store kept in memory, so what is tested is what is deployed.

Production is published by Netlify from `main`, and from nowhere else: the
site is linked to this repository, so each merge that passed the checks is
built and published. Deploy previews and branch deploys are switched off in
Netlify, because a preview would run a pull request's code next to the stored
diaries; `netlify.toml` also makes any such build fail. To run your own copy,
link a Netlify site to a fork and define `DIARI_INVITE` for functions. Netlify
Blobs needs no setup. The function keeps a backup of each diary before the
first write of a day: a rolling week plus the first version of every month,
all still encrypted.

## Importing existing records

Write the entries as a JSON file in the diary's own shape (see `emptyState` in
`public/merge.js`; every record carries `_t`, the edit time of each field) and
merge it in:

```
node scripts/diari.mjs merge --key XXXX-XXXX-XXXX-XXXX entries.json
```

A seizure has `ts` (`YYYY-MM-DDTHH:mm`, local time), `tk: false` when the hour
is not known, `st` (`awake`, `asleep` or `waking`), `how` (`self`, `told` or
`unsure`), `fall` and `long` (true when ticked) and `note`. A day has
`ok: true` when it was logged, and one flag for each thing ticked: `f_late`,
`f_early`, `f_badnight`, `f_dose`, `f_meal`, `f_alcohol`, `f_upset`, `f_busy`,
`f_routine`, `f_ill`, `f_newmed`. A medication change has `date` and `text`.

## Licence

The code is under the [MIT licence](LICENSE).

The typefaces in `public/fonts/` have their own.
[Atkinson Hyperlegible Next](public/fonts/LICENSE-atkinson-hyperlegible-next.txt)
and [Besley](public/fonts/LICENSE-besley.txt) are both distributed under the
SIL Open Font License 1.1. Commits from before the redesign also contain
Source Sans 3 (Adobe), under the same licence.
