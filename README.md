# The Fourth Keeper

[Play the game](https://bkotrys.github.io/advent-of-slop-15-public-detective/) · [Advent of AI Slop, Day 15 — Public detective](https://advent-of-slop.quesma.com/day/15/)

**Flannan Isles, 15 December 1924.** Detective Nell Shaw has come to her late father’s house. Three keepers disappeared here twenty-four years ago. Tonight the watch book has a fourth name.

Choose one of three evidence trails. Search the house, compare the records, work the safe and listen to what her father recorded. There are three possible endings on every trail. Headphones help locate sounds. The key audio clues also appear in writing.

## Controls

Walk with **WASD** or the **arrow keys**. Move the mouse to look around. Aim at a glint and click or press **E** to investigate. **N** opens the notebook, **F** toggles the torch, **M** toggles sound and **Esc** closes a document or pauses. Press **Tab** to free the cursor, then click the room to resume mouse look. If the browser limits mouse movement, hold the cursor at the edge of the game to keep turning.

On touchscreens, walk with the left thumbstick, drag to look and tap a glint. The notebook’s **Walk there** option can guide you to the next clue.

## The public record

The Northern Lighthouse Board’s [Flannan Isles inquiry](https://www.nlb.org.uk/history/flannan-isles/) includes the relief ship’s telegram, Joseph Moore’s letter and Robert Muirhead’s report. The game adapts these accounts into clues. See also the [Board’s lighthouse history](https://www.nlb.org.uk/lighthouses/flannan-islands/). The cause of the disappearance remains uncertain.

Nell, her father, the 1924 house and the haunting are fictional. The documents are paraphrases and reconstructions. The [cover](./public/art/night.jpg) and [imagined photographs](./public/art/plates.jpg) were made with OpenAI image generation for this story.

## Materials and sound

- [Poly Haven](https://polyhaven.com/license) supplied the CC0 textures for [floorboards](https://polyhaven.com/a/old_wood_floor), [worn wood](https://polyhaven.com/a/wood_table_worn), [wallpaper](https://polyhaven.com/a/decrepit_wallpaper), [panelling](https://polyhaven.com/a/dark_paneled_wood), [plaster](https://polyhaven.com/a/damaged_plaster), [leather](https://polyhaven.com/a/brown_leather) and [brick](https://polyhaven.com/a/red_brick).
- The CC0 Freesound recordings are [slow breathing by Artmasterrich](https://freesound.org/people/Artmasterrich/sounds/345459/), [work boots on wood by Stefan021](https://freesound.org/people/Stefan021/sounds/798870/) and [a thunderstorm at a window by Colonnades](https://freesound.org/people/Colonnades/sounds/856192/), trimmed for the rain loop.
- The bundled fonts are [EB Garamond](https://fontsource.org/fonts/eb-garamond), [Special Elite](https://fontsource.org/fonts/special-elite) and [IBM Plex Mono](https://fontsource.org/fonts/ibm-plex-mono).

## How it was made

Codex using GPT-6 built the game from the [Advent template](https://github.com/QuesmaOrg/advent-of-slop-template). TypeScript constructs the rooms and objects in [Three.js](https://threejs.org/). Web Audio mixes breathing, spatial footsteps, room reflections and synthesised sounds. The game runs in the browser with WebGL 2.

Day 15 token usage through local testing was approximately 171,000 uncached input tokens, 16.68 million cached input tokens and 55,000 output tokens, from the Codex session counters.

Run `pnpm install`, then `pnpm dev`. Use `pnpm build` to typecheck and build. GitHub Actions publishes `dist/` to GitHub Pages on pushes to `main`.
