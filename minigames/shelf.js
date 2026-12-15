/* EnglishTown mini-game: Stock the Shelf (shop, Lumi). She reads the word on a box and shelves it by its picture. Uses the shared counter room in minigames.js. */
if(window.MiniGames&&MiniGames.register)MiniGames.register('shelf',()=>MiniGames.lib.CounterGame('shelf'));
