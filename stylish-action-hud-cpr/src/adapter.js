// my-system-adapter.js
function createMySystemAdapter(BaseSystemAdapter) {
  return class CPRAdapter extends BaseSystemAdapter {
  constructor() {
    super();
    this.systemId = "cyberpunk-red-core";
  }

  getStats(actor, configAttributes) {
    if (!configAttributes?.length) return [];

    return configAttributes.map((attr) => {
      const raw = foundry.utils.getProperty(actor, attr.path);
      let value = 0;
      let max = 0;

      if (typeof raw === "object" && raw !== null) {
        value = raw.value ?? 0;
        max = raw.max ?? 0;
      } else if (typeof raw === "number") {
        value = raw;
      }

      return {
        path: attr.path,
        label: attr.label,
        color: attr.color,
        value,
        max,
        percent: max > 0 ? Math.clamp((value / max) * 100, 0, 100) : 0,
        style: attr.style || "bar",
        subtype: "resource",
        x: attr.x || 0,
        y: attr.y || 0,
      };
    });
  }

  getConditions(actor) {
    return super.getConditions(actor);
  }

  async removeCondition(actor, conditionId) {
    const effect = actor.effects.find(
      (e) => e.id === conditionId || e.name === conditionId
    );
    if (effect) {
      await effect.delete();
      ui.notifications.info(`Removed ${effect.name} from ${actor.name}`);
    }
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
        id: "equippedExplosives",
        label: "Explosive",
        icon: "fa-sharp fa-solid fa-bomb",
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

    if (!category?.systemId) {
      return { title: "", items: [] };
    }

    switch (category.systemId) {
      case "equippedGun":
        return this._getEquippedGun(actor);
      case "equippedBows":
        return this._getEquippedBows(actor);
      case "equippedExplosives":
        return this._getEquippedExplosives(actor);
      case "martialCombat":
        return this._getMartialCombat(actor);
      default:
        return { title: category.label, items: [] };
    }
  }

  _getEquippedGun(actor) {
    const aRifles = actor.items.filter(item => item.system?.weaponType === "assaultRifle" && item.system?.equipped === "equipped");
    const sRifles = actor.items.filter(item => item.system?.weaponType === "sniperRifle" && item.system?.equipped === "equipped");
    const sGun = actor.items.filter(item => item.system?.weaponType === "shotgun" && item.system?.equipped === "equipped");
    const smg = actor.items.filter(item => item.system?.weaponType === "smg" || item.system?.weaponType === "heavySmg" && item.system?.equipped === "equipped");
    const pistols = actor.items.filter(item => item.system?.weaponType === "medPistol" || item.system?.weaponType === "heavyPistol" || item.system?.weaponType === "vHeavyPistol" && item.system?.equipped === "equipped");
    return {
      title: "Guns",
      hasTabs: true,
      items: {
        weapons: aRifles.map((w) => ({
          id: w._id,
          name: w.name,
          img: w.img,
          description: `${w.system.damage} damage`,
        })),
        abilities: sRifles.map((a) => ({
          id: a._id,
          name: a.name,
          img: a.img,
          description: `${a.system.damage} damage`,
        })),
        abilities: sGun.map((b) => ({
          id: b._id,
          name: b.name,
          img: b.img,
          description: `${b.system.damage} damage`,
        })),
        abilities: smg.map((c) => ({
          id: c._id,
          name: c.name,
          img: c.img,
          description: `${c.system.damage} damage`,
        })),
        abilities: pistols.map((d) => ({
          id: d._id,
          name: d.name,
          img: d.img,
          description: `${d.system.damage} damage`,
        })), 
      },
      tabLabels: {
        aRifles: "Assault Rifles",
        sRifles: "Sniper Rifles",
        sGun: "Shot Guns",
        smg: "SMGS",
        pistols: "Pistols",
      },
    };
  }
  _getEquippedBows(actor) {
    const bows = actor.items.filter(item => item.system?.weaponType === "bow" && item.system?.equipped === "equipped");
    return {
      title: "Bows",
      hasTabs: false,
      items: {
        weapons: bows.map((e) => ({
          id: e._id,
          name: e.name,
          img: e.img,
          description: `${e.system.damage} damage`,
        })),
      },
    };
  }
  
  _getEquippedGun(actor) {
    const melee = actor.items.filter(item => item.system?.weaponType === "heavyMelee" || item.system?.weaponType === "lightMelee" || item.system?.weaponType === "medMelee" || item.system?.weaponType === "vHeavyMelee" && item.system?.equipped === "equipped");
    const hand2Hand = actor.items.filter(item => item.system?.category === "fightingSkills");
    return {
      title: "Melee",
      hasTabs: true,
      items: {
        weapons: melee.map((f) => ({
          id: f._id,
          name: f.name,
          img: f.img,
          description: `${f.system.damage} damage`,
        })),
        abilities: hand2Hand.map((g) => ({
          id: g.id,
          name: g.name,
          img: g.img,
          description: `${g.system.damage} damage`,
        })),
      },
      tabLabels: {
        melee: "Melee Weapons",
        hand2Hand: "Hand to Hand",
      },
    };
  }

  async useItem(actor, itemId) {
    if (itemId.startsWith("macro-")) {
      const macro = game.macros.get(itemId.replace("macro-", ""));
      return macro?.execute({ actor });
    }

    const item = actor.items.get(itemId);
    if (!item) {
      ui.notifications.warn(`Item not found: ${itemId}`);
      return;
    }

    if (typeof item.use === "function") return item.use();
    if (typeof item.roll === "function") return item.roll();
    return item.sheet.render(true);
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
    priority: 0,
    source: "cyberpunk-red-core",
  });

  api.registerDefaultAttributes("cyberpunk-red-core", [
    { path: "system.derivedStats.hp", label: "HP", color: "#e61c34", style: "bar" },
    { path: "system.externalData.currentArmorBody.value", label: "AP", color: "#cbcbcb", style: "dots" },
  ]);

  api.registerDefaultLayout("cyberpunk-red-core", [
    { systemId: "equippedGun", label: "Guns", icon: "fa-sharp fa-solid fa-crosshairs" },
    { systemId: "equippedBows", label: "Bows", icon: "fa-sharp fa-solid fa-bow-arrow" },
    { systemId: "equippedExplosives", label: "Explosive", icon: "fa-sharp fa-solid fa-bomb" },
    { systemId: "martialCombat", label: "Martial Skills", icon: "fa-sharp fa-solid fa-hand-fist" },
  ]);
});