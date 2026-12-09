# Ask Claude about the guide

These files let you chat with Claude about your platinum run. Claude answers from **this guide first**, searches the web when the guide doesn't cover something, and says where each answer came from.

There are two ways to set it up. Do one or both.

| | **Claude Project** | **Claude Skill** |
|---|---|---|
| What it is | A dedicated "GTA VI Platinum" space in Claude | An add-on Claude loads in *any* chat that mentions GTA VI trophies |
| Best for | Opening one place on your phone to ask questions | Asking in any chat without picking a project |
| Files | [`project/`](project) | [`gta6-platinum.zip`](gta6-platinum.zip) |

Set both up on **claude.ai in a browser** (phone browser works, desktop is easier). After that they work in the Claude app on your phone.

## Option A: Claude Project

1. Download these 4 files (open each on GitHub, then tap **Download raw file**):
   - [`project/instructions.md`](project/instructions.md)
   - [`project/guide-data.md`](project/guide-data.md)
   - [`project/locations.md`](project/locations.md) (every collectible location)
   - [`project/brief.md`](project/brief.md)
2. On claude.ai open **Projects › Create project**. Call it *GTA VI Platinum*.
3. **Instructions:** paste in everything from `instructions.md`.
4. **Files / Project knowledge:** upload `guide-data.md`, `locations.md` and `brief.md`.
5. Start a chat in the project. Make sure **Web search** is on in the chat's tools menu so Claude can look things up.

## Option B: Claude Skill

1. Download [`gta6-platinum.zip`](gta6-platinum.zip) (**Download raw file**). Don't unzip it.
2. On claude.ai go to **Settings › Capabilities** and turn on **Code execution and file creation** (in newer layouts it's called **Create and edit files**). Skills need it.
3. Upload the zip: **Customize › Skills › + › Create skill › Upload a skill**. In some layouts it's **Plugins › Add › Upload plugin** instead.
4. Check that **gta6-platinum** is switched on under **Customize › Skills**.
5. In any chat, ask about GTA VI trophies. Claude loads the skill by itself. Keep **Web search** on so it can check things the guide doesn't cover.

If you use Claude Code signed in with the same claude.ai account, skills you upload also show up there.

## Things to ask

- "I'm starting Chapter 3. What should I do before moving on?"
- "How do I get Ten Pin?"
- "Where are the meditation spots in Lummox County?"
- "Where's the Chico Bonez card?"
- "I'm in Key Lento. What collectibles are around here?"
- "Did any patch change The Shootist?"
- "Here's my backup code: `…` What's left for the platinum?" (guide › Info › Copy backup code)

Claude can't see your ticks unless you paste the backup code or tell it what you've done. It also can't edit the guide from a chat. If it finds something wrong, it writes out the change for you to make in Claude Code.

## Keeping it up to date

`guide-data.md` and the zip are generated from `index.html`. After changing the guide, run:

```sh
node claude/build.mjs
```

That rewrites `project/guide-data.md`, `project/locations.md`, `project/brief.md`, the skill's `references/` and `gta6-platinum.zip`. Then re-upload the changed `.md` files to the Project, or the zip to the Skill. Both also try to fetch the [latest `guide-data.md` from GitHub](https://raw.githubusercontent.com/djdevMoo/GTA-VI-Platinum-Checklist-and-Guide/main/claude/project/guide-data.md) when they can, so small updates reach them without a re-upload.
