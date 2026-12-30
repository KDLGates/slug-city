# Weapons spec: fire, recoil, hits and identity

The intent: pulling the trigger should feel like the gun went off, and landing a hit should feel like it counted. Each gun has a job you can tell with your eyes half shut. Damage, magazines and enemy health stay as they are unless a later pass says otherwise; this spec is about how the shot feels.

Checked by `T.guns()` in `tools/dbg.js`. Every line it returns must be `true`. Rules 1 to 8 and 10 to 12 are checked there; rule 9 is checked by eye.

1. A shot kicks the view. Pitch climb is at least 0.018 rad on the pistol, 0.055 on the shotgun, 0.012 on the SMG, 0.055 on the launcher, and 0.003 on the burner.
2. Recoil holds for a beat, then recovers. While the hold is on, pitch stays within 15% of the kick; 0.25 s after a single pistol shot, leftover pitch is under 0.008 rad.
3. The SMG climbs and weaves. After eight shots in a burst, pitch is higher than after the first, and the yaw of those eight shots is not all the same sign.
4. Aiming, bracing and cover cut the kick. ADS kick is 60% to 80% of hip kick.
5. A hit on flesh plays a flesh sound, shows a hit marker, and flashes the enemy. A headshot marker is distinct from a body marker. A kill marker is distinct from a hit.
6. A body hit from the player stops the world for 0.012 to 0.03 s. A headshot stops it for 0.03 to 0.055 s. Kills keep the longer stop already used by Salt Rush.
7. The shotgun shoves harder than the pistol, and the pistol harder than the SMG, on the same body hit.
8. Each gun has its own fire sound name, muzzle-flash time and viewmodel punch. The shotgun's flash lasts longer than the pistol's; the SMG's is the shortest of the three.
9. The viewmodel jumps back and up on fire, then settles. The shotgun's jump is the largest of the five.
10. Hip fire is looser than aimed fire. The shotgun's hip spread is at least twice its aimed spread.
11. Semi-auto guns fire on the press. The SMG and burner fire while the trigger is held. The shotgun queues a shot pressed during the pump.
12. Empty with reserve starts a reload. Empty with none clicks dry.
