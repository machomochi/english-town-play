/* Daniel's best runs in each mini-game, the scores she tries to beat (game/minigames/hisbest.js).
   Filled from the code Daniel sends after playing with ?daniel=1 ("Send to Claude" in his runs list): paste his code
   as the games object below. Best first, at most three per game. A game whose smaller score is better (seconds) is
   written {less:true, runs:[...]}. Empty until he has played. Plain script, offline. */
window.HIS_BEST = { v: 1, games: {} };
