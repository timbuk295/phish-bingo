# Song Data

See [README.md](README.md) for the glossary and the meaning of **(Inferred)** and **(Proposed)**.

## Song library

- **DATA-1** Song and setlist data comes from Phish.net.
- **DATA-2** The platform keeps its own additions to that data: short names, likelihoods, and special rules or associations.
- **DATA-3** The Phish.net copy is kept unmodified. Our additions are stored separately and linked by song ID, so an update from Phish.net never overwrites them. **(Proposed)**
- **DATA-4** Cover songs are allowed in squares. Covers that are not in the library are handled as write-ins.
- **DATA-5** Write-ins are not part of canon and do not count globally, for now.

## Short names

Long titles do not fit on a small board, so each song can have several forms.

- **NAME-1** Forms run from longest to shortest: full title, one or more shorter names, and an emoji.
- **NAME-2** An emoji, or combination of emojis, belongs to only one song.
- **NAME-3** A song with no emoji uses its shortest name. If that is still too long, it uses a raw abbreviation or a single letter.
- **NAME-4** Single letters may repeat across songs. **(Proposed)**
- **NAME-5** Every form works in search.
- **NAME-6** Short names and emojis will be created collaboratively at a later stage.

Examples so far:

| Full title | Shorter names | Emoji |
| --- | --- | --- |
| Split Open and Melt | SOAMelt, Melt | 🫠 |
| Scent of a Mule | SOAMule, Mule | 🫏 |
| Stealing Time From the Faulty Plan | Stealing Time, StlTime | 🥷🕰️ (tentative) |
| Meatstick | MtStk | 🍖 |
| Meat | | 🥩 |
| You Enjoy Myself | YEM | 🙋 |
| Story of the Ghost | SOTGhost, SOTG | 👻 |
| Sparkle | Sprkl, Spl | ✨ |
| Punch You in the Eye | PYITE | 😜🥊 |
| Back on the Train | BOTT | 🚂 |
| Seven Below | 7 | |
| The Squirming Coil | Coil | 🌀 |
| Big Black Furry Creature from Mars | BBFCFM | |

## Song associations

Some songs are strongly linked:

- **ASSOC-1** Mike's Song is almost always followed by Weekapaug Groove.
- **ASSOC-2** Tweezer is linked to Tweezer Reprise, but the reprise is more likely to come at a later show than Weekapaug Groove is.
- **ASSOC-3** Teams decide how associated songs may be used on a board. See [game-rules.md](game-rules.md), RULE-6.
- **ASSOC-4** Axilla and Axilla (Part II) are two versions of one song and are unlikely to be played at the same show. Teams decide whether they count as the same song or as different songs. See [game-rules.md](game-rules.md), RULE-10.
- **ASSOC-5** The Curtain and The Curtain With are two versions of one song and would never both be played at the same show. The same team choice applies (RULE-10).

## Likelihood engine

The platform builds its own engine from Phish.net data and some basic rules. It will be updated on an ongoing basis.

- **LIKE-1** Likelihood is stored per song, per show.
- **LIKE-2** Likelihoods are locked for the length of a show and recalculated after it ends.
- **LIKE-3** Past likelihoods are kept, so the engine's predictions can be compared with what was played.
- **LIKE-4** The platform flags songs that would be a bust-out: not played in a long time, and unexpected. In the alpha, a song counts as a bust-out at 75 or more shows since it was last played.

### Starting rules

| Situation | Effect on likelihood |
| --- | --- |
| In current rotation (played 2 or more times in the past year) and not played at the last show | Likely |
| Played in a prior year | Still fairly good, and lower the further back its plays are |
| Played at the last show | Extremely unlikely, with a warning |
| Not played in decades | Extremely unlikely, with a warning |
| Tweezer was played, but Tweezer Reprise has not been since | The reprise rises with each following show |
| Same as above, on the last night of a multi-night run at one venue | The reprise is extremely likely |

These patterns should be confirmed against song histories and setlist data.

## Live plays

- **PLAY-1** The platform alone decides when a song or tease counts as played. Teams do not vote on this.
- **PLAY-2** Play data may be gathered from several sources.
- **PLAY-3** Plays are pushed to all players in real time.
- **PLAY-4** The platform also records the current set or encore, and which song opened each set. **(Inferred from UI-4 and RULE-5)**
- **PLAY-5** If the band plays a cover that is not in the library, the platform may later search write-ins for close matches on title or artist. Until then, write-ins are dead squares globally.
- **PLAY-6** The platform team needs a way to record and correct plays during a show. **(Inferred)**
