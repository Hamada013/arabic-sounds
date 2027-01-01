# أصواتي العربية · My Sounds

Hearing the difference between speech sounds, for children: Arabic (spoken Syrian voice) and English. Live at
https://hamada013.github.io/arabic-sounds/. Until 2026-12-31 the app was sound pairs in two levels, the six Ling sounds, matching
and memory; that version is in the git history, and its saved goals and answers still count.

- **Eight stations**: hears a sound; long vowels; sounds far apart; near sounds; buzzing and quiet; place in the mouth; the most
  alike; right or wrong word. Each station has several days, and each sound has its own picture friend. Order and sources
  (Ling, Rvachew's SAILS, Holt & Lalonde, A-CAPT, Owaida for Syrian Arabic, Crowe & McLeod for English): `assets/intervention-goals.js`.
- **Course**: `assets/course.js` holds the sounds, words and days of both languages. It is written by the workshop outside this
  repository (`previews/arabic-sounds-new/install.cjs`), with the pictures (`assets/img`) and voices (`assets/snd/ar`, `assets/snd/en`).
  A sound is said in syllables, never by the letter's name.
- **English**: live since 2027-01-01 (`READY` in `assets/lang.js`; the workshop sets it only when every recording and picture is there).
  `L(ar, en)` is used in this app's own files; `assets/lang-en.js` translates the files shared with other apps from
  `assets/lang-en-data.js` (written by `dict.cjs` in the same workshop). Progress and plan are separate for each language.
- **A day** (`assets/app.js`): meet the two sounds, hear the change, who said it, in words, say it back; missed answers come once
  more without marks. The level sets how much; age is never used.
- **A record**: `{ s: station, d: day, g: game, a, b: the two sounds, t: said, r: answered, ok: 1 | 0 | null, n: choices }`, first
  answer only; `null` = nobody marks. Sessions are in `child.soundApps.arabicsounds.sessions` (`assets/store.js`, key
  `arabicsounds-children-v1`), English ones with `lang: 'en'`.
- **Test** (therapist): one station or all of them, on purpose only. No help and no right or wrong.
- **Report**: `assets/report.js` and `assets/charts.js` draw the same graphs on the screen and in the PDF.
- **At home** (private link): no lock, test, report, plan, accounts or percentages.
- **Clinic**: app id `arabicsounds` in `assets/speech-sync.js`, the clinic board, the parents' board and the launcher.
- After any change: `npm run build` (offline list), `npm test`, and `npm run test:browser`. Pushing `main` publishes the app.
