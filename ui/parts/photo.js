/* The framed photo of Chloe and her dad, on the table by her bed (Daniel, 18 Dec; plans/story.md "Her father",
   plans/01-january/story-january-build.md "Her father", job 4 and 5). It is the one thing she brought from home.

   In her room: a small frame drawn on the bedside table of the painting (assets/world/room-home.png), in its buffer
   pixels, after whatever else hangs on the painting (life/calendar.js draws the wall calendar the same way).
   Walk to the table and press E, or tap the frame on a phone: the "Photo" spot (map units = painting pixels / 2) opens
   today's line, in English with its own Chinese under it (Story.photo, ui/parts/story.js). Nothing is tested or saved.
   He is never drawn as a living character: the photo is two small figures, one taller, drawn here, never from a photo.
   Load after life/calendar.js and ui/parts/story.js. Plain script, offline. */
(function () {
  'use strict';
  var X = 143, Y = 118;   // the frame's top left, painting pixels: on the lace at the front of the bedside table
  function px(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(X + x, Y + y, w, h); }
  // the painted frame (cut from the painted close-up, assets/story/photo.png) once it has loaded; else the drawing below
  var ART = null; try { ART = new Image(); ART.src = 'assets/world/home-photo.png'; } catch (e) { ART = null; }
  function frame(c) {
    if (ART && ART.complete && ART.naturalWidth) {
      var w = 16, h = Math.round(w * ART.naturalHeight / ART.naturalWidth);   // a landscape frame, like the painting
      c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.fillStyle = 'rgba(42,26,18,0.35)'; c.fillRect(X + 1, Y + 15, w, 1);
      c.drawImage(ART, X - 2, Y + 15 - h, w, h); c.restore(); return;
    }
    px(c, 0, 0, 12, 15, '#2a1a12');                                   // outline
    px(c, 1, 1, 10, 13, '#b07a3e'); px(c, 1, 1, 10, 1, '#d8a460'); px(c, 1, 1, 1, 13, '#d8a460'); px(c, 10, 2, 1, 12, '#7a4e24');
    px(c, 2, 2, 8, 11, '#f4ead6');                                    // the mat
    px(c, 3, 3, 6, 5, '#9cc8e8'); px(c, 3, 8, 6, 4, '#7fb069');       // sky and grass
    px(c, 4, 4, 1, 1, '#e8b890'); px(c, 4, 5, 1, 3, '#4a78b0'); px(c, 4, 8, 1, 3, '#3a3a48');   // him, taller
    px(c, 6, 6, 1, 1, '#e8b890'); px(c, 6, 7, 1, 2, '#c8453c'); px(c, 6, 9, 1, 2, '#3c5687');   // her, little
    px(c, 3, 15, 9, 1, 'rgba(42,26,18,0.35)');                        // its shadow on the lace
  }
  function hook() {
    var R = window.Rooms && Rooms.ROOM && Rooms.ROOM.home; if (!R) { return; }
    if (!R._photo) {
      var prev = R.draw;
      R.draw = function (c) { if (prev) { try { prev(c); } catch (e) {} } frame(c); };
      R._photo = 1;
    }
    R.uses = R.uses || [];
    // where she stands to look at it (in front of the table), and the frame itself, so a tap on the frame walks her there
    if (!R.uses.some(function (u) { return u.use === 'photo'; })) { R.uses.push({ use: 'photo', x: 78, y: 94, r: 11 }, { use: 'photo', x: 75, y: 63, r: 9 }); }   // small, so the bed's side spot (rooms.js) is its own
  }
  hook();
  window.DadPhoto = {
    // what E does at the table (js/main.js target): today's line from the photo
    target: function () {
      return { label: 'Photo', act: function () { var e = window.ET; var f = function () { return window.Story && Story.photo ? Story.photo() : Promise.resolve(); }; if (e && e.P) { e.P.dir = 'up'; } if (e && e.run) { e.run(f); } else { f(); } } };
    },
    draw: frame
  };
})();
