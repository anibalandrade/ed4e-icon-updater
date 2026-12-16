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

* **WebP-First Optimization:** Uses lightweight `.webp` icons (combining built-in Foundry VTT core icons and Game-icons.net assets) to minimize bandwidth usage and speed up WebGL texture loading.
* **4-Step Synchronization Pipeline:**
  1. **Active Effects Inheritance:** Updates *Player's Guide* talents that already define custom Active Effect icons.
  2. **Compendium Dictionary Mapping:** Batch-updates items across the four major Earthdawn 4e modules using longest-key-first matching to prevent partial-name collisions.
  3. **Actor Compendium Propagation:** Automatically propagates the updated item icons into sample characters, creatures, and spirits compendiums.
  4. **World Actor Sync:** Updates embedded items on all actors currently instantiated in the active Foundry world.
* **Optional Custom Art Add-on & Auto-Revert:** Seamlessly chains with the optional **ED4e Icon Updater - Custom AI Armor & Shield Art** add-on when installed, and automatically reverts custom icons back to standard defaults if the add-on is ever disabled or removed.
* **Safe Compendium Handling:** Temporarily unlocks locked compendium packs during batch updates (`updateDocuments` / `updateEmbeddedDocuments`) and automatically re-locks them afterward.
* **Smart State Tracking:** Tracks the module version and installed compendiums per world (`syncState`), running automatically only once per version or whenever a new official Earthdawn module is detected.
* **GM-Only Execution & Concurrency Guard:** Prevents duplicate runs or execution by non-GM users.

## Optional Add-on: Custom AI Artwork

To comply with Foundry VTT's official package directory AI Content Policy, custom AI-assisted WebP icons for specialized Earthdawn armors, shields, goods (13 icons), and Namegiver races (8 icons) are distributed separately as an optional complementary add-on in this repository (`custom-art-addon/`).

* **Requires:** `ED4e Icon Updater` (base module) installed and active.
* **Add-on Manifest URL:**
  ```text
  https://raw.githubusercontent.com/anibalandrade/ed4e-icon-updater/main/custom-art-addon/module.json
  ```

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
│   └── game-icons.net/          # Thematic WebP icons (CC BY 3.0)
├── custom-art-addon/            # Optional complementary add-on (custom AI WebP art)
│   ├── assets/
│   │   ├── inventory/           # Custom Earthdawn armor, shield & goods WebP icons
│   │   └── namegivers/          # Custom Earthdawn Namegiver race WebP icons
│   ├── scripts/
│   │   └── custom-art.js        # Complementary override & sync hook logic
│   └── module.json
├── docs/
│   └── images/                  # Before & after preview screenshots for README
├── scripts/
│   └── main.js                  # Main synchronization logic, auto-revert & Foundry hooks
├── LICENSE
├── module.json
└── README.md
```

## Installation

### Method 1: Foundry VTT Setup (Manifest URL)
1. Open Foundry VTT and navigate to the **Add-on Modules** tab.
2. Click **Install Module**.
3. Paste the base `module.json` manifest URL into the **Manifest URL** field:
   ```text
   https://raw.githubusercontent.com/anibalandrade/ed4e-icon-updater/main/module.json
   ```
4. Click **Install**.
5. *(Optional)* To also install the custom armor, shield, and Namegiver artwork, repeat steps 2–4 using the add-on Manifest URL:
   ```text
   https://raw.githubusercontent.com/anibalandrade/ed4e-icon-updater/main/custom-art-addon/module.json
   ```
6. Launch your Earthdawn 4e world as a **Gamemaster**, open **Game Settings → Manage Modules**, enable **ED4e Icon Updater** (and **ED4e Icon Updater - Custom AI Armor & Shield Art**, if installed), and save.

## Usage & Configuration

* **Automatic Synchronization on Startup:** Enabled by default (`autoSync`). When a GM logs into the world, the module checks whether the current version and installed compendiums have already been synchronized. If not, it runs the update and displays a summary notification.
* **Manual Re-Synchronization:** Open **Game Settings → Configure Settings → ED4e Icon Updater** and click **Execute Update Now** under *Re-synchronize Icons Manually* to force a full re-check at any time (automatically re-applying the custom art add-on as well, if active).
* **Macro / Console API:** You can trigger a forced synchronization programmatically via a Script Macro or the browser console (`F12`):
  ```javascript
  game.modules.get("ed4e-icon-updater").api.run({ force: true });
  ```

## Credits & Legal

* **Base Module Artwork:** Converted to `.webp` from [Game-icons.net](https://game-icons.net/) (licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)) and built-in Foundry VTT core icons.
* **Optional Custom Art Add-on:** AI-assisted `.webp` illustrations for specialized Earthdawn items and Namegivers, dedicated to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
* **System & Compendiums:** Built for the community-maintained [Earthdawn 4th Edition](https://foundryvtt.com/packages/ed4e) system on Foundry VTT. Earthdawn is a registered trademark of FASA Games, Inc.