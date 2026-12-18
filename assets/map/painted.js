/* EnglishTown: painted town maps (Gemini, made from the code-drawn map so every road and building stays in its place).
   Written by tools/map_paint.py; do not edit by hand. Each place may give a day picture and a night picture, both
   16:9 and covering the whole place (W x H tiles). ui/parts/townmap.js draws the day picture under the pins,
   badges, the way and the name plates; in the evening and at night it darkens it (and uses the night picture at
   night when there is one). A place with no entry keeps the code-drawn map.
   Plain script, registers window.MAPPAINT. */
window.MAPPAINT = {
 "old-town": {
  "day": "assets/map/old-town-day.jpg",
  "night": "assets/map/old-town-night.jpg"
 }
};
