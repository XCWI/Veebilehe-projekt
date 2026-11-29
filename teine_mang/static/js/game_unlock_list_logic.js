// loob listid järgnevateks loogika operatsioonideks
const renderedDiscoveryIds = new Set();
const queuedDiscoveryIds = new Set();

function queueUpgradeContent(upgradeId) {
    // kontrollib kas funktsioonile anti upgradeId ning kas game on initsialiseeritud
    if (!upgradeId || typeof game === "undefined") return false;

    // võtab kas unlockingUpgrades või Upgrades vastava upgradeId-ga upgrade
    const item = game.unlockingUpgrades?.[upgradeId] || game.Upgrades?.[upgradeId];
    // kontrollib kas upgrade üldse tahab enda sisu kuvada, kas sellel on sisu, mida kuvada, kas seda on juba kuvatud või kas ta juba on järjekorras
    if (item?.wantsContent !== true || !item.content || renderedDiscoveryIds.has(upgradeId) || queuedDiscoveryIds.has(upgradeId)) {
        return false;
    }

    // annab delayTicks väärtuseks kas 1, või upgrade enda välja toodud oote aja
    const delayTicks = Math.max(1, Number(item.contentDelayTicks) || 1);
    
    // valmistab ühe liikme järjekorra objekti
    const queueItem = {
        upgradeId,
        // mis ticki ajal kuvada. Hetke ticki number + kui kaua tahab upgrade oodata
        displayAtTick: game.tickCount + delayTicks,
        // annab sellele järjekorra numbri ning suurendab contentQueueOrder-it, et järgmine saaks suurema numbri
        queueOrder: game.contentQueueOrder++
    };
    // lisab loodud objekti järjekorda
    game.contentQueue.push(queueItem);
    // sorteerib nüüd järjekorra, et upgraded, kes tahavad enne enda sisu kuvada oleksid ees pool
    game.contentQueue.sort((a, b) => a.displayAtTick - b.displayAtTick || a.queueOrder - b.queueOrder);
    // lisab upgradeId eestoodud listi, et kontrollida selle põhjal
    queuedDiscoveryIds.add(upgradeId);
    return true;
}
// funktsioon, mis kontrollib järjekorda
function processUpgradeContentQueue() {
    // vaatab kas järjekorras on liikmeid ning kas esimene liige on valmis.
    while (game.contentQueue.length && game.contentQueue[0].displayAtTick <= game.tickCount) {
        // võtab contentQueue esimese liikme sealt välja
        const { upgradeId } = game.contentQueue.shift();
        // eemaldab ta ka listist, kus on kõik upgraded, mis on hetkel järjekorras
        queuedDiscoveryIds.delete(upgradeId);
        // kuvab upgrade story-log divis (lehe alumine kast)
        renderUnlockedContent(upgradeId);
    }
}

function renderUnlockedContent(upgradeId) {
    // kontrollib kas funktsioonile anti upgradeId ning kas seda on juba eelnevalt kuvatud
    if (!upgradeId || renderedDiscoveryIds.has(upgradeId)) return;

    // field saab väärtuseks story-log elemendid game.html
    const field = document.getElementById("story-log");
    // kontrollib kas field eksisteerib ning kas game on initsialiseeritud
    if (!field || typeof game === "undefined") return;

    // item saab väärtuseks objekti kas unlockingUpgrades või Upgrades
    // muidugi ei saa mõlemas Upgrade listis olla sama Id-ga upgrade
    const item = game.unlockingUpgrades?.[upgradeId] || game.Upgrades?.[upgradeId];
    // kontrollib kas wantsContent on täpselt true ning kas upgrade content eksisteerib
    if (item?.wantsContent !== true || !item.content) return;

    // loob artikli elemendi, kuhu sisse lähevad pildid ja tekst
    const article = document.createElement("article");
    //annab artikli elemendile unloked-content-item ja discovery-new klassid
    article.className = "unlocked-content-item discovery-new";

    // loob custom atribuudi discoveryId ja annab selle väärtuseks vastava upgrade id-e
    article.dataset.discoveryId = upgradeId;

    // loob heading elemendi
    const heading = document.createElement("h3");
    // paneb sinna kirja antud tiitli, kui see puudub upgrade nime ning selle puudumise upgrade Id
    heading.textContent = item.content.title || item.name || upgradeId;
    // lisab heading elemendi artikli elementi
    article.append(heading);

    //vaatab kas upgrade contentis on pilt
    if (item.content.image) {
        // kui on loob pildi elemendi
        const image = document.createElement("img");
        // annab sellele pildile lingiks vastava lingi upgrade.contentis
        image.src = item.content.image;
        // lisab alternatiivi, kui pilti ei õnnest kuvada
        image.alt = item.content.imageAlt || item.content.title || item.name || "";
        // lisab pildi artikli elementi
        article.append(image);
    }
    // kontrollib kas upgrade.content sisaldab ka teksti
    if (item.content.text) {
        // kui sisaldab loob paragrahvi elemendi
        const text = document.createElement("p");
        // kirjutab sinna paragrahvi upgrade content teksti
        text.textContent = item.content.text;
        // lisab paragrahvi artiklisse
        article.append(text);
    }

    // lisab artikli story-log kasti üles
    field.prepend(article);
    // viskab kasutaja story-log kasti tippu
    field.scrollTop = 0;
    // lisab selle upgrade Id listi, millega kontrollitakse, mis upgrade on juba kuvatud
    renderedDiscoveryIds.add(upgradeId);
}
