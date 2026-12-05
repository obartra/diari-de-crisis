# Security

This app holds health records, so reports are welcome and taken seriously.

## Reporting a problem

Please do not open a public issue. Use **Security → Report a vulnerability** on
this repository, which reaches the maintainer privately. Say what you found,
how to reproduce it, and what it would let someone do.

Test against a diary you created yourself, or against a local copy
(`npm run test:e2e` starts one). Do not try to read or change anyone else's
diary.

## What is protected, and how

- A diary can be read or written only with its link. The key in the link never
  leaves the phone: the server stores one encrypted document per diary, under
  an id derived from the key, and cannot read it.
- Creating a diary needs an invitation.
- The app loads no third-party code and is served under a content security
  policy that allows nothing but its own files.
- The details, and the limits worth knowing, are in the
  [README](README.md#how-privacy-works).

## What counts

Anything that lets someone read or change a diary without its link, learn a key
or a link, create diaries without an invitation, or run script in the app.
Also anything in this repository that gives away a key, a link or an
invitation: `npm run check` looks for those on every pull request.
