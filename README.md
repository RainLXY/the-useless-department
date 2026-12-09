# The Useless Department

## v2.2 · Night Shift Edition

**NYU IMA Low Res · Critical Experience · Project 02**

The Useless Department is a single-player browser game in English and Simplified Chinese about productivity, personal memory, and how institutions assign value. Work one shift across five hand-drawn rooms and decide what happens to 17 everyday objects.

### Editions

| Edition | Entry point |
| --- | --- |
| **v2.1 · Original Edition** | [Play the published game](https://rainlxy.github.io/the-useless-department/) |
| **v2.2 · Night Shift Edition** | [Play the published game](https://rainlxy.github.io/the-useless-department/night-shift/) or [run locally](#play-locally) from the `v2.2-night-shift` branch. |

## Story

After years of resource shortages and economic pressure, the government creates the National Efficiency Initiative. The initiative assigns unused, obsolete, and apparently impractical objects to The Useless Department for review. You are a newly hired inspector. Seventeen objects are waiting on your first day, and the department will evaluate your performance at the end of the shift.

## How to play

1. Choose **Start Shift**. Read the four opening pages at your own pace or choose **Skip Intro** to go straight to the supervisor’s briefing. Click the opening text or **Show Full Text** to finish its reveal instantly.
2. Review an object’s **Usefulness Score** out of 100 and its official record. Choose **KEEP** or **RECYCLE** provisionally. This first choice carries no charge.
3. Choose **Read Memory** or **Skip Record**. Your **Efficiency Score** starts at 100. First-time voluntary access costs 5 points immediately. Reopening an unlocked record and the mandatory audit are free.
4. Keep your choice or revise it once, then select **Confirm Decision**. A confirmed keep costs 10 points and transfers the item to the Secret Museum. A confirmed recycle earns 10 points and sends the item to the Recycling Center.
5. Finish the shift to see your official evaluation and both inventories. **Restart Shift** starts a new shift and retains your current audio setting.

Use **English / 简体中文** in the top bar to switch during a shift. The game remembers this language preference in your browser.

Use a pointer or Tab and Enter. Escape closes a record, Help, or the Audio panel. **Help** is available in the HUD. Sound starts muted. Open **Audio → Game sound** to enable it and adjust the volume. The game follows the system’s reduced-motion preference.

## Research and critical design

The project asks how an interactive game can make players question usefulness and productivity as measures of value for objects and creative work. Repeated paperwork, early rewards, and an official score give the department’s priorities practical force. Paying to read a personal record puts those priorities in tension with the time it takes to understand what an object means to someone. The final evaluation presents the institutional grade beside the inventory outcomes so players can reflect on what each measure captures.

Two records were adapted from the creator’s Week 08 clay practice. The other fifteen owner records and all ratings are fictional. These design goals guide future participant playtesting.

## Play locally

From the folder containing `index.html`, start a static HTTP server with Python 3.

```sh
python3 -m http.server 8022 --bind 127.0.0.1
```

Open [the game on your local server](http://127.0.0.1:8022/). The game needs HTTP to load its JavaScript modules and JSON. It runs as a static site with vanilla HTML, CSS, and JavaScript, including from a project subdirectory.

At the final evaluation you can review the optional research consent notice, then choose **I agree · Download JSON** to save an anonymous shift log on your device. The game keeps the session in memory and sends no playtest data to a server. Sharing the downloaded file is your choice.

## Credits and licenses

- Game design, case writing, and original artwork are credited to The Useless Department project creator.
- **Lobby Time** by Kevin MacLeod (Incompetech) is licensed under CC BY 4.0. Attribution also appears in the game’s Audio panel.
- Sound effects and ambience use CC0 1.0 material by Kenney and the Freesound artists listed in the credits.
- IBM Plex Mono SemiBold by IBM Corp. is distributed under SIL Open Font License 1.1. The runtime uses browser APIs and project code.

See [asset credits](ASSET_CREDITS.md) and [third-party licenses](THIRD_PARTY_LICENSES.md) for sources, modifications, and included notices.
