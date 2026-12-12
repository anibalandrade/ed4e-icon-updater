# ED4e Icon Updater

A Foundry VTT utility module for the **Earthdawn 4th Edition (`ed4e`)** game system that automatically replaces generic default icons across official compendiums, pre-built actor compendiums, and instantiated world actors with thematic **WebP** artwork.

## Before & After

*(Click any screenshot to view it in full size)*

### Adept Talents (`Talents` Compendium)

| Before | After |
| :---: | :---: |
| <a href="docs/images/talents1_before.png"><img src="docs/images/talents1_before.png" width="220" alt="Talents Before" /></a> | <a href="docs/images/talents2_after.png"><img src="docs/images/talents2_after.png" width="220" alt="Talents After" /></a> |

### Sample Characters — Embedded Equipment

| Before | After |
| :---: | :---: |
| <a href="docs/images/sample1_character_before.png"><img src="docs/images/sample1_character_before.png" width="360" alt="Sample Character Before" /></a> | <a href="docs/images/sample2_character_after.png"><img src="docs/images/sample2_character_after.png" width="360" alt="Sample Character After" /></a> |

## Features

* **WebP-First Optimization:** Uses lightweight `.webp` icons (combining built-in Foundry VTT core icons, custom inventory artwork, and Game-icons.net assets) to minimize bandwidth usage and speed up WebGL texture loading.
* **4-Step Synchronization Pipeline:**
  1. **Active Effects Inheritance:** Updates *Player's Guide* talents that already define custom Active Effect icons.
  2. **Compendium Dictionary Mapping:** Batch-updates items across the four major Earthdawn 4e modules using longest-key-first matching to prevent partial-name collisions.
  3. **Actor Compendium Propagation:** Automatically propagates the updated item icons into sample characters, creatures, and spirits compendiums.
  4. **World Actor Sync:** Updates embedded items on all actors currently instantiated in the active Foundry world.
* **Safe Compendium Handling:** Temporarily unlocks locked compendium packs during batch updates (`updateDocuments` / `updateEmbeddedDocuments`) and automatically re-locks them afterward.
* **Smart State Tracking:** Tracks the module version and installed compendiums per world (`syncState`), running automatically only once per version or whenever a new official Earthdawn module is detected.
* **GM-Only Execution & Concurrency Guard:** Prevents duplicate runs or execution by non-GM users.

## Supported Compendiums

The module automatically detects which of the following packs are installed in your Foundry VTT instance and skips any missing ones:

* **Earthdawn 4e: Player's Guide (`earthdawn-pg-compendium`)**
  * Talents, Disciplines, Goods, Namegivers, Skills, Spells, and Sample Characters.
* **Earthdawn 4e: Game Master's Guide (`earthdawn-gm-compendium`)**
  * Creature Powers, Loot, Thread Items, and Creatures.
* **Earthdawn 4e: Mystic Paths (`earthdawn-mystic-paths`)**
  * Powers, Goods, Spells, Spell Knacks, Knacks, Paths, Disciplines, and Spirits.
* **Earthdawn 4e: Companion (`earthdawn-companion`)**
  * Masks, Powers, Items, Thread Items, Knacks, Skills, Talents, and Creatures.

## Directory Structure

```text
ed4e-icon-updater/
├── assets/
│   ├── game-icons.net/          # Thematic WebP icons (including abstract/ & namegivers/)
│   └── inventory/               # Custom Earthdawn equipment & shield WebP icons
├── docs/
│   └── images/                  # Before & after preview screenshots for README
├── scripts/
│   └── main.js                  # Main synchronization logic and Foundry hooks
├── LICENSE
├── module.json
└── README.md
```

## Installation

### Method 1: Foundry VTT Setup (Manifest URL)
1. Open Foundry VTT and navigate to the **Add-on Modules** tab.
2. Click **Install Module**.
3. Paste the `module.json` manifest URL into the **Manifest URL** field:
   ```text
   [https://raw.githubusercontent.com/anibalandrade/ed4e-icon-updater/main/module.json](https://raw.githubusercontent.com/anibalandrade/ed4e-icon-updater/main/module.json)
   ```
4. Click **Install**.

### Method 2: Docker / Self-Hosted Manual Installation
If you run Foundry VTT in a Docker container (such as `felddy/foundryvtt`):
1. Extract or clone the `ed4e-icon-updater` folder directly into your mounted persistent `modules` directory on the host:
   ```bash
   /path/to/foundry/data/Data/modules/ed4e-icon-updater
   ```
2. Restart the container so Foundry indexes the new local module:
   ```bash
   docker compose restart foundry
   ```
3. Launch your Earthdawn 4e world as a **Gamemaster**, open **Game Settings → Manage Modules**, enable **ED4e Icon Updater**, and save.

## Usage & Configuration

* **Automatic Synchronization on Startup:** Enabled by default (`autoSync`). When a GM logs into the world, the module checks whether the current version and installed compendiums have already been synchronized. If not, it runs the update and displays a summary notification.
* **Manual Re-Synchronization:** Open **Game Settings → Configure Settings → ED4e Icon Updater** and click **Execute Update Now** under *Re-synchronize Icons Manually* to force a full re-check at any time.
* **Macro / Console API:** You can trigger a forced synchronization programmatically via a Script Macro or the browser console (`F12`):
  ```javascript
  game.modules.get("ed4e-icon-updater").api.run({ force: true });
  ```

## Credits & Legal

* **Icon Artwork:** Converted to `.webp` from [Game-icons.net](https://game-icons.net/) (licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)) and built-in Foundry VTT core icons.
* **System & Compendiums:** Built for the community-maintained [Earthdawn 4th Edition](https://foundryvtt.com/packages/ed4e) system on Foundry VTT. Earthdawn is a registered trademark of FASA Games, Inc.