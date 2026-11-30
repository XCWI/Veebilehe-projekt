// proovib hoida kindlat keelt läbi koodi. Kood ise jargib inglise keelt, aga kommentaarid on eesti keeles
// also lugesin, et js kasutatakse camelCase, seega proovime seda kasutada

// funktsioon, millega lisada upgrade hõlbsamalt
function createRateUpgrade(name, category, initialCost, costResources, productionBonuses, storyText = "") {
    return {
        name,
        category,
        unlocked: 0,
        level: 0,
        maxLevel: 3,
        initialCost,
        costPerLevel: 1.6,
        initialBonus: 1,
        productionBonuses,
        bonusPerLevel: 1.2,
        upgradeCostCategories: costResources,
        wantsContent: Boolean(storyText),
        ...(storyText ? { content: { title: name, text: storyText, image: "", imageAlt: "" } } : {})
    };
}

class incrementalGame {
    constructor() {
        // kas mäng jookseb indikaator
        this.gameRunning = 1;
        
        // Piltide kaust
        this.imagePath = "../static/js/story_pildid/";

        // erinevad statid ja nende juurde tulemise rate
        this.population = 9905.0; // Algne populatsioon
        this.growthRate =  0.1; // Kasvu määr (10%)
        this.populationCap = 1000000; // Maksimaale populatsioon
    
        this.wood = 2;
        this.woodRate = 1;

        this.knowledge = 0;
        this.knowledgeRate = 1;
        
        this.food = 60;
        this.foodRate = 1;

        this.stone = 0;
        this.stoneRate = 1;

        this.iron = 0;
        this.ironRate = 1;

        // list kontinentidest, mis on avastatud 
        this.discoveredContinents = [];

        // erinevad upgrade kategooriad
        this.unlockedUpgradeCategories = ["continents"];
        
        // mängu ticki lugeja
        this.tickCount = 0;

        // loogika, et kuvada storyt pärast ettenähtud aega
        this.contentQueue = [];
        this.contentQueueOrder = 0;

        // upgrade list, mis ei lisa ratele midagi juurde, kuid mis avavad teisi upgrade
        this.unlockingUpgrades = {};
        Object.assign(this.unlockingUpgrades, {
            Africa: {
                name: "Africa",
                category: "continent",
                // unlocked näitab, kas upgrade on avastatue, kui unlocked = 0, siis mingi unlockinUpgrade peaks selle avama
                unlocked: 1,
                level: 0,
                maxLevel: 1,
                // upgrade hind arvutatakse järgneva valemi alusel initialCost * (costPerLevel*2 ** (level*2)) * multiplier
                // multiplier tähendab upgraeCostCategories tulenevat kordajat, koos vastava ressursiga
                initialCost: 0,
                costPerLevel: 1,
                // tühi upgradeCostCategories tähendab, et upgrade ei võta ühestki ressursist midagi
                upgradeCostCategories: {},
                unlockedUpgrades: [ "betterSaws", "Europe" ],
                // wantsContent annab teada, et tema content tuleks lisada kuvamise järjekorda
                wantsContent: true,
                content: {
                    title: "Africa",
                    text: "The first human tribes have emerged in the cradle of Africa. Equipped with rudimentary tools and a spark of ambition, their journey to becoming the undisputed rulers of nature has begun.",
                    image: "../static/js/story_pildid/africa.png",
                    imageAlt: "" 
                },
            },
            Europe: {
                name: "Europe",
                category: "continent",
                unlocked: 0,
                level: 0,
                maxLevel: 1,
                initialCost: 0,
                costPerLevel: 1,
                upgradeCostCategories: {},
                unlockedUpgrades: [ "betterSaws", "Asia" ],
                wantsContent: true,
                content: {
                    title: "Europe",
                    text: "Driven by curiosity and hunger, humanity sets foot on a new continent: Europe. As they adapt and evolve, their growing dominance comes at a steep price—the once-abundant wildlife of Africa is beginning to dwindle.",
                    image: "../static/js/story_pildid/europe.png",
                    imageAlt: ""
                },
            },
            Asia: {
                name: "Asia",
                category: "continent",
                unlocked: 0,
                level: 0,
                maxLevel: 1,
                initialCost: 0,
                costPerLevel: 1,
                upgradeCostCategories: {},
                unlockedUpgrades: [ "betterSaws", "beringiaWait" ],
                wantsContent: true,
                content: {
                    title: "Asia",
                    text: "Asia—a vast, uncharted frontier waiting to be conquered. Humanity's rapid evolution reaches new heights, leaving behind a scarred world: only scattered remnants of forests survive in Africa and Europe, and nearly 90% of their native animal species have been driven to extinction.",
                    image: "../static/js/story_pildid/asia.png",
                    imageAlt: ""
                },
            },
            Australia: {
                name: "Australia",
                category: "continent",
                unlocked: 0,
                level: 0,
                maxLevel: 1,
                initialCost: 0,
                costPerLevel: 1,
                upgradeCostCategories: {},
                unlockedUpgrades: [ "betterSaws" ],
                wantsContent: true,
                content: {
                    title: "Australia",
                    text: "Crossing treacherous waters, humans finally reach the distant shores of Australia. The migration has been long and unforgiving, and the fragile ecosystems of countless islands along the way have been wiped out forever.",
                    image: "../static/js/story_pildid/oceania.png",
                    imageAlt: ""
                },
            },
            Americas: {
                name: "Americas",
                category: "continent",
                unlocked: 0,
                level: 0,
                maxLevel: 1,
                initialCost: 0,
                costPerLevel: 1,
                upgradeCostCategories: {},
                unlockedUpgrades: [ "betterSaws" ],
                wantsContent: true,
                content: {
                    title: "Americas",
                    text: "Taking giant leaps forward in technology and ambition, humanity now sets its sights on the final frontier: the Americas. The entire world is within their grasp, yet a critical question remains—what will be left to rule?",
                    image: "../static/js/story_pildid/south_america.png",
                    imageAlt: ""
                },
            },
            coastalMigration: {
                name: "Coastal Migration", category: "exploration", unlocked: 1, level: 0, maxLevel: 1,
                initialCost: 8, costPerLevel: 1, upgradeCostCategories: { food: 1, knowledge: 1 },
                unlockedUpgrades: ["seaCrossings"],
                wantsContent: true,
                content: { title: "Coastal Migration", text: "Following the coast opens new routes and reveals unfamiliar habitats, yet the sudden human presence disrupts delicate shorelines and puts coastal species under pressure.", image: "../static/js/story_pildid/coast.jpg" }
            },
            seaCrossings: {
                name: "Sea Crossings", category: "exploration", unlocked: 0, level: 0, maxLevel: 1,
                initialCost: 14, costPerLevel: 1, upgradeCostCategories: { wood: 1, food: 1, knowledge: 1 },
                unlockedUpgrades: ["Australia", "islandWaypoints"],
                wantsContent: true,
                content: { title: "Sea Crossings", text: "Boats carry people across the sea to Sahul and nearby islands. The arrival of humans on islands and their gradual settlement puts the local ecology under heavy strain, as isolated species have nowhere left to flee. About 88% of Sahul's megafauna went extinct since the humans first arrived there.", image: `${this.imagePath}diprotodon.png` }
            },
            beringiaWait: {
                name: "Beringia Waiting Period", category: "exploration", unlocked: 0, level: 0, maxLevel: 1,
                initialCost: 16, costPerLevel: 1, upgradeCostCategories: { food: 1, knowledge: 1 },
                unlockedUpgrades: ["Americas"],
                wantsContent: false,
            },
            islandWaypoints: {
                name: "Island Waypoints", category: "exploration", unlocked: 0, level: 0, maxLevel: 1,
                initialCost: 18, costPerLevel: 1, upgradeCostCategories: { wood: 1, knowledge: 1 },
                unlockedUpgrades: [],
                wantsContent: true,
                content: { title: "Island Waypoints", text: "Isolated island species are especially vulnerable to hunting and introduced animals.", image: `${this.imagePath}Giant_Echidna.png` }
            },
            fire: {
                name: "Fire",
                category: "nature",
                unlocked: 1,
                level: 0,
                maxLevel: 1,
                initialCost: 10,
                costPerLevel: 1,
                upgradeCostCategories: { knowledge: 4, wood: 1.2 },
                unlockedUpgrades: [  ],
                wantsContent: true,
                content: { title: "Fire", text: "The first humans have discovered fire. What changes will this bring?", image: "../static/js/story_pildid/fire.png", imageAlt: "" },
            },
            huntingGroupUnlock: {
                name: "Hunting and Gathering Traditions", category: "category", unlocked: 1, level: 0, maxLevel: 1,
                initialCost: 8, costPerLevel: 1, upgradeCostCategories: { food: 1, knowledge: 1 },
                unlockedUpgrades: ["spearsAtlatls", "trackingSkills", "travelGroupUnlock"],
                unlockedCategories: ["hunting"],
                wantsContent: true,
                content: { title: "Hunting and Gathering", text: "Unlike other species humans developed not only a way to communicate about the current environment, but also to gossip, and talk about things outside their current domain. This allowed them to plan the attack before hand for better organisation.",
                    image: `${this.imagePath}hunt.jpg`
                }
            },
            travelGroupUnlock: {
                name: "Travel and Navigation", category: "category", unlocked: 0, level: 0, maxLevel: 1,
                initialCost: 12, costPerLevel: 1, upgradeCostCategories: { wood: 2, knowledge: 2 },
                unlockedUpgrades: ["sewnClothing", "hideShelters", "simpleRafts", "oceanBoats", "routeMarkers", "societyGroupUnlock"],
                unlockedCategories: ["travel"],
                wantsContent: true,
                content: { title: "Travel and Navigation", text: "Clothing, shelters, and boats open routes into new climates and across the sea, leaving only the most harshest corners untouched." }
            },
            societyGroupUnlock: {
                name: "Society and Trade", category: "category", unlocked: 0, level: 0, maxLevel: 1,
                initialCost: 18, costPerLevel: 1, upgradeCostCategories: { food: 2, knowledge: 2 },
                unlockedUpgrades: ["sharedCamps", "regionalExchange", "tradeRoutes", "industryGroupUnlock"],
                unlockedCategories: ["society"],
                wantsContent: true,
                content: { 
                    title: "Society and Trade", text: "Larger communities share knowledge, tools, and resources across regions—accelerating human expansion while stretching local ecosystems even thinner.",
                    image: `${this.imagePath}statue.jpg`}
            },
            industryGroupUnlock: {
                name: "Industry", category: "category", unlocked: 0, level: 0, maxLevel: 1,
                initialCost: 28, costPerLevel: 1, upgradeCostCategories: { iron: 2, knowledge: 3 },
                unlockedUpgrades: ["waterMills", "coalSteam", "mechanizedFarming", "massProduction"],
                unlockedCategories: ["industry"],
                wantsContent: true,
                content: {
                    title: "Industry",
                    text: "New sources of power multiply production and increase demand for materials. A growing demand for resources forces humans to dig deeper into existing mines and carve out countless new ones—tearing up the land and destroying vital animal habitats in the process.",
                    image: `${this.imagePath}Coal_mining.jpg`
                }
            },
        });

        this.Upgrades = {};
        // Lisatakse veel upgrade kasutades createRateUpgrade funktsiooni.
        Object.assign(this.Upgrades, {
            seedSelection: createRateUpgrade("Seed Selection", "farming", 8, { food: 0.5, knowledge: 1 }, { food: 3 }),
            irrigationCanals: createRateUpgrade("Irrigation Canals", "farming", 18, { wood: 0.5, stone: 1 }, { food: 4 }),
            terraceFarming: createRateUpgrade("Terrace Farming", "farming", 22, { stone: 1, knowledge: 1 }, { food: 3 }),

            storagePits: createRateUpgrade("Storage Pits", "buildings", 8, { wood: 1, knowledge: 0.5 }, { food: 2 }),
            permanentShelters: createRateUpgrade("Permanent Shelters", "buildings", 12, { wood: 1, stone: 1 }, { food: 1 }),
            granaries: createRateUpgrade("Granaries", "buildings", 16, { wood: 1, stone: 0.5 }, { food: 3 }),
            villageWorkshops: createRateUpgrade("Village Workshops", "buildings", 16, { wood: 1, knowledge: 1 }, { wood: 2, stone: 1 }),
            sanitation: createRateUpgrade("Sanitation", "buildings", 22, { stone: 1, knowledge: 1.5 }, { knowledge: 2 }),

            sledgesRollers: createRateUpgrade("Sledges and Rollers", "wood", 14, { wood: 1, knowledge: 1 }, { wood: 2, stone: 2 }),
            timberFrames: createRateUpgrade("Timber Frames", "wood", 18, { wood: 1.5, iron: 0.5 }, { wood: 2, food: 1 }),

            stoneBlades: createRateUpgrade("Stone Blades", "mining", 8, { stone: 1, knowledge: 0.5 }, { food: 2, stone: 1 }),
            openPitQuarries: createRateUpgrade("Open-Pit Quarries", "mining", 14, { wood: 1, stone: 1 }, { stone: 3, iron: 1 }),
            oreSmelting: createRateUpgrade("Ore Smelting", "mining", 18, { wood: 1, stone: 1, knowledge: 1 }, { iron: 2, knowledge: 1 }),
            improvedFurnaces: createRateUpgrade("Improved Furnaces", "mining", 24, { iron: 1, knowledge: 1.5 }, { iron: 3 }),

            oralTraditions: createRateUpgrade("Oral Traditions", "knowledge", 8, { food: 1 }, { knowledge: 2 }),
            seasonalCalendars: createRateUpgrade("Seasonal Calendars", "knowledge", 12, { food: 1, knowledge: 0.5 }, { food: 2, knowledge: 1 }),
            navigationLore: createRateUpgrade("Navigation Lore", "knowledge", 16, { wood: 1, knowledge: 1 }, { knowledge: 3 }),
            sharedTechniques: createRateUpgrade("Shared Techniques", "knowledge", 20, { food: 1, knowledge: 1.5 }, { knowledge: 3, wood: 1 }),
            naturalistRecords: createRateUpgrade("Naturalist Records", "knowledge", 22, { knowledge: 2 }, { knowledge: 3 }),
            regionalKnowledge: createRateUpgrade("Regional Knowledge", "knowledge", 18, { food: 1, knowledge: 1 }, { knowledge: 3 }),

            fireKnowledge: createRateUpgrade("Fire Knowledge", "nature", 8, { wood: 1, knowledge: 1 }, { food: 2, knowledge: 1 }, "Controlled fire helps people cook, travel, and change landscapes."),

            spearsAtlatls: createRateUpgrade("Spears and Atlatls", "hunting", 8, { wood: 1, knowledge: 0.5 }, { food: 4 }),
            trackingSkills: createRateUpgrade("Tracking Skills", "hunting", 10, { food: 1, knowledge: 0.5 }, { food: 2, knowledge: 1 }),

            sewnClothing: createRateUpgrade("Sewn Clothing", "travel", 10, { food: 1, knowledge: 1 }, { food: 2 }),
            hideShelters: createRateUpgrade("Hide Shelters", "travel", 12, { wood: 1, food: 1 }, { food: 2 }),
            simpleRafts: createRateUpgrade("Simple Rafts", "travel", 14, { wood: 2, knowledge: 1 }, { wood: 2, knowledge: 1 }),
            oceanBoats: createRateUpgrade("Ocean-Going Boats", "travel", 24, { wood: 2, iron: 1, knowledge: 2 }, { wood: 3, knowledge: 2 }),
            routeMarkers: createRateUpgrade("Route Markers", "travel", 18, { wood: 1, knowledge: 2 }, { knowledge: 3 }),

            sharedCamps: createRateUpgrade("Shared Camps", "society", 10, { food: 1, wood: 1 }, { food: 2, knowledge: 1 }),
            regionalExchange: createRateUpgrade("Regional Exchange", "society", 16, { food: 1, knowledge: 1 }, { knowledge: 2, wood: 1 }),
            tradeRoutes: createRateUpgrade("Trade Routes", "society", 22, { wood: 1, iron: 1, knowledge: 1 }, { knowledge: 3, food: 2 }),

            waterMills: createRateUpgrade("Water Mills", "industry", 18, { wood: 1, stone: 1, knowledge: 1 }, { wood: 3, stone: 2 }),
            coalSteam: createRateUpgrade("Coal and Steam", "industry", 28, { iron: 1.5, knowledge: 2 }, { iron: 4, wood: 2 }),
            mechanizedFarming: createRateUpgrade("Mechanized Farming", "industry", 30, { iron: 2, knowledge: 2 }, { food: 5 }),
            massProduction: createRateUpgrade("Mass Production", "industry", 34, { iron: 2, knowledge: 2 }, { wood: 3, iron: 3 })
        });

        Object.assign(this.Upgrades, {
            hoeUpgrade: {
                name: "Improved hoe",
                category: "farming",
                unlocked: 1,
                level: 0,
                maxLevel: 4,
                initialCost: 20,
                costPerLevel: 1.4,
                // bonus lisandub vastavale ratele
                // seda arvutatakse järgneva valemi alusel initialBonus + bonusPerLevel * level * multiplier
                // kus multiplier tähendab vastava ressursi kordajat upgradeCostCategories
                initialBonus: 1,
                productionBonuses: { food: 4 },
                bonusPerLevel: 1.2,
                // näiteks järgnev upgradeCostCategoris näitab, et woodRate-le lisandub 1 + 1.2 * 0 * 1.2, kui hetkel level = 0
                upgradeCostCategories: { wood: 1.2, food: 0.8 },
                wantsContent: true,
                content: {
                    title: "Agricultural revolution",
                    text: "Discovering agricultur allowed humans to grow their numbers massively, thus overpowering the groups that didn't adapt to farming. So became farming the main way of human survival, and the standard today. Agricultural effects are being felt around the earth. Wheat has became the most succesful crop in the entirety of Earth's history in an evolutionary standpoint, and so have became a chickens, cows, sheep and other animals that we find on our dinner tables. Although their genes have been very successful, the same cannot be said about their individual lives. Piglets only see their mothers for the very first couple of weeks of their lives, before they are either separeted into groups or put into tiny cages, where they couldn't even turn around. While a wild pig could live up to 20 years, farm pigs are usually slaughtered at 6 months old. In human terms it would be same as living up to 32 months old, knowing your mother for 21 weeks, and spending the rest of your life in one position, in a cage.",
                    image: "../static/js/story_pildid/pig_living_condition.jpg"
                }
            },
            pickaxeUpgrade: {
                name: "Stone tools",
                category: "mining",
                unlocked: 1,
                level: 0,
                maxLevel: 4,
                initialCost: 20,
                costPerLevel: 1.4,
                initialBonus: 1,
                productionBonuses: { knowledge: 4, iron: 2 },
                bonusPerLevel: 1.2,
                upgradeCostCategories: { wood: 1.2 },
                wantsContent: false
            },
            betterAxes: {
                name: "Better axes",
                category: "wood",
                unlocked: 1,
                level: 0,
                maxLevel: 20,
                initialCost: 20,
                costPerLevel: 4.5,
                initialBonus: 1,
                productionBonuses: { wood: 4 },
                bonusPerLevel: 1.2,
                upgradeCostCategories: { wood: 1.2, knowledge: 4 },
                wantsContent: false
            },
            betterSaws: {
                name: "Better saws",
                category: "wood",
                unlocked: 0,
                level: 0,
                maxLevel: 4,
                initialCost: 20,
                costPerLevel: 1.4,
                initialBonus: 1,
                productionBonuses: { wood: 4, iron: 1 },
                bonusPerLevel: 1.2,
                upgradeCostCategories: { wood: 1.2 , iron: 2, knowledge: 4},
                wantsContent: true,
                content: {
                    title: "Better saws",
                    text: "With a better saw, humans can cut and process timber faster and more efficiently than ever before. Yet faster deforestation puts the homes of countless animals under heavy pressure, shrinking their shelter bit by bit.",
                    image: "../static/js/story_pildid/sawmill.png",
                    imageAlt: ""
                }
            },
            school: {
                name: "School",
                category: "knowledge",
                unlocked: 1,
                level: 0,
                maxLevel: 4,
                initialCost: 20,
                costPerLevel: 1.4,
                initialBonus: 1,
                productionBonuses: { knowledge: 4 },
                bonusPerLevel: 1.2,
                upgradeCostCategories: { wood: 1.2 , stone: 2, knowledge: 2},
                wantsContent: true,
                content: {
                    title: "School",
                    text: "Perhaps one of the most influential human traits is teaching. It has allowed humanity to go from smashing stones together to create sparks, to forging metals such as copper and iron to create stronger and stronger tools, to discovering gunpowder, thus creating cannons and fire weapons. Essentially everything around us today is the after of passing knowledge, and building new stuff on that knowledge.",
                    image: "../static/js/story_pildid/platos_university.webp",
                    imageAlt: ""
                }

            }
        });

        
        // Edenemisreeglid määravad, millised täiustused ja kategooriad iga ost avab.
        const progression = {
            Africa: { upgrades: ["fire", "huntingGroupUnlock"], categories: ["nature", "knowledge"] },
            fire: { upgrades: ["fireKnowledge"] },
            fireKnowledge: { upgrades: ["betterAxes", "pickaxeUpgrade"], categories: ["wood", "mining"] },
            huntingGroupUnlock: { upgrades: ["spearsAtlatls", "trackingSkills"], categories: ["hunting"] },
            trackingSkills: { upgrades: ["travelGroupUnlock"] },
            travelGroupUnlock: { upgrades: ["sewnClothing", "hideShelters", "simpleRafts", "routeMarkers", "coastalMigration", "navigationLore", "societyGroupUnlock"], categories: ["travel"] },
            coastalMigration: { upgrades: ["Europe"] },
            Europe: { upgrades: ["regionalKnowledge", "school", "storagePits", "stoneBlades"], categories: ["buildings"] },
            regionalKnowledge: { upgrades: ["Asia"] },
            Asia: { upgrades: ["beringiaWait"] },
            simpleRafts: { upgrades: ["seaCrossings"] },
            seaCrossings: { upgrades: ["Australia", "islandWaypoints"] },
            beringiaWait: { upgrades: ["Americas"] },
            societyGroupUnlock: { upgrades: ["sharedCamps"], categories: ["society"] },
            tradeRoutes: { upgrades: ["industryGroupUnlock"] },
            industryGroupUnlock: { upgrades: ["waterMills", "coalSteam", "mechanizedFarming", "massProduction"], categories: ["industry"] },
            betterAxes: { upgrades: ["betterSaws", "sledgesRollers", "oralTraditions"] },
            hoeUpgrade: { upgrades: ["seedSelection", "storagePits"] },
            seedSelection: { upgrades: ["irrigationCanals", "permanentShelters"] },
            irrigationCanals: { upgrades: ["terraceFarming", "granaries"] },
            pickaxeUpgrade: { upgrades: ["openPitQuarries"] },
            stoneBlades: { upgrades: ["oreSmelting"] },
            oreSmelting: { upgrades: ["improvedFurnaces"] },
            oralTraditions: { upgrades: ["seasonalCalendars", "sharedTechniques"] },
            navigationLore: { upgrades: ["naturalistRecords", "oceanBoats"] },
            sharedCamps: { upgrades: ["permanentShelters", "regionalExchange", "hoeUpgrade"], categories: ["farming"] },
            regionalExchange: { upgrades: ["tradeRoutes", "villageWorkshops"] },
            villageWorkshops: { upgrades: ["timberFrames", "sanitation"] },
            oceanBoats: { upgrades: ["seaCrossings"] },
            Americas: { upgrades: ["betterSaws"] }
        };
        // seab kõik upgraded avastamata v.a. esimene ehk Aafrika ugprade
        for (const upgrades of [this.Upgrades, this.unlockingUpgrades]) {
            for (const upgrade of Object.values(upgrades)) upgrade.unlocked = 0;
        }
        this.unlockingUpgrades.Africa.unlocked = 1;

        // kood tõlgendab "progression" tabeli ümber päris unlockingUpgrades viideteks
        for (const [upgradeId, unlocks] of Object.entries(progression)) {
            const upgrade = this.Upgrades[upgradeId] || this.unlockingUpgrades[upgradeId];
            if (!upgrade) continue;
            upgrade.unlockedUpgrades = unlocks.upgrades || [];
            upgrade.unlockedCategories = unlocks.categories || [];
        }
    }

    consumeFood() {
        // Arvutab elanikkonna toiduvajaduse ning vähendab puudujäägi korral rahvaarvu.
        const foodPerPersonPerSecond = 0.0005 / 60;
        const requiredFood = this.population * foodPerPersonPerSecond;
        const consumedFood = Math.min(this.food, requiredFood);
        const foodShortfall = requiredFood - consumedFood;

        this.food -= consumedFood;
        this.population = Math.max(0, this.population - foodShortfall / foodPerPersonPerSecond);
    }

    gameTick() {   
        // Uuendab mängu ühe sekundi jooksul kogunenud ressursid ja elanikkonna.
        this.tickCount += 1;
        // Arvutab uue populatsiooni ja kontrollib, kas populatsioon on ületanud limiidi
        this.population = Math.min(this.population * (1 + this.growthRate), this.populationCap);
        // Arvutab teisi stat
        this.wood += this.woodRate;
        this.knowledge += this.knowledgeRate;
        this.food += this.foodRate;
        this.consumeFood();
        this.stone += this.stoneRate;
        this.iron += this.ironRate;

        
        }
}
const game = new incrementalGame;

function updateInfo() {
    game.gameTick();
    // kontrollib kas funktsioon eksisteerib
    if (typeof processUpgradeContentQueue === "function") {
        // vaadata game_unlocking_list_logic.js
        processUpgradeContentQueue();
    }
    renderStats();
    if (typeof refreshUpgradeAffordability === "function") {
        refreshUpgradeAffordability();
    }
}

function renderStats() {
    // võtab kõik elemendid, millel on klass stat-value
    for (const stat of document.getElementsByClassName("stat-value")) {
        // võtab iga selle elemendi id ning juhul kui selle id nimeline mängu stat eksisteerib,
        // paneb ta selle elemendi tekstiks selle ümardatud väärtuse
        stat.textContent = Math.round(game[stat.id]);
    }
}

let gameTicker = null;
// kontrollib start nupu loogikat
async function startStopGame() {
    // kontrollib kas gameTicker on null
    if (gameTicker !== null) return;
    // teeb gameTickerist setInterval funktsiooni, mis iga 1000 millisekundi tagant kutsub funktsiooni updateInfo
    gameTicker = setInterval(updateInfo, 1000);
    // eemaldab start nupu pärast vajutamist
    const startButton = document.getElementById("start_btn");
    if (startButton) startButton.remove();
}



function renderDiscoveredContinents() {
    // võtab elemendi id-ga discoverredContinents ning kontrollib kas see eksisteerib
    const display = document.getElementById("discoveredContinents");
    if (!display) return;
    // annab selle väärtuseks discoveredContinets listi ning liidab need komadega
    display.textContent = game.discoveredContinents.join(", ") || "None";
}
