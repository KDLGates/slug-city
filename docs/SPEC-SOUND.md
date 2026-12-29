# Ambient sound

1. Rain sits under everything else: it must never compete with gunfire, voices or music.
2. It is louder under open sky than indoors.
3. Each level sets how loud its rain is (`rain`, 0.2 if unset). About a fifth of full (0.15 to 0.25) is the most any level uses, by player feedback.
4. A level's own sound sources and assets are part of mapping it. Whoever designs or redesigns a map looks for places where a sound belongs to that room.

Check: `T.rain()` in `tools/dbg.js`.
