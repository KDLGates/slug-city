# Movement spec: sprint, cover, crouch and fire

The intent: sprint means "get me out of here", and shooting means "I am fighting now". Whichever the player asked for last should happen without a second key press.

Checked by `PT.lab.sprint()` in `tools/playtest.js`. Every line it returns must be `true`. Rules 1 to 9 are checked there; rule 10 is checked by eye.

1. A fresh sprint push (Shift together with a move key) takes the player out of cover, low or tall.
2. A fresh sprint push stands the player up from a crouch. Under a low ceiling he stays down and stands as soon as there is room, if the push is still held.
3. Sprint that was already held when the player took cover or crouched does not undo it. Running into cover with Shift down still sticks.
4. A crouch or cover command given after the push wins over it.
5. Pulling the trigger ends a sprint: the player drops to running speed (about 6 m/s, against 9 sprinting) and the shot goes off from a raised gun.
6. Sprint comes back by itself 0.15 to 0.4 s after the trigger is let go, if Shift and forward are still held.
7. Firing from cover or from a crouch with Shift held does not move the player out. A sprint push made while the trigger is down takes effect when it is let go.
8. Aiming down sights blocks sprint in the same way.
9. A slide is not a sprint: shooting does not stop it.
10. A fresh start (from the menu or a level restart with the default kit) shows, after the title card, both ways into cover: [Q], or sprint and [C] to slide in. It goes once the player has taken cover.
