# Open Questions

See [README.md](README.md) for the glossary. When an item is decided, move it into the matching document.

## Raised and deferred

1. **Point values.** What earns points besides a Bingo, and how much? (SCORE-2)
2. **Unfinished rule votes.** If a team has not finished voting on its rules by lock, do defaults apply? (VOTE-5)
3. **Teases.** How much does a tease count, and does it count globally? (RULE-7)
4. **Blank squares and pre-populated boards.** What are the final options and defaults? (BOARD-5, BOARD-6)
5. **Library updates.** Should they be pushed while the app is open? (NET-3)
6. **Prototype.** Build on it or start over?
7. **Bust-outs.** How long an absence qualifies, and how many extra points is it worth? Do the points apply globally, or only as a team rule? (LIKE-4, SCORE-5)
8. **Axilla bonus.** How many points is it worth if both parts are played at one show, and does a player need both on their board? (RULE-10)
9. **Nipple triple.** How many points is it worth, and does a player need all three songs on their board? (RULE-11)

## Found while writing

1. **Write-ins in team play.** The platform decides what was played, so how does a team's write-in get marked before close matching (PLAY-5) exists?
2. **Set openers.** Does the bonus apply to every set, and to the encore? (RULE-5)
3. **Instant win.** When a prediction comes true, does the game end even if the team chose to play on for points? (RULE-2, RULE-3)
4. **Late arrivals.** Can someone create a board after the show has started, and what can they compete in?
5. **Team of one at lock.** If no one else joins, does the player become a solo player?
6. **Lock limits.** Can a team set its lock after the show starts? (LOCK-3)
7. **Votes before team lock.** Does a majority use the team's size at that moment, and what happens to a passed vote when someone joins? (VOTE-1)
8. **Disqualification after winning.** If a player has the first global Bingo and then changes their board, do they keep it? (LOCK-9)
9. **Associated songs in solo play.** Can a solo player use a shared square, or only separate ones? (RULE-6)
10. **Corrections.** If the platform records a play by mistake, what happens to Bingos already announced? (PLAY-6)

## Future ideas

- Linking a series of games together for combined scores
- Working on boards for more than one show at a time. Storing likelihood per song, per show already allows for this. Next-show likelihoods would be provisional until the current show ends.
- Being on more than one team per show
- Matching write-in covers globally
- Web app

## Verify before release

- **Phish.net API terms:** whether this use, including storing a copy of the data on devices, is allowed.
- **Band policy:** whether the name "Phish" and song titles can be used in a free app.
- **Apple App Store rules:** requirements for apps with accounts (such as in-app account deletion) and for apps showing text written by users (such as reporting and blocking).
- **Emoji support:** newer emojis, such as 🫠 and 🫏, do not display on older iOS versions. This affects the minimum version supported.
