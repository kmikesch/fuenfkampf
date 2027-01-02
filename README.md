# Fünfkampf

Handyspiel für 2 bis 8 Leute, jeder am eigenen Handy. Der Gastgeber legt beim Start fest, wer die Spiele aussucht: er selbst, alle reihum oder der Zufall. Eine Partie hat immer fünf Spiele. Wo es Themen gibt, sucht vor den Runden einer für alle eins aus, danach der Nächste; ab vier Spielern wählen je Spiel zwei. Zur Wahl stehen zehn Disziplinen: Wackelturm, Umriss-Zeichner, Schätz-Curling, Zeitzug, Fallschirm-Atlas, Kipp-Waage, Kabelsalat, Antwort-Angeln, Wahrheits-Hockey und Hühnerhof.

**Große Runden:** Wird ein Spiel zu voll, spielen zwei Gruppen dasselbe Spiel gleichzeitig mit denselben Fragen: Wackelturm und Schätz-Curling ab 6 Spielern, Wahrheits-Hockey und Antwort-Angeln ab 5. Vor jedem Gruppenspiel wird neu gemischt, zuerst nach „wer hat noch nicht zusammen gespielt“, dann nach Punktestand. Die übrigen sechs Spiele spielen alle zusammen. Grenzen: `CAP` und `MAXP` in `index.html`. Die Regeln laufen je Gruppe in einer Instanz von `Group`.

**Spielen:** https://kmikesch.github.io/fuenfkampf/

„Raum öffnen“ macht immer einen neuen Raum mit neuem Code. „Mitspielen“ nimmt den Code aus dem Feld oder dem Link: Gibt es den Raum, tritt man bei, sonst wird er mit diesem Code geöffnet. Das ganze Spiel steckt in `index.html`. Die Handys verbinden sich direkt (WebRTC), PeerJS vermittelt. Klappt das nicht (z. B. Mobilfunk gegen WLAN), laufen die Spieldaten nach 5 Sekunden über öffentliche MQTT-Server. Die Turmphysik rechnet planck.js, Ländergrenzen und Umrisse stammen von Natural Earth (gemeinfrei).

**Test:** Ordner mit einem lokalen Webserver öffnen und `tests/vier.html` aufrufen. In der Browser-Konsole: `await partie(['hockey','fish','tower','curl','yard'])` spielt mit `?n=5` bis `?n=8` eine ganze Partie in doppeltem Tempo und prüft sie (`&wild=1`: Türme fallen um). `await kommenUndGehen()` mit `?n=7` prüft Nachzügler und Abgänge während des Gruppenspiels.

Öffnen und Beitreten: `tests/beitritt.html` aufrufen, läuft von selbst über die echten Server und endet mit „ALLES OK“. Vor jeder Änderung am Netzwerk-Teil und danach laufen lassen.

Ohne Browser: `node tests/daten-check.js` prüft Fragen, Weltkarte, Umrisse, Orte und Skalen, `node tests/turm-mess.js <planck.min.js>` die Turmphysik. Zum Ansehen: `tests/demos.html` zeigt alle Erklär-Animationen, `tests/umrisse.html` alle 50 Umrisse.
