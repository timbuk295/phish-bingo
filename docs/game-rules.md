# Game Rules

See [README.md](README.md) for the glossary and the meaning of **(Inferred)** and **(Proposed)**.

## Boards

- **BOARD-1** A board is a 5x5 grid with a free square. **(Inferred: 5x5, with the free square in the center)**
- **BOARD-2** A player has exactly one board per show, used for both team and global play.
- **BOARD-3** The board for the next show opens only after the current show ends.
- **BOARD-4** Teammates may choose the same songs, and may even have identical boards.
- **BOARD-5** Boards can start pre-populated with songs of average to good likelihood, in random order. Whether they do is a possible team rule.
- **BOARD-6** Blank squares are auto-filled at lock. What they are filled with is a possible team rule. **(Proposed options: likely songs as the default, least-likely non-cover songs, or dead squares)**
- **BOARD-7** If global lock comes before team lock, blanks on a global player's board are filled at global lock. **(Proposed)**

## Locks

- **LOCK-1** Boards lock at a set time before each show begins.
- **LOCK-2** The global lock time is fixed by the platform.
- **LOCK-3** A team can vote to set its own lock time, which may differ from global.
- **LOCK-4** The team roster also freezes at team lock. No one can join or leave afterward.

### Changes after team lock

- **LOCK-5** A change takes effect only if the team votes to accept it. A change can be swapping the positions of squares or replacing a song.
- **LOCK-6** A song on the board that has already been played cannot be moved or replaced.
- **LOCK-7** A song that has already been played cannot be added to the board.
- **LOCK-8** "Already played" means the platform has recorded the play. If a team approves a song in the moments before it is recorded, that is the team's business.

### Changes after global lock

- **LOCK-9** Any change to a board after global lock disqualifies that player from global for that show. This applies even if the team has not locked yet.
- **LOCK-10** The app warns the player before a change that would disqualify them. **(Proposed)**

## Teams

- **TEAM-1** A team has 2 to 20 players. The maximum may change later.
- **TEAM-2** Playing alone is solo play, not a team of one.
- **TEAM-3** Players join a team through a shared link or a short code (for example, 4 letters).
- **TEAM-4** A player can be on only one team per show, for now.
- **TEAM-5** Teams exist for a single show. Players manage regrouping for the next show themselves.
- **TEAM-6** If a teammate stops participating after lock, the team lives with it. The roster and the majority needed do not change.

## Voting

One voting system handles team rules and smaller decisions.

- **VOTE-1** A vote passes with a majority of the whole team, meaning more than half. Players who have not voted effectively count as "no".

| Team size | Votes needed |
| --- | --- |
| 2 | 2 |
| 3 | 2 |
| 4 | 3 |
| 5 | 3 |
| 6 | 4 |
| 7 | 4 |
| 20 | 11 |

- **VOTE-2** Votes have no time limit.
- **VOTE-3** A proposal to add a song is void if that song is played before the vote passes. This risk is the player's.
- **VOTE-4** A proposal is also void if the song being moved or replaced is played first. **(Inferred from LOCK-6)**
- **VOTE-5** Teams vote on:
  - Team rules, including lock time
  - Write-in cover songs
  - Instant-win free squares, both accepting them and deciding whether they happened
  - Board changes after team lock

## Team rules

Each rule is adopted by team vote.

| ID | Rule | Options or effect |
| --- | --- | --- |
| **RULE-1** | Lock time | The team chooses its own |
| **RULE-2** | Game end | Play on for points until the show ends (default), or the first Bingo ends the game |
| **RULE-3** | Instant-win free square | See below |
| **RULE-4** | Four corners | Marking all four corners is a win |
| **RULE-5** | Set opener bonus | See below |
| **RULE-6** | Associated songs | Only one allowed on a board, both allowed separately, or both share one square |
| **RULE-7** | Teases | Whether a tease counts, and how much |
| **RULE-8** | Pre-populated boards | On or off |
| **RULE-9** | Blank squares | See BOARD-6 |
| **RULE-10** | Two versions of one song | Count as the same song, or as different songs. Applies to Axilla and Axilla (Part II), and to The Curtain and The Curtain With. If Axilla's two parts count as different and both are played at one show, a large bonus applies |
| **RULE-11** | Nipple triple | Extra points if Punch You in the Eye, Fee, and The Sloth are all played at the same show, which is extremely rare |
| **RULE-12** | Bust-out required | Every board must include at least one bust-out |

### Instant-win free square

- **RULE-3a** Each player writes an absurd prediction in their free square. If it happens, that player wins automatically.
- **RULE-3b** The team votes to accept or reject each prediction.
- **RULE-3c** The team later votes on whether it happened. This is the only event a team judges for itself.
- **RULE-3d** Without this rule, the square is a regular free square. **(Inferred)**

Examples: "Taylor Swift joins them on stage", "Lushington bustout", "Whistling without the rest of Reba", "Fishman wears a suit".

### Set opener bonus (experimental)

- **RULE-5a** A square holding a set opener counts as two squares toward any line through it.
- **RULE-5b** A row, column, or diagonal through that square needs 4 marked squares instead of 5. Four corners needs 3 instead of 4.

### Shared squares

- **RULE-6a** For the team, a shared square is marked when either song is played.
- **RULE-6b** If both are played, it still counts as one square.

## Scoring

- **SCORE-1** By default, play continues until the show ends and multiple Bingos are possible.
- **SCORE-2** A Bingo is worth points, and other achievements can earn points too. Values are to be determined.
- **SCORE-3** Scores are per show.
- **SCORE-4** Scoring is expected to be adjusted over time, so point values should be easy to change.
- **SCORE-5** A bust-out earns extra points.

## Global competition

- **GLOBAL-1** Global has one fixed set of rules for everyone.
- **GLOBAL-2** Global is opt-in for team players.
- **GLOBAL-3** Solo players can compete globally without a team.
- **GLOBAL-4** Global is scored on points and runs until the show ends.
- **GLOBAL-5** The first global Bingo is announced as a separate competition. It requires five squares in a line, may include the free square, and uses no special rules.
- **GLOBAL-6** Ties are fine, including ties among many players. There is no tiebreaker.

### How team choices count globally

| Team choice | Global treatment |
| --- | --- |
| Instant-win free square | Regular free square |
| Write-in cover | Dead square, to start (see [song-data.md](song-data.md), PLAY-5) |
| Shared square | Marked only if **both** songs are played, and counts as one square |
| Board change after global lock | Player is disqualified from global |
| Four corners, set opener bonus | Ignored **(Inferred from GLOBAL-1 and GLOBAL-5)** |
