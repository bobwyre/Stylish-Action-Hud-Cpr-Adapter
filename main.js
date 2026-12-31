const systemId = "cyberpunk-red-core"

// my-system-adapter.js
function createMySystemAdapter(BaseSystemAdapter) {
  return class CPRAdapter extends BaseSystemAdapter {
  constructor() {
    super();
    this.systemId = "cyberpunk-red-core";
  }

  getActionCategories(actor) {
    return [
      {
        id: "equippedGun",
        label: "Guns",
        icon: "fa-sharp fa-solid fa-crosshairs",
        type: "submenu"
      },
      {
        id: "equippedBows",
        label: "Bows",
        icon: "fa-sharp fa-solid fa-bow-arrow",
        type:"submenu"
      },
      {
        id: "martialCombat",
        label: "Martial Skills",
        icon: "fa-sharp fa-solid fa-hand-fist",
        type:"submenu"
      }
      //{ id: "combat", systemId: "combat", label: "Combat", icon: "fa-solid fa-swords", type: "submenu" },
      //{ id: "magic", systemId: "magic", label: "Magic", icon: "fa-solid fa-hat-wizard", type: "submenu" },
      //{ id: "items", systemId: "items", label: "Items", icon: "fa-solid fa-backpack", type: "submenu" },
      //{ id: "sheet", label: "Sheet", icon: "fa-solid fa-id-card", type: "sheet" },
    ];
  }

  async getSubMenuData(actor, categoryId) {
    const categories = this.getActionCategories(actor);
    const category = categories.find((entry) => entry.id === categoryId);

    if (!category?.id) {
      return { title: "", items: [] };
    }

    switch (category.id) {
      case "equippedGun":
        return this._getEquippedGun(actor);
      case "equippedBows":
        return this._getEquippedBows(actor);
      case "martialCombat":
        return this._getMartialCombat(actor);
      default:
        return { title: category.label, items: [] };
    }
  }

  _getEquippedGun(actor) {
    const aRifles = actor.items.filter((a) => a.system?.weaponType === "assaultRifle" && a.system?.equipped === "equipped");
    const sRifles = actor.items.filter((b) => b.system?.weaponType === "sniperRifle" && b.system?.equipped === "equipped");
    const sGun = actor.items.filter((c) => c.system?.weaponType === "shotgun" && c.system?.equipped === "equipped");
    const smg = actor.items.filter((d) => (d.system?.weaponType === "smg" || d.system?.weaponType === "heavySmg") && d.system?.equipped === "equipped");
    const pistols = actor.items.filter((e) => (e.system?.weaponType === "medPistol" || e.system?.weaponType === "heavyPistol" || e.system?.weaponType === "vHeavyPistol") && e.system?.equipped === "equipped");
    const explosives = actor.items.filter((g) => (g.system?.weaponType === "thrownWeapon" || g.system?.weaponType === "grenadeLauncher" || g.system?.weaponType === "rocketLauncher") && g.system?.equipped === "equipped");
    return {
      title: "Guns",
      hasTabs: true,
      items: {
        aRifles: aRifles.map((a) => ({
          id: a._id,
          name: a.name,
          img: a.img,
          description: `${a.system.damage} damage`,
        })),
        sRifles: sRifles.map((b) => ({
          id: b._id,
          name: b.name,
          img: b.img,
          description: `${b.system.damage} damage`,
        })),
        sGun: sGun.map((c) => ({
          id: c._id,
          name: c.name,
          img: c.img,
          description: `${c.system.damage} damage`,
        })),
        smg: smg.map((d) => ({
          id: d._id,
          name: d.name,
          img: d.img,
          description: `${d.system.damage} damage`,
        })),
        pistols: pistols.map((e) => ({
          id: e._id,
          name: e.name,
          img: e.img,
          description: `${e.system.damage} damage`,
        })), 
        explosives: explosives.map((g) => ({
          id: g._id,
          name: g.name,
          img: g.img,
          description: `${g.system.damage} damage`,
        })), 
      },
      tabLabels: {
        aRifles: "Assault Rifles",
        sRifles: "Sniper Rifles",
        sGun: "Shot Guns",
        smg: "SMGS",
        pistols: "Pistols",
        explosives: "Launchers",
      },
    };
  }
  _getEquippedBows(actor) {
    const bows = actor.items.filter((i) => i.system?.weaponType === "bow" && i.system?.equipped === "equipped");
    return {
      title: "Bows",
      hasTabs: false,
      items: bows.map((w) => ({
        id: `${actor.items._id}`,
        name: `${actor.items.name}`,
        img: `${actor.items.img}`,
        description: `${w.system.damage} damage`,
        })),
    },
  }

  _getMartialCombat(actor) {
    const melee = actor.items.filter((i) => (i.system?.weaponType === "heavyMelee" || i.system?.weaponType === "lightMelee" || i.system?.weaponType === "medMelee" || i.system?.weaponType === "vHeavyMelee") && i.system?.equipped === "equipped");
    const hand2Hand = actor.items.filter((i) => i.system.category === "fightingSkills");
    return {
      title: "Melee",
      hasTabs: true,
      items: {
        melee: melee.map((f) => ({
          id: f._id,
          name: f.name,
          img: f.img,
          description: `${f.system.damage} damage`,
        })),
        hand2Hand: hand2Hand.map((h) => ({
          id: h._id,
          name: h.name,
          img: h.img,
        })),
      },
      tabLabels: {
        melee: "Melee Weapons",
        hand2Hand: "Hand to Hand",
      },
    };
  }

  async useItem(actor, itemId) {
  const item = actor?.items?.get(itemId);
  if (!item) {
    ui.notifications.warn(`Item not found: ${itemId}`);
    return;
  }
  return game.cpr.macro.rollItemMacro(item.name);
  }

  getDefaultAttributes() {
    return [
      { path: "system.derivedStats.hp", label: "HP", color: "#e61c34", style: "bar" },
      { path: "system.externalData.currentArmorBody.value", label: "AP", color: "#cbcbcb", style: "dots" },
    ];
  }

  getTrackableAttributes(actor) {
    const paths = [];

    const scan = (obj, prefix, depth = 0) => {
      if (depth > 4) return;

      for (const [key, value] of Object.entries(obj)) {
        if (typeof value === "object" && value !== null) {
          if ("value" in value && typeof value.value === "number") {
            paths.push({
              path: `${prefix}.${key}.value`,
              label: key.charAt(0).toUpperCase() + key.slice(1),
            });
          } else {
            scan(value, `${prefix}.${key}`, depth + 1);
          }
        }
      }
    };

    if (actor?.system) {
      scan(actor.system, "system");
    }

    return paths;
  }
  };
}

// Registration
Hooks.once("stylish-action-hud.apiReady", (api) => {
  const CPRAdapter = createMySystemAdapter(api.BaseSystemAdapter);
  api.registerSystemAdapter("cyberpunk-red-core", CPRAdapter, {
    priority: 1,
    source: "cyberpunk-red-core",
  });
});