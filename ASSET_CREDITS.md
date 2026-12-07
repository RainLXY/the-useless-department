# Asset credits

## Lobby music

“Lobby Time” by Kevin MacLeod (Incompetech), ISRC USUAN1600054, is distributed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). The original MP3 is packaged as `assets/audio/lobby-time.mp3`. The game adjusts playback gain and fades during the shift. The audio panel credits the artist and links to the source and license. [Official track page](https://aux.incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1600054) · [Official MP3](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Lobby%20Time.mp3)

## Secret Museum

The artist supplied `assets/backgrounds/secret-museum-gallery.webp` and `assets/layers/secret-museum-display-front.png` for the dedicated gallery. The runtime composites the original files with the existing case cutouts.

## Phase 03 audio

The game ships the edited mono WAV files below in `assets/audio/`. The Freesound assets were prepared from the publicly playable MP3 previews. The Kenney cues came from the official Interface Sounds 1.0 ZIP. The edits include downmixing, level matching and fades. The paper and metal cues use short excerpts, and the two background beds use crossfaded excerpts.

| Local file | Original and author | License | Use |
|---|---|---|---|
| `page.wav` | [paperrustle.wav / Notebook Page Flipping](https://freesound.org/people/Mihacappy/sounds/814247/) by Mihacappy | CC0 1.0 | Opening dossiers, orientation pages and report |
| `folder.wav` | [Handling a letter.mp3](https://freesound.org/people/MarcelWagner/sounds/632116/) by MarcelWagner | CC0 1.0 | Paper handling for an owner record or the audit |
| `stamp.wav` | [Stamp](https://freesound.org/people/kermite607/sounds/362624/) by kermite607 | CC0 1.0 | Both confirmed dispositions |
| `typewriter.wav` | [Typewriter - single key - type 1.wav](https://freesound.org/people/yottasounds/sounds/380138/) by yottasounds | CC0 1.0 | Tutorial and early case arrivals |
| `click.wav` | `click_002.ogg` from [Interface Sounds](https://kenney.nl/assets/interface-sounds) by Kenney | CC0 1.0 | Controls and provisional choices |
| `efficiency.wav` | `pluck_001.ogg` from [Interface Sounds](https://kenney.nl/assets/interface-sounds) by Kenney | CC0 1.0 | Early recycling efficiency gains |
| `commendation.wav` | `confirmation_001.ogg` from [Interface Sounds](https://kenney.nl/assets/interface-sounds) by Kenney | CC0 1.0 | Case 004 performance commendation |
| `intake.wav` | [Metal Clank (Medium)](https://freesound.org/people/Mish7913/sounds/741351/) by Mish7913 | CC0 1.0 | Recycling intake |
| `office.wav` | [Empty Office Space Room Tone with Aircon SFX](https://freesound.org/people/Soup_UnderScore/sounds/708021/) by Soup_UnderScore | CC0 1.0 | Office ventilation bed |
| `conveyor.wav` | [Factory Machine Loop 120 BPM](https://freesound.org/people/Qvantor/sounds/883871/) by Qvantor | CC0 1.0 | Industrial rhythm in Recycling Center |

[CC0 1.0 legal code](https://creativecommons.org/publicdomain/zero/1.0/legalcode). The original pack notice is included as [KENNEY-LICENSE.txt](assets/audio/KENNEY-LICENSE.txt).

## Phase 03 font and interface

| Local file | Original and author | License | Use |
|---|---|---|---|
| `assets/fonts/IBMPlexMono-SemiBold.ttf` | IBM Plex Mono SemiBold, IBM Corp. [Google Fonts files](https://github.com/google/fonts/tree/main/ofl/ibmplexmono) · [IBM upstream](https://github.com/IBM/plex) | SIL OFL 1.1 | HUD, file labels and score typography |
| `assets/ui/game.css` | Project-authored speaker indicator | Project code | Audio status |

The font binary is unchanged. The upstream copyright, Reserved Font Name and complete license accompany it in [OFL-IBM-Plex-Mono.txt](assets/fonts/OFL-IBM-Plex-Mono.txt).

## Original game art and writing

The original rooms, character sprites, case illustrations and dossier designs are credited to The Useless Department project creator. Case provenance is recorded in [the game’s case data](data/objects.json), and art paths are recorded in the [scene](data/scenes.json) and [character](data/character_manifest.json) manifests.
