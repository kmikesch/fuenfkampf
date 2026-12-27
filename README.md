# Fünfkampf

Handyspiel für 2 bis 4 Leute, jeder am eigenen Handy: Wackelturm, Schätz-Curling, Fallschirm-Atlas, Kabelsalat und Wahrheits-Hockey.

**Spielen:** https://kmikesch.github.io/fuenfkampf/

Einer öffnet einen Raum, die anderen treten mit dem Code bei. Das ganze Spiel steckt in `index.html`. Die Handys verbinden sich direkt (WebRTC), PeerJS vermittelt.

**Test:** Ordner mit einem lokalen Webserver öffnen und `tests/vier.html` aufrufen. In der Browser-Konsole: `await setup(); botsOn = true; g(0, "$('bStart').click()")`, danach zeigt `status()` den Verlauf.
