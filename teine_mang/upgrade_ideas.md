# Upgrade Ideas for Rise of Humanity

This game is an incremental history of humanity spreading across the world. Its current resources are food, wood, stone, iron, and knowledge; population grows over time. The existing upgrade groups cover farming, buildings, wood, mining, knowledge, nature, and continent discoveries. The ideas here focus on technologies, production, settlement, and migration. Wildlife events can add historical context to the story without turning upgrades into environmental protection mechanics.

The ideas below are grouped by how they fit the current game and by the later story stages. Benefits and costs are design suggestions, not balanced values.

## Ideas That Fit Existing Categories

### Farming

- **Seed Selection** — Increase food production. Costs knowledge and food. A basic improvement that makes farming feel more capable than a single hoe upgrade.
- **Irrigation Canals** — Increase food and population capacity. Costs stone and wood.
- **Terrace Farming** — Unlock on steep terrain or in a later Asia stage. Increase food production at a cost of stone and labor/population growth.

### Buildings

- **Storage Pits** — Reduce food spoilage or add a food reserve that protects against a bad harvest. Costs wood and knowledge.
- **Permanent Shelters** — Increase population capacity and reduce the cost of settling new regions. Costs wood and stone.
- **Granaries** — Increase the amount of food kept between seasons. A later prerequisite for larger settlements.
- **Village Workshops** — Improve wood, stone, or tool production. Costs wood and knowledge; unlocks more specialized upgrades.
- **Sanitation** — Reduce population losses from disease in crowded settlements. Costs knowledge and stone; becomes especially useful in the farming and urban eras.

### Wood Production

- **Sledges and Rollers** — Improve the effective return from wood and stone gathering. Costs wood and knowledge.
- **Timber Frames** — Increase housing capacity and make boats or larger buildings available. Costs wood and iron.

### Mining

- **Stone Blades** — Improve hunting and gathering tools. Costs stone and knowledge; could increase food gathering before farming.
- **Open-Pit Quarries** — Increase stone and iron production quickly.
- **Ore Smelting** — Unlock stronger tools and later metalworking. Costs wood, stone, and knowledge; consumes wood while producing iron.
- **Improved Furnaces** — Produce more iron per unit of wood. A useful efficiency upgrade for the industrial transition.

### Education / Knowledge

- **Oral Traditions** — Increase knowledge generation and preserve discoveries when the player reaches a new continent. Costs food.
- **Seasonal Calendars** — Improve food production and reduce the risk of seasonal shortages. Costs knowledge.
- **Navigation Lore** — Unlocks longer sea journeys and the Australia and island routes. Costs knowledge and wood.
- **Shared Techniques** — Reduce the cost of future upgrades after trade routes or contact between regions are introduced.
- **Naturalist Records** — Add regional wildlife discoveries to the story ledger. Costs knowledge.

### Nature and Discovery

- **Fire Knowledge** — Make fire available for warmth, cooking, and landscape use. Costs wood and knowledge.

### Continents and Exploration

- **Coastal Migration** — Unlock the next coastal region and its species. Costs food and knowledge.
- **Sea Crossings** — Unlock the first Australia/Sahul arrival. Costs wood and food; requires navigation knowledge.
- **Beringia Waiting Period** — Let the player pause migration before entering the Americas. Waiting gives up some short-term population growth or production.
- **Island Waypoints** — Unlock Madagascar and Pacific islands, introducing new regions and discoveries.
- **Regional Knowledge** — Discovering each continent can reveal a local resource or technique, not only another button in the same category.

## New Categories to Consider

### Hunting and Gathering

- **Spears and Atlatls** — Increase food from hunting, with higher pressure on large animals.
- **Tracking Skills** — Improve food gathering while revealing which species are becoming scarce.

### Travel and Navigation

- **Sewn Clothing** — Reduce the cost of entering cold regions and unlock the Mammoth Steppe.
- **Hide Shelters** — Improve survival in cold climates; costs hides/food if those become resources.
- **Simple Rafts** — Enable short sea crossings and coastal exploration.
- **Ocean-Going Boats** — Unlock long-distance migration and trade, but make island species more exposed to people and introduced animals.
- **Route Markers** — Reduce the cost or time of returning to already discovered regions.

### Society and Trade

- **Shared Camps** — Increase population capacity and knowledge generation.
- **Regional Exchange** — Move resources between settled regions. It can spread useful crops and tools, as well as invasive species.
- **Trade Routes** — Increase knowledge and resource access, but accelerate ecological change in isolated places.
- **Laws of the Commons** — Reduce resource pressure in settled regions; costs knowledge and may limit short-term production.

### Industry

- **Water Mills** — Increase production without burning more wood. Requires settled communities and engineering knowledge.
- **Coal and Steam** — Greatly increase production and population capacity while adding pollution and accelerating habitat loss.
- **Mechanized Farming** — Increase food output and reduce labor needs, with increased land conversion and soil pressure.
- **Mass Production** — Reduce the cost of buildings and tools, while increasing pollution and resource consumption.

## Story-Stage Upgrade Chains

| Story stage | Possible upgrades | Gameplay purpose |
| --- | --- | --- |
| Out of Africa | Stone tools, fire, tracking skills | Establish basic survival and introduce regional discoveries. |
| First Footprints / Sahul | Coastal migration, simple rafts, controlled burning | Make sea travel possible and open a new region. |
| Megafauna Decline | Spears, tracking skills, regional wildlife records | Add hunting tools and record which animals were present in each region. |
| Into the Americas / Beringia | Sewn clothing, waiting period, regional exchange | Make migration a choice between speed and preparation. |
| Island Hopping | Ocean-going boats, island waypoints | Open new routes and add regional discoveries. |
| First Farms | Seed selection, irrigation, terrace farming | Increase food production and support larger settlements. |
| Trade and Empire | Trade routes, regional exchange | Show how connections spread resources and knowledge. |
| Industrial Surge | Coal and steam, mechanized farming, mass production | Create a sharp increase in production and population. |
| Global Age / The Ledger | Medicine, aviation, prestige choices | Review how migration and technology changed the world over the course of a run. |

## A Few Design Rules to Keep the Upgrades Coherent

1. Give major upgrades a clear benefit and a cost, such as increased production for higher resource costs.
2. Make costs tell the story. Early upgrades can cost food, wood, and stone; later upgrades can add iron, knowledge, fuel, or pollution.
3. Make discoveries visible in the story log. Give each important unlock a short regional event or ledger entry, not only a stat bonus.
4. Tie new upgrade groups to the migration and technology timeline so they arrive in a sensible order.

## Implementation Notes for the Current Game

The existing upgrade data can already represent level-based resource costs, production-rate bonuses, and unlock chains. That makes upgrades such as **Seed Selection**, **Storage Pits**, **Navigation Lore**, and **Ore Smelting** reasonable early additions.

More involved ideas need new game state and logic first. Examples include seasonal effects, regional resources, migration timing, disease, and population capacity. The regional story ledger is a good candidate for a larger feature because it connects new discoveries directly to the timeline in `story.md`.
