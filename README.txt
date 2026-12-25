ENGLISH TOWN - January level
============================

HOW TO PLAY
  Easiest: double-click Play.bat. A black window opens and the game opens in your browser at
  http://localhost:8123 . Keep the black window open while playing; close it to stop. No internet needed.
  To play any month from its day 1: double-click "Play any month.bat" in the folder above this one. Its saves are
  kept apart from your real game.
  Or double-click index.html. It opens in your browser (Chrome or Edge).
  No internet is needed. Nothing is installed.
  Keep the whole folder together: index.html needs the css, js, audio and fonts folders next to it.

KEYS
  W A S D   walk            E        go in, talk, continue
  1 2 3     pick an answer  M        map
  Space = stop and G = go in the "Do it!" game

HOW A DAY WORKS
  Wake up at home -> morning test (from day 2) -> a text from him -> three shops, shown one at a time
  by the yellow arrow -> the third shop ends with a conversation -> go home, press E at the bed to nap.
  The next day opens on the next real day. January has 25 days and teaches 200 words.
  January's story is "Rent is due". When it is finished Coco gives her the Kucci glasses at Lumi.

FOR THE HELPER (the cog button, top right)
  - Start the next day now: skips the wait for the next real day (only after the nap).
  - Erase the saved game: starts again from day 1.
  - AI conversation: off by default. See below.
  The game saves by itself in the browser. Use the same browser each time.
  If you move or rename the folder, Chrome keeps the save; Edge and Firefox may start a new one.

AI CONVERSATION (optional, needs internet)
  With the AI off, shop people answer with built-in lines and recorded voices. This always works.
  To let an AI answer instead: cog button -> choose DeepSeek or Qwen -> paste your API key -> Save -> Test the AI.
  - DeepSeek: address https://api.deepseek.com, model deepseek-flash.
  - Qwen: the address contains your own workspace ID from Alibaba Cloud Model Studio. Replace
    YOUR-WORKSPACE-ID in the address. Model qwen4-max, or any chat model your account has.
  If the AI is slow, offline or refuses the request, the game quietly uses the built-in lines.
  AI lines are spoken by the laptop's own Windows voice, because they cannot be recorded in advance.
  The key is stored only in this browser on this laptop. Using the AI costs money on your own account.

FILES
  index.html        the game page
  config.js         his name in the game, AI presets, break reminder time
  js/data.js        every word, shop, day, conversation and text message of January
  js/main.js        the town, the day and the saved game
  js/games.js       the mini-games
  js/audio.js       plays the recorded voices
  js/ai.js          the AI provider switch
  audio/voice/      190 recorded lines (made with Kokoro, an open text-to-speech model)
  css/font.css      the pixel font, embedded (Press Start 2P, licence in fonts/OFL.txt)
  Play.bat          starts the game at http://localhost:8123 (uses serve.ps1, built into Windows)
  tools/            scripts that made the voice files. Not needed to play.

TOWN LIFE (js/alive.js, css/alive.css)
  The street has soft music, birds, rain and night sounds, all made by the browser (no sound files, no internet).
  People walk about and chat, a white cat follows her from day 2, and the town cat sits somewhere new each day.
  Press E near water, trees, flowers, the bench, the red car, the notice board or the cat: each says its word.
  B or the book button opens "My words": every learned word is a sticker. Tap one to hear it.
  At home, stand on the right end of the rug and press E to decorate her room.
  After days 1, 3, 5, 7, 9 and 12 something new appears in town, and she gets a thing for her room.
  Days 4 and 9 are rainy. The walk home is in evening light, and the lamp goes off before the nap.
  To add lines, posters or daily details: edit the "Town life" block at the end of js/data.js.
    A line is only used once she knows every word in it, so new lines are safe to add.
    New lines are spoken by the laptop voice until you run tools/make_voices.py again.
