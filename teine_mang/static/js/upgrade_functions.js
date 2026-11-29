function upgradeFunction(upgradeId) {
    const upgrade = game.Upgrades[upgradeId];
    // kontrollib kas upgrade eksisteerib ning kas upgrade level on väiksem kui maksimaalne level
    if (!upgrade || upgrade.level >= upgrade.maxLevel) return false;

    // vaadata helper_functions.js
    const costs = getUpgradeCosts(upgrade);
    if (!isEnoughResource(costs)) return false;

    // lahutab igasts ressursist vastava hinna
    for (const [resource, cost] of costs) {
        game[resource] -= cost;
    }

    // vaadata helper_functions.js
    const bonuses = getUpgradeBonus(upgrade);

    // vaatab iga omaduse ükshaaval läbi
    for (const [resource, bonus] of bonuses) {
        // lisab resource stringile "Rate" lõppu
        const rateKey = `${resource}Rate`;
        // vaatab kas loodud key eksisteerib
        if (Number.isFinite(game[rateKey])) {
            // lisab sellele arvutatud boonuse
            game[rateKey] += bonus;
        }
    }
    // salvestab vana leveli numbri
    const levelBefore = upgrade.level;
    // lisab levelile ühe juurde
    upgrade.level += 1;
    // lisab kirje story-log kasti
    addUpgradeStoryLog(upgrade, levelBefore);
    // vaatab kas upgrade tahab enda sisu kuvada
    if (upgrade.wantsContent === true) {
        // vaadata game_unlock_list_logic.js
        queueUpgradeContent(upgradeId);
    }

    // vaadata mang.js
    renderStats();
    // kontrollib kas eksisteerib funktsioon nimega showUpgradeCategory
    if (typeof showUpgradeCategory === "function") {
        // vaadata game_upgrade_list_logic.js
        showUpgradeCategory(selectedUpgradeCategory || "farming");
    }
    return true;
}

// sarnase struktuuriga nagu upgradeFunction, aga ei lisa rate-dele, vaid unlockib upgrade
function upgradeUnlockFunction(upgradeId) {
    const upgrade = game.unlockingUpgrades[upgradeId];
    if (!upgrade || upgrade.level >= upgrade.maxLevel) return false;

    // vaatab, kas 70% populatsiooni limiidist on saadud
    if (
    upgrade.category?.toLowerCase() === "continent" &&
    game.population < game.populationCap * 0.7
    ) {
    return false;
}
    const costs = getUpgradeCosts(upgrade);

    if (!isEnoughResource(costs)) return false;

    for (const [resource, cost] of costs) {
        game[resource] -= cost;
    }

    // avab kõik upgraded unlockedUpgrades ehk seab unlocked 1-ks
    for (const unlockedId of upgrade.unlockedUpgrades) {
        if (game.Upgrades[unlockedId]) game.Upgrades[unlockedId].unlocked = 1;
        else if (game.unlockingUpgrades[unlockedId]) game.unlockingUpgrades[unlockedId].unlocked = 1; // vaatab kas antud upgrade on hoopis unlockingUpgrades
    }
    // avab ka antud kategooriad
    for (const category of upgrade.unlockedCategories || []) {
        if (!game.unlockedUpgradeCategories.includes(category)) {
            game.unlockedUpgradeCategories.push(category); // lisab antud kategooria avatud kategooriate listi
        }
    }

    const levelBefore = upgrade.level;
    upgrade.level += 1;
    addUpgradeStoryLog(upgrade, levelBefore);
    if (upgrade.category?.toLowerCase() === "continent") {
        if (!game.discoveredContinents.includes(upgrade.name)) {
            game.discoveredContinents.push(upgrade.name);
            game.populationCap += 2000000;
        }
        renderDiscoveredContinents();
    }
    if (upgrade.wantsContent === true) {
        queueUpgradeContent(upgradeId);
    }

    renderStats();
    if (typeof showUpgradeCategory === "function") {
        showUpgradeCategory(selectedUpgradeCategory || "farming"); // vaikeseade on põllumajandus kategoorial
    }
    return true;
}

function addUpgradeStoryLog(upgrade, levelBefore) {
    // võtab story-log kasti
    const field = document.getElementById("story-log");
    // kontrollib kas see kast eksisteerib
    if (!field) return;

    // loob paragrahvi
    const entry = document.createElement("p");
    // annab sellele paragrahvile story-entry klassi
    entry.className = "story-entry";
    // loob selle sisu
    entry.textContent = ` › ${upgrade.name} lvl ${levelBefore} -> lvl ${upgrade.level < upgrade.maxLevel ? upgrade.level : "Max"}`;
    //paneb selle kasti tippu
    field.prepend(entry);
}
