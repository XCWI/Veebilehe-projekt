function getUpgradeCosts(upgrade) {
    // võtab kas upgrade.upgradeCostCategories objekti või tühja objekti, kui puudub
    return Object.entries(upgrade.upgradeCostCategories || {}).map(
        // iga objekti omaduse põhjal mapib ümber, arvutades sellega
        ([resource, multiplier]) => [
            resource, // ressursi nimi
            Math.ceil(upgrade.initialCost * (upgrade.costPerLevel*2 ** (upgrade.level*2)) * multiplier) // vastav arvutus
        ]
    );
}

function isEnoughResource(costs) {
    // kontrollib kas kõik costs, mida arvutab getUpgradeCosts tavaliselt, omadused oleksid väiksemad kui ressurside number
    // samas kontrollib kas antud ressurs on üldse arv
    // isegi kui üks on väiksem tagastab false 
    return costs.every(([resource, cost]) => Number.isFinite(game[resource]) && game[resource] >= cost);
}

function getUpgradeBonus(upgrade) {
    // sarnane getUpgradeCosts, kuid arvutab hoopis boonuse
    return Object.entries(upgrade.productionBonuses || {}).map(
        ([resource, multiplier]) => [
            resource,
            Math.floor(upgrade.initialBonus + upgrade.bonusPerLevel * upgrade.level * multiplier)
        ]
    );
}