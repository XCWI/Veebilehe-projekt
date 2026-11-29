// Tuleb synida mang.js upgrade listi pohjal
const upgradeCategories = {
    farming: [ "hoeUpgrade", "seedSelection", "irrigationCanals", "terraceFarming" ],
    buildings: [ "storagePits", "permanentShelters", "granaries", "villageWorkshops", "sanitation" ],
    wood: [ "betterAxes", "betterSaws", "sledgesRollers", "timberFrames" ],
    mining: [ "pickaxeUpgrade", "stoneBlades", "openPitQuarries", "oreSmelting", "improvedFurnaces" ],
    knowledge: [ "school", "oralTraditions", "seasonalCalendars", "navigationLore", "sharedTechniques", "naturalistRecords", "regionalKnowledge", "huntingGroupUnlock", "travelGroupUnlock", "societyGroupUnlock", "industryGroupUnlock" ],
    continents: [ "Africa", "Europe", "Asia", "Australia", "Americas", "coastalMigration", "seaCrossings", "beringiaWait", "islandWaypoints" ],
    nature: [ "fire", "fireKnowledge" ],
    hunting: [ "spearsAtlatls", "trackingSkills" ],
    travel: [ "sewnClothing", "hideShelters", "simpleRafts", "oceanBoats", "routeMarkers" ],
    society: [ "sharedCamps", "regionalExchange", "tradeRoutes" ],
    industry: [ "waterMills", "coalSteam", "mechanizedFarming", "massProduction" ]
};

const upgradeCategoryNames = {
    farming: "Farming", buildings: "Buildings", wood: "Wood production", mining: "Mining",
    knowledge: "Education / knowledge", nature: "Nature", continents: "Continents",
    hunting: "Hunting and gathering", travel: "Travel and navigation", society: "Society and trade",
    industry: "Industry"
};

let selectedUpgradeCategory = "farming";

function showUpgradeCategory(category) {
    const list = document.getElementById("upgrades-grid");
    if (!list) return;

    // Accept the old category name while keeping the page tabs aligned to game data.
    if (category === "education") category = "knowledge";
    if (!upgradeCategories[category] || !game.unlockedUpgradeCategories.includes(category)) return;
    selectedUpgradeCategory = category;

    list.replaceChildren();

    renderUpgradeCategoryTabs();

    for (const upgradeId of upgradeCategories[category] || []) {
        let upgrade = game.Upgrades?.[upgradeId];
        if (!upgrade) {
            upgrade = game.unlockingUpgrades?.[upgradeId];
            if (!upgrade) continue;
        }
        
        if (!upgrade.unlocked) continue;
        const item = document.createElement("button");
        item.className = "upgrade-item action-btn";
        item.dataset.upgradeId = upgradeId;
        item.setAttribute("aria-label", `Upgrade ${upgrade.name}`);
        if (game.Upgrades?.[upgradeId]) item.onclick = () => upgradeFunction(upgradeId);
        else item.onclick = () => upgradeUnlockFunction(upgradeId);
        item.disabled = upgrade.level >= upgrade.maxLevel;
        

        const name = document.createElement("span");
        name.textContent = `${upgrade.name}: ${upgrade.level}/${upgrade.maxLevel}`;
        
        const linebreak = document.createElement("br");
        const costs = getUpgradeCosts(upgrade);
        item.classList.toggle("affordable", !item.disabled && isEnoughResource(costs));
        const cost = document.createElement("span");
        
        cost.className = "upgrade-cost";
        cost.textContent = upgrade.level >= upgrade.maxLevel
            ? "Max level"
            : `Cost: ${costs.map(([resource, amount]) => `${amount} ${resource}`).join(", ") || "Free"}`;

        const linebreak2 = document.createElement("br");
        const upgradeBonus = document.createElement("span");
        upgradeBonus.className = "upgrade-bonus";
        if (upgrade.productionBonuses) {
        upgradeBonus.textContent = upgrade.level >= upgrade.maxLevel
            ? "Max level"
            : `Bonus: ${getUpgradeBonus(upgrade).map(([resource, amount]) => `${amount} ${resource}`).join(", ")}`;
        }
        else if (upgrade.unlockedUpgrades) {
            const unlockedNames = upgrade.unlockedUpgrades.map((unlockedId) =>
                game.Upgrades[unlockedId]?.name || game.unlockingUpgrades[unlockedId]?.name || unlockedId
            );
            upgradeBonus.textContent = upgrade.level < upgrade.maxLevel
            ? `Unlocks: ${unlockedNames.join(", ") || "Nothing"}`
            : `Unlocked: ${unlockedNames.join(", ") || "Nothing"}`;
        }
        if (upgrade.unlockedCategories?.length) {
            const categories = upgrade.unlockedCategories.map((name) => upgradeCategoryNames[name] || name);
            upgradeBonus.textContent = `Unlocks category: ${categories.join(", ")}`;
        }
        item.append(name, linebreak, cost, linebreak2, upgradeBonus);
        list.append(item);
    }
}

function renderUpgradeCategoryTabs() {
    const nav = document.querySelector(".category-tabs");
    if (!nav) return;
    nav.replaceChildren();

    for (const [category, label] of Object.entries(upgradeCategoryNames)) {
        if (!game.unlockedUpgradeCategories.includes(category)) continue;
        const button = document.createElement("button");
        button.type = "button";
        button.className = `tab-btn${category === selectedUpgradeCategory ? " active" : ""}`;
        button.textContent = label;
        button.addEventListener("click", () => showUpgradeCategory(category));
        nav.append(button);
    }
}

function refreshUpgradeAffordability() {
    document.querySelectorAll(".upgrade-item[data-upgrade-id]").forEach((item) => {
        const upgradeId = item.dataset.upgradeId;
        const upgrade = game.Upgrades?.[upgradeId] || game.unlockingUpgrades?.[upgradeId];
        const canUpgrade = upgrade && upgrade.level < upgrade.maxLevel && isEnoughResource(getUpgradeCosts(upgrade));
        item.classList.toggle("affordable", Boolean(canUpgrade));
    });
}

document.addEventListener("DOMContentLoaded", () => {
    showUpgradeCategory("farming");
});
