const renderedDiscoveryIds = new Set();
const queuedDiscoveryIds = new Set();

function queueUpgradeContent(upgradeId) {
    if (!upgradeId || typeof game === "undefined") return false;

    const item = game.unlockingUpgrades?.[upgradeId] || game.Upgrades?.[upgradeId];
    if (item?.wantsContent !== true || !item.content || renderedDiscoveryIds.has(upgradeId) || queuedDiscoveryIds.has(upgradeId)) {
        return false;
    }

    const delayTicks = Math.max(1, Number(item.contentDelayTicks) || 1);
    const queueItem = {
        upgradeId,
        displayAtTick: game.tickCount + delayTicks,
        queueOrder: game.contentQueueOrder++
    };
    game.contentQueue.push(queueItem);
    game.contentQueue.sort((a, b) => a.displayAtTick - b.displayAtTick || a.queueOrder - b.queueOrder);
    queuedDiscoveryIds.add(upgradeId);
    return true;
}

function processUpgradeContentQueue() {
    while (game.contentQueue.length && game.contentQueue[0].displayAtTick <= game.tickCount) {
        const { upgradeId } = game.contentQueue.shift();
        queuedDiscoveryIds.delete(upgradeId);
        renderUnlockedContent(upgradeId);
    }
}

function renderUnlockedContent(upgradeId) {
    if (!upgradeId || renderedDiscoveryIds.has(upgradeId)) return;

    const panel = document.getElementById("unlocked-content");
    const entries = document.getElementById("unlocked-content-list");
    const field = document.getElementById("story-log");
    if (!field || typeof game === "undefined") return;

    const item = game.unlockingUpgrades?.[upgradeId] || game.Upgrades?.[upgradeId];
    if (item?.wantsContent !== true || !item.content) return;

    for (const oldEntry of field.children) {
        const currentOpacity = Number(oldEntry.style.opacity || 1);
        oldEntry.style.opacity = String(Math.max(0.18, currentOpacity * 0.72));
    }

    const article = document.createElement("article");
    article.className = "unlocked-content-item discovery-new";
    article.dataset.discoveryId = upgradeId;

    const heading = document.createElement("h3");
    heading.textContent = item.content.title || item.name || upgradeId;
    article.append(heading);

    if (item.content.image) {
        const image = document.createElement("img");
        image.src = item.content.image;
        image.alt = item.content.imageAlt || item.content.title || item.name || "";
        article.append(image);
    }

    if (item.content.text) {
        const text = document.createElement("p");
        text.textContent = item.content.text;
        article.append(text);
    }

    field.prepend(article);
    renderedDiscoveryIds.add(upgradeId);
    if (panel) panel.hidden = false;
}
