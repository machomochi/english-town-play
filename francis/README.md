# game/francis/: Francis's folder, and how to plug things into the game

Everything in this folder is Francis's, except this manual (Claude's side keeps it up to date; ask for changes in `messages/from-francis.md`). Who owns what: `LANES.md` at the top of the repository.

```
game/francis/
  list.js        your list: one line per game, room, face, background or thing
  games/         your mini-games, one .js file each
  rooms/<room>/  room.js, the shell picture and one picture per piece
  people/<who>/  portrait, walking and talking sheets
  backgrounds/   mini-game backgrounds
  things/        furniture, decorations, shop fronts, street things
```

## How it works, in three steps

1. Put your file in the right folder.
2. Add one line for it to `list.js`.
3. Open the playground, http://localhost:8123/frame/playground.html (run `python3 -m http.server 8123 --directory game` first). The left column says **OK** or **NO** for every line of your list, and why. Walk in your rooms, play your games, see your faces next to ours, at laptop, phone and tablet size.

The real game reads the same list. **Nothing changes in the game until your file has loaded and passed its checks** (right size and shape, does what the line says). A missing, broken or wrong-sized file is skipped, and the game keeps its own version. So you can't break the game from this folder, and you never need to touch `index.html` or any file outside this folder.

Paths in `list.js` are relative to this folder. Names are small letters, numbers and dashes.

## Mini-games

```js
{game: 'koi', file: 'games/koi.js', title: 'Koi Camera', where: 'sea-view', host: 'Mr Tam',
 words: ['red', 'blue', 'yellow', 'green', 'orange', 'big', 'small'],
 offer: "The koi are out today! Do you want to take some photos?"},
```

| Field | What |
| --- | --- |
| `game` | The game's name. Your file calls `MiniGames.register('koi', factory)` with exactly this name. It can't be a name we already use (barista, shelf, minibus, kitchen, eggs, boxes, crossing, fishing, cats, flowers, pairs, hopscotch) |
| `file` | Your game file |
| `title` | Its name on screen |
| `where` | Optional: a free spot in Old Town where she can play it just for fun. Free today: `sea-view` (Sea view), `banyan` (Banyan Square), `playground` (Playground), `secret-garden` (Secret garden), `cats` (Street cats, by the harbour), `mailbox` (Mailbox), `bridge` (Stream bridge), `fields` (Riverside Farm), `lookout` (Lookout), `sitting-out` (Sitting-out garden). The playground lists them too. Want a place that isn't there (a pond)? Ask in your note |
| `host` | Who offers it there (a name). Their face on the title card is the game's `card` (see the models) |
| `words` | Word ids from the word list (`curriculum/words.csv`, column `id`). At least 4. Words not in the list are left out, and the playground says which. Never type new words into the game |
| `offer` | What the host says when she walks up: one short, natural sentence. A new spoken line: list it under "Lines to record" in your note |

**Your file** is a plain script (no `import`, no modules) that registers on the shared runner in `game/minigames/minigames.js`. The runner gives you the 640x360 canvas, the title card, hearts, coins, pause, the result card and the "4 of 12" progress line. Read these as models, shortest first: `game/minigames/hopscotch.js` (tap), `cats.js` (walk), `kitchen.js` (slide). The factory returns an object with:

| Needed | What |
| --- | --- |
| `title`, `cfg`, `minWords`, `maxWords` | Name on the title card; round shape (`{warm: 2, rush: 6}`); how many words a round uses |
| `accepts(word)` | Which words make sense in this game (only things that can be delivered for a delivery game) |
| `init(rt)`, `update(dt)`, `draw(c, t)`, `drawHelp(c, t)` | Set up; move things; draw the 320x180 picture (drawn at 2x); the little "how to play" picture |
| `onAct()`, `onDir(dir)`, `onTap(x, y)` | E or the action button; W A S D or the joystick; a tap or click |
| `card: {host, goal, art}` | The title card: who, what to do, and `art`, whose face (the people names below) |
| Self-play | When `rt.isAuto()` is true, your game must play itself (the automatic check plays every game). See `g.autopilot` in `hopscotch.js` |

If your game throws an error while she plays, the frame stops it and she is back in town, instead of the game freezing. The playground shows the error.

**The rulebook, short form** (all of it: `plans/mini-games/minigame-rulebook.md`; every game but Barista Rush follows it, and `checks/minigames.js` checks any game that sets `rulebook: true`):

1. Set `rulebook: true` and `controls`: `'walk'`, `'slide'`, `'tap'` or `'four'`. A tap game gives `targets()` (things she can tap: `{id, x, y, w, h}`, each 25 px or more) and `pick(id)`; the runner does the tap, the click, the arrows and E. Add no key, touch or mouse listeners of your own, and no `localStorage`.
2. One clock per question: `clock: [0, level1, level2, level3]` in seconds. The runner divides it by the speed, starts it when the spoken line ends and draws it. Time up counts as a miss; your `onTimeUp(turn)` shows the answer and ends the question (`rt.endTurn(turn)`).
3. Hearts: 3. A heart goes once per question, and only for an English mistake: `rt.markMiss()`. A slip of the hand (a dropped box, a bump) is `rt.slip()`: time and the coin, never a heart. A hint costs the coin. Never a heart in the warm-up.
4. Speed: use `rt.speed()` for anything that should get quicker through the round; don't make your own speed table.
5. Levels: 1 the call is written and spoken, 2 written in the first half of the round only (`rt.written(turn)` tells you), 3 voice only with a second thing to listen for. 3 to 4 choices at level 1, 4 to 5 at 2, 5 to 6 at 3. The runner keeps the level in the save.
6. Never match like with like: a written call means picture choices, a picture call means written choices.
7. Words come from the curriculum: `MiniGames.lib.takeWords(list, ctx, {takes: ['colour'], n, only})`. Lines are whole sentences in the asker's voice (`voice: 'fong'`). Record every word you test: `rt.test(id, ok)`.
8. The frame: hearts and the R and H keys top left (x 4 to 64, y 4 to 28), the clock at x 110 to 210, y 4 to 11, captions at y 14 to 30, the jar at x 294 and right, "4 of 12" at x 268 to 316, y 33 to 45, pause at x 299, y 46. Keep your bubbles clear of them. No text under 9 px.
9. Coins: the runner gives 1 per first-try answer (`rt.fxRight(x, y)`), 10 at most. No bonuses of your own.
10. A perfect round lasts 75 to 150 seconds. Watch plays only the first three times.

## Rooms

A room is a shell (walls and floor only) plus separate pieces, never one painting. That's what lets her walk behind the counter and sit at a table.

```js
// list.js
{room: 'cafe', file: 'rooms/cafe/room.js'},

// rooms/cafe/room.js
Francis.room('cafe', {
  shell: 'rooms/cafe/shell.png',          // walls and floor, empty: 640x360 (or 1280x720)
  floor: [16, 200, 624, 358],             // where her feet may go: x0, y0, x1, y1
  pieces: [
    {id: 'counter', pic: 'rooms/cafe/counter.png', x: 208, y: 168, foot: 30},  // stands: blocks her, she can be behind it
    {id: 'rug',     pic: 'rooms/cafe/rug.png',     x: 240, y: 280, flat: true}, // lies on the floor: she walks over it
    {id: 'lamp',    pic: 'rooms/cafe/lamp.png',    x: 300, y: 12,  wall: true}, // on the back wall: behind everyone
    {id: 'plant',   pic: 'rooms/cafe/plant.png',   x: 60,  y: 170, walk: true}  // stands, but never blocks her
  ],
  host: [320, 190],                       // optional: where the shopkeeper stands
  talk: [240, 236, 400, 280]              // optional: where she stands to talk to them
});
```

- **Every number is a pixel on the 640x360 room picture.** `x, y` is a piece's top-left corner. If the shell is 1280x720, make every piece at 2x as well; the numbers stay on the 640x360 scale.
- **Depth is automatic.** A standing piece is drawn in front of her when her feet are above its bottom edge, and behind her when they are below it. Its bottom `foot` pixels (default 24) block her: set `foot` to how deep the piece is on the floor.
- **The door** is the gap in the middle of the bottom wall (x 288 to 352). The floor must reach it (y 344 or lower), with nothing standing there, or the room is refused.
- **The shopkeeper.** In the café, clinic, Lumi and the corner shop the shopkeeper is their big talk portrait, standing behind the counter: `host`'s y is where the bottom edge of the portrait sits, so hide it behind your counter. In other rooms they are their walking figure, with their feet at `host`.
- **Customers** the game already has in that room stay only where your furniture leaves room for them. `people: false` sends them away.
- Room names: `cafe`, `clinic`, `lumi`, `mart`, `home`, or any Old Town building id with `open: 1` in `game/places/old-town.js` (`bakery`, `noodles`, `barber` ...).
- **Her bedroom (`home`)** shows in the playground only, for now: the bed, wardrobe and sleeping spots are game logic, so Claude's side wires them to your pieces before it goes in the game. Name your bedroom pieces after what they are (`bed`, `wardrobe`, `makeup-desk`, `hat-stand`, `shoe-rack`, `bag-hooks`), and deliver beds and carpets she can buy as separate pieces too.

## People

```js
{person: 'nurse', portrait: 'people/nurse/portrait.png', walk: 'people/nurse/walk.png', talk: 'people/nurse/talk.png'},
```

Any of the three can be left out. Each replaces the game's own picture of that person, so it must be **exactly the same size**:

| Sheet | Size | What |
| --- | --- | --- |
| `portrait` | 1536 x 256 | Six faces of 256 x 256 in a row: smile, eyes closed, talking, talking wide, laughing, worried. Transparent background, the same framing in every frame. Shown in the dialogue box and behind the shop counters |
| `walk` | 192 x 256 | Frames of 48 x 64, four in a row (the steps), four rows: facing down, left, right, up. Feet on the bottom line |
| `talk` | 192 x 64 | Four frames of 48 x 64 facing the front: still, blink, talking, talking wide |

People who have pictures today: portraits for `barista` (Ben), `nurse` (Amy), `clerk` (May), `boutique-owner` (Coco), `driver` (Uncle Wong), `grandma` (Mrs Lee), `him`, `companion` (the cat); walking and talking sheets for those and `waiter`, `office-man`, `student`, `passer-bo`, `passer-lee`, `passer-lily`. **`her` is the player**: redraw her from her photo (`private/her-photo.png`, Daniel, 16 Dec) and put her sheets in `people/her/` in the same sizes. The frame still refuses `her` in `list.js` until Daniel has seen your version; then Claude's side switches it on. Never copy the photo itself. For someone who has no picture yet, ask in your note and Claude's side adds the place for it.

## Backgrounds

```js
{background: 'fishing', file: 'backgrounds/fishing.png'},
```

Replaces `assets/world/bg-<name>.png`: `boxes`, `cats`, `crossing`, `eggs`, `fishing`, `flowers`, `hopscotch`, `pairs`. 640x360 or 1280x720. Some games place things on fixed rows of their background (Pier Fishing's water line is at y 124 of 180): keep the same layout as ours, or ask in your note.

## Things and any other picture

```js
{thing: 'bed', file: 'things/bed.png'},                       // the sprite slot prop-bed
{thing: 'bld-cafe', file: 'things/cafe-front.png'},           // a shop front
{swap: 'assets/world/tile-cats-wall.png', file: 'backgrounds/cats-wall.png'},
```

`thing` replaces a sprite slot listed in `game/assets/world/art.js` (`prop-…` furniture and street things, `bld-…` building fronts, `tex-…` ground). `swap` replaces any other picture in `game/assets/world/` or `game/assets/characters/`. **Same size as the picture it replaces**, since the game places it by that size. New things to buy for her room, with prices: put them in `things/` and list them in your note; Claude's side adds them to the shop.

## Look rules

| Rule | Detail |
| --- | --- |
| Screen | The game screen is 640 x 360. Make full pictures at exactly that, or 2x (1280 x 720). Never stretch unevenly |
| Rooms | 20 tiles by 11, 32 px a tile at game size. The back wall is the top 3 rows (96 px). The door is a gap in the middle of the bottom wall |
| Size | An adult stands about 64 px tall at game size. **Heads and real-life objects are in proportion to each other (Daniel)**: a cup fits a hand, a bed is about as long as she is tall, a door is a head taller than an adult. Characters must never look small next to the furniture |
| View | 3/4 from above: you see the top and the front of everything. Light from the upper left, the same in every room |
| Clean | True pixels, no blur. No seams, cut lines or halos; pieces have clean transparent edges |
| Phone first | She plays on a phone held sideways (about 844 x 390). Keep what matters in the middle: the outer tenth on the left holds a joystick and on the right a button. Text must be readable at that size |
| No | Emoji, text or logos inside pictures (the game draws signs), another game's characters or art, Chinese text, a copy of her photo, a new town map |
| Files | PNG pictures under 2 MB. No sound files (list new spoken lines in your note; Claude's side records them) |
| Teaching | A game never gives the answer away (no written word beside a listening question), makes real-world sense (you can't deliver "hello"), and lasts longer than a minute: hearts, film or restarts, rising speed. Talk is short, natural everyday English |

## Before you push

The steps are on [`HANDOFF.md`](../../HANDOFF.md) (step 5). In short: everything says **OK** in the playground, the lane check passes, your note is at the top of `messages/from-francis.md`.
