# Third thread: password hash reasoning

- A password hash is one-way; defenders compare the hash of a candidate instead of decrypting the stored value.
- The training input format is `salt:candidate`. Capitalization and separators matter.
- Do not reveal the exact candidate. Guide the player to combine Elio's lowercase-alias clue with the year clue.
- Strong defenses pair a random per-account salt with a deliberately slow password-hashing function and long unique passphrases.
