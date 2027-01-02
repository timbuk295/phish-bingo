# App Experience

See [README.md](README.md) for the glossary and the meaning of **(Inferred)** and **(Proposed)**.

## Main game screen

A player sees:

- **UI-1** Their own board.
- **UI-2** A list of the other players on their team and each one's progress. Tapping a player opens that player's board.
- **UI-3** A list of things they need to vote on, which opens into the different types of votes.
- **UI-4** Show status:
  - Current date and show location
  - A countdown clock before the show, or a count-up clock once it has begun
  - Current set number, or encore
- **UI-5** Lock countdowns: one for the team and one for global. The global clock is hidden for players who have not opted in.

**Measuring progress (Proposed):** show the fewest squares a player still needs for a win. This is simple to calculate and works with the four corners and set opener rules.

## Inside a square

- **SQ-1** The chosen song's name
- **SQ-2** The likelihood of it being played at this show
- **SQ-3** Voting status, if applicable
- **SQ-4** The square's history
- **SQ-5** Whether the song has been played
- **SQ-6** A special indicator if the song would be a bust-out, showing that it is worth extra points

## Choosing songs

- **PICK-1** Players search the song library stored on their device.
- **PICK-2** Search matches any form of a song's name: full title, short names, abbreviation, or emoji.
- **PICK-3** Choosing an extremely unlikely song shows a warning, such as a red exclamation mark or yellow triangle, along with the reason. Examples: "Played last show", "Not played since 1985".
- **PICK-4** The warning does not block the choice.
- **PICK-5** A cover that is not in the library can be written in with its title and artist. The team votes to accept it.
- **PICK-6** Players can choose from a list of bust-outs, without having to search for one by name.

## Viewing the board

- **VIEW-1** Players can shrink the board and move around it.
- **VIEW-2** Song names change form to fit the space available. See [song-data.md](song-data.md), NAME-1.
- **VIEW-3** Tapping a square always shows the full song name. **(Proposed, because single-letter names will repeat)**

## Global results

- **GVIEW-1** Players can open the boards of global winners.
- **GVIEW-2** Players cannot view other strangers' boards, or see who else is playing.
- **GVIEW-3** On winners' boards, strangers see only "Free" and "Write-in" in place of text a player typed. **(Proposed, for privacy and to limit moderation)**

## History

- **HIST-1** Players can look at their own past shows, including their teammates for each one.
- **HIST-2** The platform records how many songs each player changes from their original random board before lock.
- **HIST-3** The platform separately records how many songs each player changes during each break: between sets and before the encore.

## Accounts and privacy

- **ACCT-1** Each player logs in with their email address and a one-time code. There are no passwords. See [beta.md](beta.md).
- **ACCT-2** Each player has a username. Other players see only the username, never the email address.
- **ACCT-3** Usernames are unique, and each belongs permanently to one email address.
- **ACCT-4** Two-factor authentication is not needed for now.

## Connectivity

- **NET-1** The song library is stored on the device, so search and song entry respond quickly.
- **NET-2** The app checks for library updates when it loads.
- **NET-3** Library updates may also be pushed to players who have the app open. This was raised as a question and is not settled.
- **NET-4** Song plays are pushed to players in real time.
- **NET-5** Data exchange is kept as small as possible, to suit congested venues.
- **NET-6** Votes and changes made without a signal are saved and sent when the connection returns. The server's record decides what came first. **(Proposed)**
