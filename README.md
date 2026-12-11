README.md

ASCEND — Personal System
An installable Android-friendly PWA inspired by progression fantasy and habit trackers. It is an original project, not affiliated with Solo Leveling or its rights holders. The assistant uses an original, concise game-system tone rather than copying dialogue or character performance.

Features
Player level, XP, rank, and daily streak tracking
Four default daily objectives plus custom missions
Completion rewards, level-ups, and progress saved locally
System assistant with spoken responses using the device's built-in speech synthesis
Installable home-screen app experience and offline app shell
No account, server, or external API; player data stays in this browser
Run locally
Serve this directory over HTTP (service workers require localhost or HTTPS):

Bash

python3 -m http.server 8080 --bind 0.0.0.0
Open http://localhost:8080 on your computer. For Android installation, deploy the folder to an HTTPS host, open it in Chrome on Android, then choose ⋮ → Install app or Add to Home screen. You can also use the live preview provided in the workspace and install from Chrome if the preview browser exposes its install option.
