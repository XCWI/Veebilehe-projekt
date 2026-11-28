function getUpgradeCosts(upgrade) {
    return Object.entries(upgrade.upgradeCostCategories || {}).map(
        ([resource, multiplier]) => [
            resource,
            Math.ceil(upgrade.initialCost * (upgrade.costPerLevel*2 ** (upgrade.level*2)) * multiplier)
        ]
    );
}

function isEnoughResource(costs) {
    return costs.every(([resource, cost]) => Number.isFinite(game[resource]) && game[resource] >= cost);
}

function getUpgradeBonus(upgrade) {
    return Object.entries(upgrade.productionBonuses || {}).map(
        ([resource, multiplier]) => [
            resource,
            Math.floor(upgrade.initialBonus + upgrade.bonusPerLevel * upgrade.level * multiplier)
        ]
    );
}