const ADDON_ID = "ed4e-icon-updater-custom-art";
const BASE_MODULE_ID = "ed4e-icon-updater";
const INVENTORY_BASE = `modules/${ADDON_ID}/assets/inventory`;
const NAMEGIVER_BASE = `modules/${ADDON_ID}/assets/namegivers`;

// Mapping of custom inventory/equipment icons
const CUSTOM_INVENTORY_MAPPING = {
  "crystal ringlet": `${INVENTORY_BASE}/Crystal_Ringlet.webp`,
  "crystal buckler": `${INVENTORY_BASE}/Crystal_Buckler.webp`,
  "crystal raider": `${INVENTORY_BASE}/Crystal_Raider.webp`,
  "living crystal": `${INVENTORY_BASE}/Living_Crystal2.webp`,
  "obsidiman skin": `${INVENTORY_BASE}/Obsidiman_Skin.webp`,
  "blood pebble": `${INVENTORY_BASE}/Blood_Pebbles.webp`,
  "crystal plate": `${INVENTORY_BASE}/Crystal_Plate.webp`,
  "hawk hatchet": `${INVENTORY_BASE}/Hawk_Hatchet.webp`,
  "wyvern skin": `${INVENTORY_BASE}/Wyvern_Skin.webp`,
  "fernweave": `${INVENTORY_BASE}/Fernweave.webp`,
  "ring mail": `${INVENTORY_BASE}/Ring_Mail.webp`,
  "ferndask": `${INVENTORY_BASE}/Ferndask.webp`,
  "rider": `${INVENTORY_BASE}/Riders.webp`
};

// Mapping of custom Namegiver (races) icons
const CUSTOM_NAMEGIVER_MAPPING = {
  "dwarf": `${NAMEGIVER_BASE}/dwarf.webp`,
  "elf": `${NAMEGIVER_BASE}/elf.webp`,
  "human": `${NAMEGIVER_BASE}/human.webp`,
  "obsidiman": `${NAMEGIVER_BASE}/obsidiman.webp`,
  "ork": `${NAMEGIVER_BASE}/ork.webp`,
  "t'skrang": `${NAMEGIVER_BASE}/tskrang.webp`,
  "troll": `${NAMEGIVER_BASE}/troll.webp`,
  "windling": `${NAMEGIVER_BASE}/windling.webp`
};

// Configuration by compendium of items
const CUSTOM_PACK_CONFIGS = [
  {
    packKey: "earthdawn-pg-compendium.playersguide-namegiver-en",
    mapping: CUSTOM_NAMEGIVER_MAPPING
  },
  {
    packKey: "earthdawn-pg-compendium.playersguide-goods-en",
    mapping: CUSTOM_INVENTORY_MAPPING
  },
  {
    packKey: "earthdawn-gm-compendium.game-masters-guide-loot-en",
    mapping: CUSTOM_INVENTORY_MAPPING
  },
  {
    packKey: "earthdawn-mystic-paths.mystic-paths-goods-en",
    mapping: CUSTOM_INVENTORY_MAPPING
  },
  {
    packKey: "earthdawn-companion.companion-items-en",
    mapping: CUSTOM_INVENTORY_MAPPING
  }
];

const TARGET_ACTOR_PACKS = [
  "earthdawn-pg-compendium.playersguide-sample-character-en",
  "earthdawn-gm-compendium.game-masters-guide-creatures-en",
  "earthdawn-mystic-paths.mystic-paths-spirits-en",
  "earthdawn-companion.companion-creatures-en"
];

function matchFromMapping(name, mapping) {
  const lower = name.toLowerCase();
  const sortedKeys = Object.keys(mapping).sort((a, b) => b.length - a.length);
  for (const key of sortedKeys) {
    if (lower.includes(key)) return mapping[key];
  }
  return null;
}

async function applyCustomArt({ force = false } = {}) {
  if (!game.user.isGM) return;

  const addonVersion = game.modules.get(ADDON_ID)?.version || "1.0.0";
  const lastAppliedVersion = game.settings.get(ADDON_ID, "appliedVersion");
  if (!force && lastAppliedVersion === addonVersion) return;

  let updatedItems = 0;

  // 1. Updates the specific compendiums (Namegivers and Equipment)
  for (const { packKey, mapping } of CUSTOM_PACK_CONFIGS) {
    const pack = game.packs.get(packKey);
    if (!pack) continue;

    const wasLocked = pack.locked;
    if (wasLocked) await pack.configure({ locked: false });

    const docs = await pack.getDocuments();
    const updates = [];
    for (const item of docs) {
      const customImg = matchFromMapping(item.name, mapping);
      if (customImg && item.img !== customImg) {
        updates.push({ _id: item.id, img: customImg });
      }
    }

    if (updates.length > 0) {
      await Item.updateDocuments(updates, { pack: packKey });
      updatedItems += updates.length;
    }

    if (wasLocked) await pack.configure({ locked: true });
  }

  // 2. Propagates both equipment and the Namegiver record embedded within the Actors.
  const syncActorEmbedded = async (actor) => {
    const updates = [];
    for (const item of actor.items) {
      const targetMapping = item.type === "namegiver"
        ? CUSTOM_NAMEGIVER_MAPPING
        : CUSTOM_INVENTORY_MAPPING;

      const customImg = matchFromMapping(item.name, targetMapping);
      if (customImg && item.img !== customImg) {
        updates.push({ _id: item.id, img: customImg });
      }
    }
    if (updates.length > 0) {
      await actor.updateEmbeddedDocuments("Item", updates);
      updatedItems += updates.length;
    }
  };

  for (const packKey of TARGET_ACTOR_PACKS) {
    const pack = game.packs.get(packKey);
    if (!pack) continue;

    const wasLocked = pack.locked;
    if (wasLocked) await pack.configure({ locked: false });

    const actors = await pack.getDocuments();
    for (const actor of actors) {
      await syncActorEmbedded(actor);
    }

    if (wasLocked) await pack.configure({ locked: true });
  }

  // 3. Propagates to actors already instantiated in the current world
  for (const actor of game.actors.contents) {
    await syncActorEmbedded(actor);
  }

  await game.settings.set(ADDON_ID, "appliedVersion", addonVersion);
  if (updatedItems > 0) {
    ui.notifications.info(`[ED4e Custom Art] ${updatedItems} items and Namegivers updated with custom icons.`);
  }
}

Hooks.once("init", () => {
  game.settings.register(ADDON_ID, "appliedVersion", {
    name: "Applied Version",
    scope: "world",
    config: false,
    type: String,
    default: ""
  });
});

Hooks.once("ready", async () => {
  if (!game.user.isGM) return;

  // Triggers the add-on whenever the base module is executed manually
  const baseModule = game.modules.get(BASE_MODULE_ID);
  if (baseModule?.api?.run) {
    const originalRun = baseModule.api.run;
    baseModule.api.run = async (options = {}) => {
      await originalRun(options);
      await applyCustomArt({ force: options.force ?? false });
    };
  }

  // Waits for the base module to finish if it's running on startup
  setTimeout(async () => {
    while (game.modules.get(BASE_MODULE_ID)?.api?.isRunning?.()) {
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    await applyCustomArt({ force: false });
  }, 1500);
});