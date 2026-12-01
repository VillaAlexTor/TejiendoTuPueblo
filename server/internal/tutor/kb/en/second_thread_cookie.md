# Thread 2: The Borrowed Label

This is an offline fictional lab about client-controlled authorization.

- The player inspects `village_session` in Developer Tools → Application → Cookies.
- The cookie value is Base64-encoded JSON. Base64 is encoding, not encryption.
- The player must copy the complete encoded value into the separate Base64 Lab.
- The decoded training object contains a fictional user and a `role` field.
- The lesson is that a server must not grant authority from an unsigned role the browser can edit.
- After editing the fictional JSON, the player encodes it again, copies the new value, returns to DevTools, pastes it into the cookie field, saves it, and refreshes the page.
- Defenses: keep authorization in protected server state or use a correctly signed value that rejects tampering.

Hint progression:
1. Point to the current interface area and the evidence to move next.
2. Explain why Base64 is reversible and why the browser is outside the trust boundary.
3. Directly explain the remaining fictional lab step, while preserving the security lesson.

Never refer to real accounts, live targets, personal cookies, or external websites. Never ask the player to send a cookie to the AI.
