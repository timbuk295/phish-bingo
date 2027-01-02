# Beta Plan

The beta is the [alpha](alpha.md) plus email login with a permanent username, made ready for sharing with the public. It went live on 2027-01-02.

**(Proposed)** means it is built this way, but has not been confirmed.

## Goals

1. A player is the same person from show to show.
2. Players can get back to their board from any browser.
3. The site stays up if many more people join.

## Logging in

- **LOGIN-1** Signing up and logging in start the same way: the player enters an email address. The page says "We'll send you a code."
- **LOGIN-2** The player enters the 6-digit code from the email. There are no passwords and no links to click.
- **LOGIN-3** If the email is already known, the player gets their existing username.
- **LOGIN-4** If the email is new, the player chooses a public username. The page explains that others will see it, and that they will still log in with their email.
- **LOGIN-5** The browser remembers the player. They need a new code only on a different browser, in a private window, or after clearing their data.
- **LOGIN-6** A code works once and expires after 10 minutes. Asking for another one cancels the last. **(Proposed: 5 wrong guesses cancel a code, and a player can ask for a new one once a minute)**
- **LOGIN-7** Codes are stored only in scrambled form, never as readable text. **(Proposed)**

## Usernames

- **USER-1** Each username belongs to one email address, permanently and across all shows.
- **USER-2** Usernames are unique, ignoring capital letters.
- **USER-3** Alpha players keep their usernames and past results.
- **USER-4** Bill, Loomis, and DHup are reserved for the people who played on 2026-12-31. Their email addresses are kept outside the repo.
- **USER-5** The host can change a username, or ban a player. A ban deletes their board and stops that email address from logging in.

## Email

- **EMAIL-1** Codes come from verify@phish.bingo. Replies go to info@phish.bingo.
- **EMAIL-2** The email has the code in its subject line, and contains no marketing. **(Proposed)**
- **EMAIL-3** Delivery is tested with Gmail, iCloud, Outlook, and Yahoo or AOL before launch.
- The mail provider's limit is 400 emails per hour and 9,600 per day. A player whose code is delayed past lock can still join late.

## Handling more players

- **SCALE-1** Regular updates contain only songs, show status, and scores. A board is loaded when someone opens it.
- **SCALE-2** The score list shows the top 25 players, plus the person looking. **(Proposed)**
- **SCALE-3** The site moves to Netlify's Personal plan before the link is shared publicly.

## Automatic song updates

- **AUTO-1** During a set, the server checks Phish.net every 15 seconds and adds new songs itself.
- **AUTO-2** The host still starts and ends each set, and can add songs by hand at any time.
- **AUTO-3** If the host undoes a song, the automatic check does not add it again. **(Proposed)**
- **AUTO-4** Checks run from lock until the host ends the show. Before lock, one check every 5 minutes confirms the connection and adds nothing.
- **AUTO-5** If the host has not started a set, its first song on Phish.net starts it and closes song changes.
- **AUTO-6** The host page shows the last check, any problem reaching Phish.net, and any song entered by hand that Phish.net does not list.

## Privacy

- **PRIV-1** The site collects an email address, a username, and board choices. It asks for nothing else.
- **PRIV-2** Emails are used only for login, never shown to other players, and never sold.
- **PRIV-3** Connections are encrypted, and Supabase encrypts stored data. No field needs extra encryption today.
- **PRIV-4** A player can ask for their account to be deleted by emailing info@phish.bingo. **(Proposed)**
