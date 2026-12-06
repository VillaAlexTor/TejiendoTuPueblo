# Weave Your Village web client

From this directory, use Node.js 24 or later and run `npm ci`, then `npm run dev`. The local address printed by Vite opens the bilingual landing page. Select **Enter game**, or append `?play` to that address, to open the campaign. The eight-thread campaign works with the optional API turned off.

React displays the missions, Phaser draws the village and TypeScript reducers in `src/engine` decide the results of player actions. Translations and mission content live in `src/i18n` and `src/data`. The client only needs `VITE_API_BASE_URL` when it calls a separately hosted guide. Provider credentials belong on the Go server.

For the controls, production link and complete test commands, see the [project README](../README.md). The [GenHacks handoff](../docs/DEVPOST.md) includes the demo and its caption files.
