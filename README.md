Google Dino — Edv4ldez

This is a lightweight reimplementation of the Chrome offline "Dino" game using plain HTML/CSS/JS. It uses `my-face.jpeg` (already present in the project root) as the player sprite.

How to run

Open `index.html` in your browser. In PowerShell you can run:

```powershell
Start-Process .\index.html
```

Controls

- Space or Up arrow: Jump
- R: Restart after game over

Notes

- If `my-face.jpeg` cannot be loaded, the game will fall back to a simple drawn placeholder for the player.
- This is a single-file static demo — no server required.
