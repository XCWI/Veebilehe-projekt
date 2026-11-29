// Tuleb syncida mang.js upgrade listi pohjal
const upgradeCategories = {
    // kategooriatesse jaotatud upgraeded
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
    // kategooria ja sellele vastav nimi
    farming: "Farming", buildings: "Buildings", wood: "Wood production", mining: "Mining",
    knowledge: "Education / knowledge", nature: "Nature", continents: "Continents",
    hunting: "Hunting and gathering", travel: "Travel and navigation", society: "Society and trade",
    industry: "Industry"
};

// hetkel valitud kategooria
let selectedUpgradeCategory = "continents";


function showUpgradeCategory(category) {
    // võtab upgrades-grid kasti
    const list = document.getElementById("upgrades-grid");
    // kontrollib kas upgrades-grid eksisteerib
    if (!list) return;

    // kontrollib kas upgradeCategories listis on antud kategooria ning kas see on avatud
    if (!upgradeCategories[category] || !game.unlockedUpgradeCategories.includes(category)) return;
    // muudab valitud kategooria
    selectedUpgradeCategory = category;

    // asendab kõik upgrades-gridi elemendid
    list.replaceChildren();

    renderUpgradeCategoryTabs();

    // vaatab läbi kõik upgraded antud kategoorias
    for (const upgradeId of upgradeCategories[category] || []) {
        // valib antud upgrade
        let upgrade = game.Upgrades?.[upgradeId];
        // kontrollib kas upgrade eksisteerib
        if (!upgrade) {
            // kui mitte siis proovib unlockingUpgrades upgrade saada
            upgrade = game.unlockingUpgrades?.[upgradeId];
            // kontrollib kas nüüd eksisteerib
            if (!upgrade) continue;
        }
        
        // kontrollib kas upgrade on avatud
        if (!upgrade.unlocked) continue;
        // loob nupu elemendi, mis on terve upgrade kast
        const item = document.createElement("button");
        // annab vastavad klassi nimed
        item.className = "upgrade-item action-btn";
        // loob custom artibuudi, millele annab upgrade id väärtuseks
        item.dataset.upgradeId = upgradeId;

        // annab nupule funktsiooni, mida kutsuda vajutusel
        if (game.Upgrades?.[upgradeId]) item.onclick = () => upgradeFunction(upgradeId);
        else item.onclick = () => upgradeUnlockFunction(upgradeId); // kui upgrade ei ole Upgrades objektis
        // muudab nupu vajutamatuks, kui see upgrade on juba maxlevel
        item.disabled = upgrade.level >= upgrade.maxLevel;
        
        // annab nupule nime
        const name = document.createElement("span");
        name.textContent = `${upgrade.name}: ${upgrade.level}/${upgrade.maxLevel}`;
        
        // vaherida nime ja hinna vahel
        const linebreak = document.createElement("br");
        
        // arvutab upgrade hinna
        const costs = getUpgradeCosts(upgrade);

        // annab klassiks affordable, kui upgrade ei ole disabled ning kui mängijal on piisavalt ressurse 
        item.classList.toggle("affordable", !item.disabled && isEnoughResource(costs));
        
        // paneb kirja upgrade hinna
        const cost = document.createElement("span");
        
        cost.className = "upgrade-cost";
        cost.textContent = upgrade.level >= upgrade.maxLevel // kui upgrade on maxlevel, siis kuvatakse Max level, muidu Cost: hinnad
            ? "Max level"
            : `Cost: ${costs.map(([resource, amount]) => `${amount} ${resource}`).join(", ") || "Free"}`;

        // teine reavahe hinna ja boonuse vahel
        const linebreak2 = document.createElement("br");
        
        // loob boonuseks span elemendi
        const upgradeBonus = document.createElement("span");
        upgradeBonus.className = "upgrade-bonus";
        if (upgrade.productionBonuses) { // vaatab kas antud upgradel on productionBonuses key või unlcokedUpgrades key
        upgradeBonus.textContent = upgrade.level >= upgrade.maxLevel // kui upgrade on maxlevel, siis kuvatakse Max level, muidu Bonuus: boonused
            ? "Max level"
            : `Bonus: ${getUpgradeBonus(upgrade).map(([resource, amount]) => `${amount} ${resource}`).join(", ")}`;
        }
        else if (upgrade.unlockedUpgrades) {
            const unlockedNames = upgrade.unlockedUpgrades.map((unlockedId) =>
                game.Upgrades[unlockedId]?.name || game.unlockingUpgrades[unlockedId]?.name || unlockedId // teeb listi, kus upgradeId transleeritakse võimalusel hoopis upgrade nimeks
            );
            upgradeBonus.textContent = upgrade.level < upgrade.maxLevel // kui upgrade ei ole maxlevel, kuvatakse Unlocks: upgradid, vastasel juhul Unlocked: upgradid
            ? `Unlocks: ${unlockedNames.join(", ") || "Nothing"}`
            : `Unlocked: ${unlockedNames.join(", ") || "Nothing"}`;
        }
        // kontrollib kas unlockedCategoires on üldse viiteid
        if (upgrade.unlockedCategories?.length) {
            // proovib kategooria id matchida vastava kategooria nimega
            const categories = upgrade.unlockedCategories.map((name) => upgradeCategoryNames[name] || name);
            upgradeBonus.textContent = upgrade.level < upgrade.maxLevel
            ? `Unlocks category: ${categories.join(", ")}` // kui upgrade ei ole maxlevel, kuvatakse Unlocks: kategooriad, vastasel juhul Unlocked: kategooriad
            : `Unlocked category: ${categories.join(", ")}`;
        }
        // lisab kõik loodud elemendid nupu alla
        item.append(name, linebreak, cost, linebreak2, upgradeBonus);

        if (upgrade.category?.toLowerCase() === "continent" && upgradeId !== "Africa" && !item.disabled) {
            const requirement = document.createElement("span");
            requirement.className = "population-requirement";
            item.append(document.createElement("br"), requirement);
        }

        // lisab nupu suurde tabelisse
        list.append(item);
    }
    refreshUpgradeAffordability();
}

function renderUpgradeCategoryTabs() {
    // uuendab upgrade kategooriate valimise tabelit
    const nav = document.querySelector(".category-tabs");
    // kontrollib kas antud list eksisteerib
    if (!nav) return;
    // kustutab kõik selle elemendid
    nav.replaceChildren();

    // vaatab läbi kõik kategooriate nimed
    for (const [category, label] of Object.entries(upgradeCategoryNames)) {
        // kontrollib kas vastav kategooria on avatud
        if (!game.unlockedUpgradeCategories.includes(category)) continue;
        // loob nupu
        const button = document.createElement("button");
        button.type = "button";
        button.className = `tab-btn${category === selectedUpgradeCategory ? " active" : ""}`; // klassi nimi on tab-btn, kuid kui antud kategooria on valitud, siis on tab-btn active
        // tekstiks saab antud upgrade nimi
        button.textContent = label;
        // vajutuse korral kutsutakse showUpgrafeCategory funktsioon
        button.addEventListener("click", () => showUpgradeCategory(category));
        // lisab nupu listi
        nav.append(button);
    }
}

function refreshUpgradeAffordability() {
    // Arvutab elanikkonna osakaalu ning kontrollib, kas mandri avamise lävend on täidetud.
    const populationPercent = (game.population / game.populationCap) * 100;
    const meetsPopulationRequirement = game.population >= game.populationCap * 0.7;

    // Uuendab nähtavate täiustuste saadavust pärast ressursi või elanikkonna muutumist.
    document.querySelectorAll(".upgrade-item[data-upgrade-id]").forEach((item) => {
        const upgradeId = item.dataset.upgradeId;
        const upgrade = game.Upgrades?.[upgradeId] || game.unlockingUpgrades?.[upgradeId];
        const requirement = item.querySelector(".population-requirement");

        if (requirement) {
            requirement.textContent =
                `Population required: 70% of cap (current: ${Math.floor(populationPercent)}%)`;
        }

        // Täiustuse saab osta ainult siis, kui see pole maksimumtasemel ja tingimused on täidetud.
        const canUpgrade = upgrade &&
            upgrade.level < upgrade.maxLevel &&
            isEnoughResource(getUpgradeCosts(upgrade)) &&
            (!requirement || meetsPopulationRequirement);

        item.classList.toggle("affordable", Boolean(canUpgrade));
    });
}

document.addEventListener("DOMContentLoaded", () => {
    showUpgradeCategory("continents");
});
