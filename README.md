<div align="center">
  <img src="assets/clawd.png" alt="Clawd" width="96" height="96">&nbsp;&nbsp;<img src="assets/vscode.png" alt="VS Code, pixel art" width="96" height="96">&nbsp;&nbsp;<img src="assets/discord.png" alt="Discord, pixel art" width="96" height="96">
  <h1>Claude Discord Presence</h1>
</div>

> Unofficial community project. Not affiliated with or endorsed by Anthropic.

Let your friends on Discord see what Claude is working on. Claude Discord Presence shows your current Claude Code session as your Discord status, comes with a little pet called Clawd, and covers VS Code too.

<p align="center">
  <img src="assets/discord-status.gif" alt="Discord status showing Claude Code, the session name and what Claude is working on, with Clawd on the icon" width="400">
</p>

## Features

- **Follows your open chat:** the status always shows the chat you have open in the Claude app, even while another one is busy.
- **Live activity:** your session name and what Claude is doing right now, like *"Editing pet.ts in my-project"*. It takes turns with the current task list step, like *"Step 2 of 4: Run the tests"*.
- **Clawd the pet:** hover over the small icon and Clawd has something to say. Its mood follows your session, and it reacts to almost 100 situations, from the file type, the time of day and your git branch to the model, how full the context is and how many prompts you've sent.
- **Model:** hover over the big icon to see which model is running, like *"Opus 5.5 · Claude Code"*.
- **Session timer:** shows how long the session has been running.
- **VS Code status:** while no Claude app session is running, shows the file you're editing and your workspace name.
- **Autostart:** starts with Windows, if you want it to.

### What your status looks like

| Situation | Discord shows | Clawd says (on hover) |
|---|---|---|
| Claude is working | **Claude Code** · My session · Editing `pet.ts` in `my-project` | *I'm noodling…* |
| Waiting, under 10 min | **Claude Code** · My session · Waiting in `my-project` | *A new prompt, pretty please?* |
| Waiting, under 1 h | **Claude Code** · My session · Waiting in `my-project` | *I'm hungry, feed me a prompt!* |
| Waiting longer | **Claude Code** · My session · Waiting in `my-project` | *Clawd is asleep. Zzz…* |
| Editing in VS Code, no app session | **Visual Studio Code** · Editing `extension.ts` · Workspace: `my-project` | |

The status updates at most every 15 seconds, since Discord only shows about one update in that time.

> [!NOTE]
> Anyone who can see your Discord status can read the session name, task list steps, file and folder names and the git branch. Commands, search terms and your messages are never shared.

## Requirements

- Windows
- The [Claude desktop app](https://claude.ai/download)
- [Node.js](https://nodejs.org)
- The **Discord desktop app**, running on the same PC. Discord in the browser doesn't support Rich Presence.
- In Discord, **Settings → Activity Privacy → Share your detected activities with others** turned on

## Installation

Paste this line into PowerShell:

```powershell
irm https://raw.githubusercontent.com/Kiwious/claude-presence/main/install.ps1 | iex
```

The installer asks whether it should start with Windows, whether to start it right away, whether to install the optional VS Code extension, and whether to add the optional Pet Clawd button. Feel free to [read the script](install.ps1) first.

Then open a session in the Claude app. Your status should appear within a few seconds.

To update or uninstall, run the same line again.

### Optional: Pet Clawd button

Adds a button to your Discord status. When someone presses it, Clawd reacts on your PC and on your profile. Discord buttons can only open a link, so this needs a small free service on your own Cloudflare account, which only stores a pet count. The installer does the upload and setup, you sign in to Cloudflare and pick a name for your link. Everyone who presses the button can see that name. Discord hides your own status buttons from you, so ask a friend to check it. To see it yourself, the installer can also set up the client mod Vencord. It's off by default, because client mods break Discord's terms.

Run the installer again to set it up later or turn it off.

### Settings

Run the installer again and choose Settings. It opens `settings.json` in Notepad, where a comment explains each setting. Save it, press Enter in the installer and the companion restarts with the new settings. Updates keep your file.

Settings come in groups:

| Setting | Default | What it does |
|---|---|---|
| `clawd.name` | `"Clawd"` | Clawd's name in every line, up to 32 characters |
| `clawd.talk.lines` | `"default"` | `"brainrot"`: the same lines with slang and emojis ("Rude fr 😭"), `"kurzgesagt"`: the same lines in dry German officialese ("Kein Verstoß.") |
| `clawd.talk.emojis` | `25` | percent of lines that get an extra emoji |
| `clawd.talk.every` | `15` | seconds until Clawd says something new, 15 to 600 |
| `clawd.moods.hungryAfter` | `10` | minutes without a prompt until Clawd gets hungry |
| `clawd.moods.asleepAfter` | `60` | minutes without a prompt until Clawd falls asleep |
| `status.waiting.as` | `"competing"` | your status while Claude waits: `competing`, `playing`, `listening` or `watching`. Only Competing was seen above a running game |
| `status.waiting.wishes` | `true` | `false`: Clawd doesn't switch to Playing, Listening or Watching for a minute now and then |
| `status.timer` | `"auto"` | `"auto"`: countdown to the 5h limit reset, the time in the folder at the start of each minute. `"limit"`: only the countdown, `"project"`: only the folder time, `"none"`: no timer |
| `status.petButton` | `"Pet Clawd"` | the button's text, up to 32 characters, `""` hides it |
| `discordSees.clawd` | `true` | `false` hides Clawd and the Pet Clawd button |
| `discordSees.chat.name` / `.taskSteps` / `.model` | `true` | `false` keeps the session name, the task list step or the model off Discord |
| `discordSees.project.folder` / `.files` / `.branch` | `true` | `false` keeps the folder, file names ("Editing a file") or the git branch off Discord |

A wrong value falls back to its default, a settings file from 0.10 still works. The VS Code extension only uses `clawd.talk.lines`.

### Add-on: Clawd Buddy

Want Clawd on your desktop too? [Clawd Buddy](https://github.com/laurensanp/clawd-buddy) walks your taskbar and says the same lines as your Discord status. It's optional and installs with its own line.

## Troubleshooting

- **No status at all:** check that the Discord desktop app is open, a Claude app session is running and the Activity Privacy setting is on. If it still doesn't show up, run the installer again and choose Update.
- **The status lags behind:** Discord only shows about one update every 15 seconds, so give it a moment.
- **The action only says "Working":** the status is read from Claude Code's files in `~/.claude/sessions` and `~/.claude/projects`. They aren't an official interface, so a Claude Code update can change them.
- **"Discord: connection closed" in VS Code:** Discord was closed or restarted. Run `Developer: Reload Window` to reconnect.
- **Icons are missing:** the icons belong to this project's Discord app. To use your own, create an app in the [Discord Developer Portal](https://discord.com/developers/applications), upload the icons there and put its ID in `src/client-id.ts`.

## Development

```powershell
yarn install
yarn watch
```

Press `F5` in VS Code to open an Extension Development Host with the extension loaded.

To build the `.vsix` package and the companion, then run the companion:

```powershell
yarn vsce package
node dist/companion.js
```

To run the unit tests:

```powershell
yarn test:unit
```

## Contributors

- [Kiwious](https://github.com/Kiwious): author and maintainer. VS Code extension, file type icons, releases.
- [laurensanp](https://github.com/laurensanp): Claude app companion, Clawd, session stats, open chat detection and the installer.

File type icons: see [assets/icons/LICENSE](assets/icons/LICENSE).

## License

[MIT](LICENSE)
