# Campaign verification

**December 15, 2026 · 30 of 30 browser tests passed.** Playwright ran each of 15 scenarios on desktop and in an emulated Pixel 7 viewport. The [configuration](../web/playwright.config.ts) uses reduced motion. The local Windows run used Edge. The [release workflow](https://github.com/VillaAlexTor/TejiendoTuPueblo/actions/runs/49391145424) also passed on Linux with Chromium.

| Test group | Desktop | Mobile emulation | What the tests cover |
| --- | ---: | ---: | --- |
| [Cover and demo](../web/e2e/landing.pw.ts) | 7/7 | 7/7 | Keyboard navigation, short screens, saved settings, bilingual playback, captions, eight routes and practice without changing a save |
| [Campaign](../web/e2e/campaign.pw.ts) | 5/5 | 5/5 | Offline investigations, reload, the final hammer piece on a short screen, the bridge, defeat, retry, victory and unavailable browser storage |
| [Guide](../web/e2e/guide.pw.ts) | 3/3 | 3/3 | Bilingual plaza chat, a service failure during a follow-up, context changes, private details and rate limits |

## From player feedback to a regression test

A player reported getting stuck at seven hammer pieces on a short screen. The workbench now scrolls to the last slot. The campaign suite restores that state, checks the final placement and verifies that the player can continue.

## What the results mean

The [practice sequence](https://villaalextor.github.io/TejiendoTuPueblo/#mara) pairs a pharmacy payment request with a replacement QR code for a school trip. It lets players try the same verification habit in two settings. The preview stores no responses.

These figures measure scripted browser behavior. Mobile coverage uses emulation. The results include no physical-device measurements, first-time participant statistics or attributed quotations. The [guide evaluation](guide-evaluation.md) reports its separate synthetic test set.

## Reproduce the run

After installing the [web prerequisites](../BUILD.md), run the following from `web`.

```bash
npm run build -- --base=/TejiendoTuPueblo/
npm run test:campaign
```
