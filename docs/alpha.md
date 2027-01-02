# Alpha: What Is Live Now

This describes the game as it runs at https://phish.bingo. The other documents describe the long-term product, which includes teams, voting, and an iPhone app. Where they differ, this file is what players see today.

## Timeline

| Show | What we ran |
| --- | --- |
| 2026-12-31 | Bingo boards shared as images and scored by hand |
| 2027-01-01 | First live web game, with 9 players in the results. No Bingos |
| 2027-01-02 | Second live game, for the band's 100th show at Madison Square Garden |

The beta begins when email login ships. See [beta.md](beta.md).

## Joining

- **ALPHA-1** Players enter a nickname and an email address. Emails are not verified and never shown to other players.
- **ALPHA-2** Nicknames are unique within one show, not across shows.
- **ALPHA-3** The browser remembers the player for 90 days with a private ID. At the next show, they get a new board with one tap.
- **ALPHA-4** A player who changes browsers or clears their data cannot get back into their board.
- **ALPHA-5** Players can join until the show is over. Anyone who joins after lock is labeled "joined late". Their board starts at least three songs from a Bingo, and songs already played count.

## Boards

- **ALPHA-6** Every board starts filled with 24 random songs. More frequently played songs are more likely to appear. Songs already played in the same run at that venue are left out.
- **ALPHA-7** The center square is free. It counts toward a Bingo but earns no points.
- **ALPHA-8** A song can appear only once on a board. A song already played that night cannot be added, and a square whose song was played cannot be changed.
- **ALPHA-9** Boards lock at a set time, usually 7:30 PM Eastern. Changes reopen between sets and before the encore, and close when the host starts the next set.
- **ALPHA-10** Changes made without a signal are kept and sent when the connection returns.

## Scoring

| Event | Points |
| --- | --- |
| Any song on the board | 100 |
| Unlikely: already played in this run | 200 |
| Bust-out: not played in 75 or more shows | 300 |
| First Bingo on a board | 1,000 |
| Each additional Bingo | 500 |

- **ALPHA-11** There are two competitions: the first Bingo, and the most points when the show ends. Ties are shared.
- **ALPHA-12** A Bingo is five in a row: across, down, or diagonal. Four corners does not count.
- **ALPHA-13** Teases do not count. A song counts once, even if it is played twice.
- **ALPHA-14** Every song is separate. There are no special rules for associated songs.

## Screens

- **ALPHA-15** The game page shows the lock countdown or the time since the set or break began, the player's board, all scores, and the songs played. Any player's board can be opened.
- **ALPHA-16** With one or two songs left, the page lists the songs needed for a Bingo.
- **ALPHA-17** Each song played shows how many players had it, and who.
- **ALPHA-18** Past shows have their own pages, with final scores, boards, and setlists. Arrows move between shows.
- **ALPHA-19** Open pages check for updates every 15 seconds while on screen.

## Hosting a show

- **ALPHA-20** One host, signed in with a private key, enters songs as they are played, undoes mistakes, and moves the show through its stages.
- **ALPHA-21** Stages are: Set 1, Waiting for Set 2, Set 2, Waiting for encore, Encore, and Show over. Three-set shows are not supported yet.
- **ALPHA-22** Songs listed on Phish.net appear as suggestions. Nothing counts until the host confirms it.
- **ALPHA-23** The host can see how many songs each player changed before lock, at setbreak, and before the encore.

## Infrastructure

| Part | Service |
| --- | --- |
| Website and server code | Netlify, Free plan |
| Database | Supabase (Postgres) |
| Song and setlist data | Phish.net API v5 |
| Domain | Namecheap |
| Email | MXroute |

- Each production deploy uses 15 of the Free plan's 300 monthly Netlify credits, so changes are grouped. Nothing is deployed during a live game unless something is broken.
- After each show, the finished game is saved in the repo with that night's song points. This must happen before the song list is refreshed, because what counts as unlikely changes every night.

## Known limits

- Every update includes every player's board, so data use climbs quickly as players join. This must change before the game is shared publicly.
- The host cannot remove a player or a nickname.
- Players cannot recover a board on a new device.
- Each new game and song list is set up by hand.
