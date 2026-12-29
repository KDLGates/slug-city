# Full screen (browser version)

1. The main menu has a Full screen button, and the pause menu has a Full screen setting, first in its options. The button sits at the top right, on the title's row, and glows so it is noticed.
2. Both show the browser's real state, however it changed (Esc, the browser, the page around the game): the button reads "Full screen" or "Exit full screen", and the setting is ticked only while full screen.
3. It is never saved or turned on by itself. A browser only allows it on a click.
4. Where it cannot work (an embed that forbids it, a browser without it), neither control is shown.
5. The desktop game shows neither: it starts full screen, and F11 or Alt+Enter switches.
6. Leaving full screen never loses progress. Esc leaves it and pauses; P pauses and stays full screen.
7. The main menu never scrolls: in any window from 640×360 up, all of it is on screen.

Check: `T.menu()` (rules 1 and 7, at the current window size) and `T.fullscreen()` in `tools/dbg.js` (rules 1 to 3). Rules 4 and 5 are checked by hand in an embedded frame and the desktop build.
