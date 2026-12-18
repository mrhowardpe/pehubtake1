# Mr. Howard's PE Hub

An offline-first Progressive Web App prototype for iPad.

## Included in this starter
- Home screen and navigation
- Scoreboard and countdown timer
- Local class lists and attendance
- Student profile fields (gender, strengths, keep-together and oppose-together groups)
- Random name picker
- Basic random team generator
- Basic tournament creation (round robin and single-elimination matchup generation)
- IndexedDB local storage and JSON backup/restore
- Service worker cache for offline app files

## Important limitations in this first build
This is a working foundation, not the finished feature set. The next development passes should add:
- Repeat-aware team balancing and stronger sub-team constraints
- Complete 100-name funny list and full NFL/NBA/MLB/NHL/college team-name libraries
- Editable team colors and team-name assignment
- Tournament scoring, standings, bracket advancement, and full double-elimination logic
- Better teacher-area authentication and accessibility testing

## Deploy to GitHub Pages
1. Create a new GitHub repository.
2. Upload the contents of this folder to the repository root (not the enclosing folder).
3. In GitHub, open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then Save.
6. Wait for the Pages URL to appear. Open it in Safari on the iPad while online.
7. Use Share → Add to Home Screen.

## Privacy and storage
Student data is stored in IndexedDB in the browser profile on this device. No student records are transmitted by this app's code. GitHub Pages hosts only the app files. Browser storage can be cleared by device/browser maintenance, so export backups regularly. A teacher PIN in this prototype is only a local UI gate and is not strong security; use the iPad passcode and don't share the device.


## Version 16 draft: original scoreboard integration
The TIMER home tile opens the original P.E. Scoreboard from `scoreboard/index.html` in an isolated full-screen frame. Original scoreboard sound files are stored in `scoreboard/`. The CLASSES and RANDOMIZER tile labels are updated; the three lower home tiles are left unchanged.
