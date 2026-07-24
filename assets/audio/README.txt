Background music file for the invitation:

  music.mp3

The <audio id="bgm"> element in index.html points at this exact filename.
Playback is handled by initMusicPlayer() in script.js: it attempts autoplay
immediately on load, fades in to 40% volume over 2 seconds, loops forever,
and falls back to starting on the visitor's first interaction (click, tap,
scroll, or key press) if the browser blocks autoplay.
