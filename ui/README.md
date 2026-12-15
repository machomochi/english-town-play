# EnglishTown interface kit (game/ui)

Built 15 December 2026 from `plans/ui-spec.md` (approved by Daniel): paper panels, Jersey 15 for titles, buttons, numbers and key caps, Andika for every word she is learning. Open `demo.html` to see every screen. Press N to step through them, or move the mouse to show the screen picker. Keys work as in the game.

Everything runs from `file://` with no network: no fetch, no modules, no font links. Fonts are bundled in `ui/fonts/` with their SIL Open Font License texts, which must stay beside them.

## Files

| File | What it is |
| --- | --- |
| `ui.css` | Font faces, colour tokens (`--et-ink`, `--et-paper`, `--et-gold` …) and every part as an `et-` class. Changes nothing until an element opts in. |
| `icons.js` | `window.Icons`: the pixel icon set. `Icons.el('heart', 2)` gives an SVG element; `Icons.fill(root)` turns every `<i data-i="heart" data-s="2">` into one. |
| `kit.js` | `window.UIKit`: the scale unit and builders for each part and screen. |
| `demo.html` | All six screens from the spec plus a parts sheet, on a stand-in café floor. |
| `fonts/` | Andika 400 and 700, Jersey 15, and their licences. |
| `parts/mission.js` | Today's mission: the paper note at the top right of the game and its popup (click or T). Loaded after `js/main.js`; uses `window.ET` and `window.UI`. |

Load order: `ui.css`, then `icons.js`, then `kit.js`.

## Scale

One interface unit is the stage width divided by 640, rounded down: 2 pixels on a 1366 by 768 laptop in fullscreen (F11), 3 on 1920 by 1080. Below 1280 wide it rounds down to quarter pixels instead, so a maximised browser window on the laptop (stage about 1111 wide) gets 1.5 rather than dropping to 1. Call `UIKit.fit(stageEl)` once; it sets `--u` on the stage, adds the `et` class and re-runs on resize. In CSS, a size of N units is `calc(var(--u) * N)`.

`fit` also snaps the Jersey 15 sizes. The font is drawn on a grid of 27 font pixels per em, so it is sharpest at 27, 54 or 81 pixels. `fit` picks the snapped size closest to the spec size within 20 percent, trying whole pixels first, then half pixels. Measured in Chrome: at 1366 wide the buttons and key caps are 27 px and titles 40.5 px; at 1920 wide the buttons and titles are 54 px and key caps 40.5 px.

Note: custom properties resolve where they are set, so put `--u` on the same element that has the `et` class (which `fit` does), not on a child.

## Parts (CSS classes)

- `et-panel`: paper panel with the notched ink outline and a hard shadow.
- `et-btn`: button. Add `red` (the one main button), `teal` (right answer), `navy` (sound), `sq` (square icon button), `wide` (left-aligned row in a menu). States: `sel` (gold outline, also on keyboard focus), `down` (pressed), `off` or `disabled` (grey).
- `et-key`: the white key cap.
- `et-tab`: red name tab on a panel's top-left edge.
- `et-box`: 12-unit tick box. `et-task` rows: every item has the same text; `now` adds a shaded strip and the gold arrow (in an `et-pt` slot at the start of the row), and the tick alone marks done.
- `et-bar` with an `i` inside: progress bar.
- `et-port`: portrait, 72 units; `s` is 34 (chat), `l` is 96 (menu).
- `et-chat`, `et-msg` (`me` for her), `et-bub`: chat bubbles.
- `et-card`: answer card. `ok` (teal, tick, word shown), `no` (small cross on her wrong pick), `show` (word shown). The word stays hidden until one of these is set.
- `et-new`: new word, bold with the gold underline.
- `et-cur`: the bobbing gold cursor. Stops when the system asks for reduced motion.
- Text: `et-title`, `et-big`, `et-num` (Jersey 15); `et-line` (dialogue, 16), `et-body` (14), `et-small` (11, never smaller), `et-word` (answer word, 20) in Andika.

## Builders (kit.js)

Every builder makes elements with `textContent`, never `innerHTML`, so text from the AI or from data cannot inject markup. The only markup in a line is `*word*`, which shows as a new word.

Builders that use keys return `{el, key(k)}`. `k` is the lowercased `KeyboardEvent.key`; `key` returns true when it used the key, which fits the game's `UI.onKey` pattern.

| Builder | Gives |
| --- | --- |
| `fit(stageEl)` | Sets the unit. Returns it. |
| `place(el, {left, top, right, bottom, width, center})` | Positions in units (numbers) or any CSS length (strings). |
| `button({label, icon, kind, key, sq, wide, off, onPress})` | A real `<button>`. |
| `key('E')`, `panel()`, `portrait(src, 's' or 'l')`, `progress(v, max)` | Small parts. `portrait(null)` draws a stand-in figure. |
| `hud({hearts, maxHearts, coins, stars})` | Top-left bar. `.set({...})` updates it. |
| `tasks('Today', [{label, done, icon}], nowIndex)` | Task list with tick boxes. `.set(list, now)`. |
| `prompt('E', 'Go in')`, `keyHints(['W','A','S','D', null, 'Esc'])` | Door prompt and key hints. |
| `dialogue({name, portrait, lines, onSpeak, onSlow, onNext})` | Bottom dialogue panel, two lines a page. E, Enter or Space goes on, R replays. `.setLines(lines, name)`. |
| `gameBar({title, stars, hearts})` | Mini-game top bar. `.set({...})`. |
| `answers(words, rightIndex, onPick)` | Answer cards with number keys. `words` use the `DATA.WORDS` shape (`t`, `p`, `col`) or `{t, img}`. `.reset()`. |
| `chat({mePortrait, themPortrait, keep})` | Chat panel. `.add('me' or 'them', text, {onSpeak})`. |
| `talkBar()` | Mic bar. `.level(0..1)`, `.listening(on)`, `.setLabel(text)`. |
| `menu({title, items:[{label, icon, kind, off, id}], onPick, onClose})` | Esc menu. W and S move, E picks, Esc closes. |
| `playerCard({portrait, name, day, stars, coins, words})` | Card beside the menu. |
| `starMap({months:[{name, title, state, stars, maxStars, prize}], selected, onGo, onClose})` | Star map. W A S D move, E goes. `state` is `open`, `done` or `locked`. |

## Placeholders

- Her display name is still open. It lives in one place: `UIKit.config.herName` (now `"Name"`).
- Portraits are a drawn stand-in figure until the 96 by 96 portrait art exists.

## Icons

heart, heartE (empty), coin, star, starE, lock, speaker, turtle, mic, tick, cross, cursor, go, down, map, book, bag, gear, house, moon, prize (silhouette), plus the six the spec listed as still to draw: clock, door, shop, phone, hint, back, and `note` for the mission. `person` is the portrait stand-in.
