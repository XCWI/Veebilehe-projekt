function upgradeFunction(upgradeId) {
    const upgrade = game.Upgrades[upgradeId];
    if (!upgrade || upgrade.level >= upgrade.maxLevel) return false;

    const costs = getUpgradeCosts(upgrade);
    if (!isEnoughResource(costs)) return false;

    for (const [resource, cost] of costs) {
        game[resource] -= cost;
    }

    const bonuses = getUpgradeBonus(upgrade);

    for (const [resource, bonus] of bonuses) {
        const rateKey = `${resource}Rate`;
        if (Number.isFinite(game[rateKey])) {
            game[rateKey] += bonus;
        }
    }
    const levelBefore = upgrade.level;
    upgrade.level += 1;
    addUpgradeStoryLog(upgrade, levelBefore);
    if (upgrade.wantsContent === true) {
        upgrade.contentRevealed = true;
        queueUpgradeContent(upgradeId);
    }

    renderStats();
    if (typeof showUpgradeCategory === "function") {
        showUpgradeCategory(selectedUpgradeCategory || "farming");
    }
    return true;
}

function upgradeUnlockFunction(upgradeId) {
    const upgrade = game.unlockingUpgrades[upgradeId];
    if (!upgrade || upgrade.level >= upgrade.maxLevel) return false;

    const costs = getUpgradeCosts(upgrade);

    if (!isEnoughResource(costs)) return false;

    for (const [resource, cost] of costs) {
        game[resource] -= cost;
    }

    for (const unlockedId of upgrade.unlockedUpgrades) {
        if (game.Upgrades[unlockedId]) game.Upgrades[unlockedId].unlocked = 1;
        else if (game.unlockingUpgrades[unlockedId]) game.unlockingUpgrades[unlockedId].unlocked = 1;
    }
    for (const category of upgrade.unlockedCategories || []) {
        if (!game.unlockedUpgradeCategories.includes(category)) {
            game.unlockedUpgradeCategories.push(category);
        }
    }
    const levelBefore = upgrade.level;
    upgrade.level += 1;
    addUpgradeStoryLog(upgrade, levelBefore);
    if (upgrade.category?.toLowerCase() === "continent") {
        if (!game.discoveredContinents.includes(upgrade.name)) {
            game.discoveredContinents.push(upgrade.name);
        }
        renderDiscoveredContinents();
    }
    if (upgrade.wantsContent === true) {
        upgrade.contentRevealed = true;
        queueUpgradeContent(upgradeId);
    }

    renderStats();
    if (typeof showUpgradeCategory === "function") {
        showUpgradeCategory(selectedUpgradeCategory || "farming");
    }
    return true;
}

function addUpgradeStoryLog(upgrade, levelBefore) {
    const field = document.getElementById("story-log");
    if (!field) return;

    const entry = document.createElement("p");
    entry.className = "story-entry";
    entry.textContent = ` › ${upgrade.name} lvl ${levelBefore} -> lvl ${upgrade.level < upgrade.maxLevel ? upgrade.level : "Max"}`;
    field.prepend(entry);
}
