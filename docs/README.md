# Phish Bingo: Functional Requirements

Phish Bingo is a live game played during Phish shows. Players fill a bingo board with songs they think will be played, and squares are marked in real time as the band plays them.

## Documents

| File | Covers |
| --- | --- |
| [alpha.md](alpha.md) | The game as it runs today |
| [beta.md](beta.md) | The plan for the next version |
| [game-rules.md](game-rules.md) | Boards, locks, teams, voting, team rules, global competition |
| [app-experience.md](app-experience.md) | Screens, square details, accounts, privacy, connectivity |
| [song-data.md](song-data.md) | Song library, short names, song associations, likelihood, live plays |
| [open-questions.md](open-questions.md) | Undecided items, future ideas, things to verify |

## How to read these

- Requirements have IDs (for example, `TEAM-2`) so they can be referenced in tasks and commits.
- Unmarked requirements were stated or agreed to by the product owner.
- **(Inferred)** means it follows from other decisions but was never stated.
- **(Proposed)** means it was suggested during drafting and has not been confirmed.

## Versions

| Version | What it is |
| --- | --- |
| Alpha | The web game first played live on 2027-01-01. One game for everyone, no teams. See [alpha.md](alpha.md) |
| Beta | The alpha plus email login with a permanent username, ready to share publicly. See [beta.md](beta.md) |
| First release | The long-term product described in the other documents |

## Principles

1. **The team is the focus.** The global competition is secondary.
2. **Team rules should never help a global score.** Where the two conflict, the team rule should be neutral or a handicap globally, to encourage team play.
3. **The platform decides what was played.** Teams vote on their own rules and boards, not on the setlist.
4. **Work well on a bad connection.** Venues are congested, so send as little data as possible.
5. **Board changes after lock are exceptions.** The rules should discourage them.
6. **Free, always.** No ads, payments, or subscriptions. Donations toward server costs are possible, but not planned.

## Scope

**First release**

- iPhone and iPad, through the Apple App Store, with a polished iPhone experience as the priority
- The web game that began with the alpha
- Free to download and play, with no in-app payments
- One show at a time
- Team play, solo play, and the opt-in global competition

**Not in the first release**

- Two-factor authentication
- Teams or scores that carry over between shows
- An unlimited song library, such as Spotify's
- Band logos or graphics (not expected to be needed)

## Glossary

| Term | Meaning |
| --- | --- |
| Board | A player's 5x5 bingo card for one show |
| Canon | Songs in the platform's song library |
| Write-in | A cover song typed in by a player because it is not in the library |
| Dead square | A square that can never be marked |
| Team lock | When a team's boards and roster freeze |
| Global lock | When boards freeze for the global competition |
| Play | A song the platform has recorded as played |
| Tease | A brief quote of one song inside another |
| Bust-out | A song played unexpectedly after a long absence |
| Shared square | One square holding two associated songs, such as Mike's Song and Weekapaug Groove |

## The original prototype

The alpha was built on the repo's original prototype, and reuses its framework, database setup, and board logic. The prototype's account pages are closed and its old card screens are no longer used.
