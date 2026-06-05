/**
 * Master Lorebook Category Configuration
 * 
 * Each category maps to:
 *   - table:   the Supabase table name (null = no specific table, just lorebooks)
 *   - label:   human-readable display name
 *   - fields:  array of { key, label, placeholder, textarea? } for the edit form
 * 
 * Adding a new category is as simple as adding a new entry here.
 * The UI, save logic, fetch logic, and INA prompts all read from this config.
 */

export const CATEGORY_CONFIG = {
  Character: {
    table: 'characters',
    label: 'Character',
    fields: [
      { key: 'role', label: 'Role', placeholder: 'e.g. Protagonist, Antagonist, Supporting, Mentor...' },
      { key: 'age', label: 'Age', placeholder: 'e.g. 17, Unknown, Immortal, Late 20s...' },
      { key: 'gender', label: 'Gender', placeholder: 'e.g. Male, Female, Non-binary...' },
      { key: 'race', label: 'Race / Species', placeholder: 'e.g. Human, Elf, Half-Demon, Beastkin...' },
      { key: 'height', label: 'Height / Build', placeholder: 'e.g. 175cm, Tall & muscular, Petite...' },
      { key: 'appearance', label: 'Appearance', placeholder: 'Physical looks, hair, eyes, scars, clothing style...', textarea: true },
      { key: 'personality', label: 'Personality', placeholder: 'Temperament, quirks, how they act around others...', textarea: true },
      { key: 'traits', label: 'Traits / Powers', placeholder: 'Unique abilities, bloodline traits, titles earned...' },
      { key: 'skills', label: 'Skills', placeholder: 'Swordsmanship, magic, cooking, negotiation...' },
      { key: 'backstory', label: 'Backstory', placeholder: 'Origin, past trauma, defining events...', textarea: true },
      { key: 'relationships', label: 'Relationships', placeholder: 'Family, friends, rivals, love interests...', textarea: true },
      { key: 'goals', label: 'Goals / Motivations', placeholder: 'What drives them, ambitions, desires...' },
      { key: 'fears', label: 'Fears / Weaknesses', placeholder: 'Phobias, vulnerabilities, fatal flaws...' },
      { key: 'speech_pattern', label: 'Speech Pattern', placeholder: 'Formal, slang, stutter, catchphrases, accent...' },
      { key: 'hobbies', label: 'Hobbies / Habits', placeholder: 'Pastimes, routines, nervous tics...' },
      { key: 'strengths', label: 'Strengths', placeholder: 'What they excel at, advantages...' },
      { key: 'birthday', label: 'Birthday', placeholder: 'Date, season, or significant day...' },
      { key: 'favorite_foods', label: 'Favorite Foods', placeholder: 'Preferred cuisine, drinks, comfort food...' },
      { key: 'affiliation', label: 'Affiliation', placeholder: 'Guild, faction, kingdom, school...' },
    ],
  },

  Location: {
    table: 'locations',
    label: 'Location (City, Town)',
    fields: [
      { key: 'specialty', label: 'Specialty / Trade', placeholder: 'e.g. Mythril Mining, Wine, Alchemy, Fishing...' },
      { key: 'climate', label: 'Climate / Environment', placeholder: 'e.g. Tropical, Arid, Snowy, Underground...' },
      { key: 'population', label: 'Population', placeholder: 'e.g. ~5000, Abandoned, Densely populated...' },
      { key: 'government', label: 'Government / Leadership', placeholder: 'e.g. City Council, Noble Lord, Lawless...' },
      { key: 'landmarks', label: 'Landmarks', placeholder: 'Famous buildings, monuments, natural wonders...', textarea: true },
      { key: 'dangers', label: 'Dangers', placeholder: 'Crime, monsters nearby, political unrest...' },
      { key: 'resources', label: 'Resources', placeholder: 'Minerals, magical herbs, fertile land...' },
      { key: 'culture', label: 'Culture / Customs', placeholder: 'Traditions, festivals, social norms, dialect...' },
      { key: 'history', label: 'History', placeholder: 'Founded when, wars fought, famous events...', textarea: true },
      { key: 'notable_npcs', label: 'Notable Residents', placeholder: 'Important people who live here...' },
    ],
  },

  Kingdom: {
    table: 'kingdoms',
    label: 'Kingdom / Empire',
    fields: [
      { key: 'ruler', label: 'Ruler', placeholder: 'Current king, queen, emperor, council...' },
      { key: 'capital', label: 'Capital City', placeholder: 'Main city or seat of power...' },
      { key: 'government_type', label: 'Government Type', placeholder: 'e.g. Absolute Monarchy, Theocracy, Republic...' },
      { key: 'population', label: 'Population / Demographics', placeholder: 'Size, races, social classes...' },
      { key: 'military', label: 'Military Power', placeholder: 'Army size, elite forces, navy, special units...' },
      { key: 'economy', label: 'Economy', placeholder: 'Main industries, wealth level, currency...' },
      { key: 'culture', label: 'Culture / Religion', placeholder: 'National beliefs, customs, festivals, cuisine...' },
      { key: 'allies', label: 'Allied Nations', placeholder: 'Friendly kingdoms, trade partners...' },
      { key: 'enemies', label: 'Enemy Nations', placeholder: 'Rival kingdoms, hostile territories...' },
      { key: 'history', label: 'History', placeholder: 'Founding, wars, golden ages, dark eras...', textarea: true },
    ],
  },

  Region: {
    table: 'regions',
    label: 'Region / Territory',
    fields: [
      { key: 'terrain', label: 'Terrain', placeholder: 'e.g. Mountains, Plains, Dense Forest, Volcanic...' },
      { key: 'climate', label: 'Climate', placeholder: 'e.g. Temperate, Desert, Frozen Tundra...' },
      { key: 'resources', label: 'Resources', placeholder: 'Grain, ores, magical crystals, timber...' },
      { key: 'dangers', label: 'Dangers', placeholder: 'Monsters, bandits, natural disasters, cursed zones...' },
      { key: 'settlements', label: 'Settlements', placeholder: 'Towns, villages, outposts, nomad camps...' },
      { key: 'wildlife', label: 'Wildlife', placeholder: 'Animals, creatures commonly seen...' },
      { key: 'culture', label: 'Culture / People', placeholder: 'Inhabitants, languages, traditions...' },
      { key: 'trade_routes', label: 'Trade Routes', placeholder: 'Major roads, sea lanes, connections...' },
    ],
  },

  Island: {
    table: 'islands',
    label: 'Island',
    fields: [
      { key: 'size', label: 'Size', placeholder: 'e.g. Small atoll, Medium, Continent-sized...' },
      { key: 'climate', label: 'Climate', placeholder: 'e.g. Tropical paradise, Volcanic, Frozen...' },
      { key: 'resources', label: 'Resources', placeholder: 'Unique materials, food, treasures...' },
      { key: 'inhabitants', label: 'Inhabitants', placeholder: 'Tribes, settlers, creatures, nobody...' },
      { key: 'accessibility', label: 'Accessibility', placeholder: 'How to reach it, sea currents, barriers...' },
      { key: 'mysteries', label: 'Mysteries', placeholder: 'Legends, hidden caves, ancient artifacts...' },
      { key: 'flora_fauna', label: 'Flora & Fauna', placeholder: 'Unique plants and animals found here...' },
    ],
  },

  Dungeon: {
    table: 'dungeons',
    label: 'Dungeon',
    fields: [
      { key: 'difficulty', label: 'Difficulty', placeholder: 'e.g. Beginner, Expert, Nightmare, Death Trap...' },
      { key: 'floors', label: 'Floors / Layout', placeholder: 'Number of floors, unique structure, maze-like...' },
      { key: 'boss', label: 'Boss / Guardian', placeholder: 'Final boss, floor guardians, sentient core...' },
      { key: 'rewards', label: 'Rewards / Loot', placeholder: 'Rare items, skill books, treasure...' },
      { key: 'traps', label: 'Traps / Puzzles', placeholder: 'Environmental hazards, riddles, pitfalls...' },
      { key: 'monsters_found', label: 'Monsters Inside', placeholder: 'Undead, golems, slimes, unique creatures...' },
      { key: 'lore', label: 'Dungeon Lore', placeholder: 'Who built it, why it exists, sealed evil...', textarea: true },
    ],
  },

  Ruin: {
    table: 'ruins',
    label: 'Ruin / Ancient Site',
    fields: [
      { key: 'era', label: 'Era / Age', placeholder: 'e.g. Pre-Cataclysm, 1000 years ago, Unknown...' },
      { key: 'civilization', label: 'Civilization', placeholder: 'Who built or lived here, their fate...' },
      { key: 'ruin_condition', label: 'Condition', placeholder: 'e.g. Crumbling, Half-submerged, Preserved by magic...' },
      { key: 'artifacts', label: 'Artifacts Found', placeholder: 'Notable items, inscriptions, technology...' },
      { key: 'guardians', label: 'Guardians', placeholder: 'Constructs, ghosts, traps still active...' },
      { key: 'mysteries', label: 'Mysteries', placeholder: 'Unsolved secrets, sealed doors, prophecies...' },
      { key: 'dangers', label: 'Dangers', placeholder: 'Structural collapse, curses, hostile creatures...' },
    ],
  },

  Monster: {
    table: 'monsters',
    label: 'Monster / Boss',
    fields: [
      { key: 'threat_level', label: 'Threat Level', placeholder: 'e.g. F-Rank, S-Rank, Calamity-class...' },
      { key: 'size', label: 'Size', placeholder: 'e.g. Cat-sized, Human-sized, Colossal...' },
      { key: 'habitat', label: 'Habitat', placeholder: 'e.g. Deep Caves, Swamps, Volcanic Wastes...' },
      { key: 'abilities', label: 'Abilities / Skills', placeholder: 'Breath attack, regeneration, illusions...' },
      { key: 'behavior', label: 'Behavior', placeholder: 'Aggressive on sight, territorial, nocturnal, pack hunter...' },
      { key: 'weaknesses', label: 'Weaknesses', placeholder: 'e.g. Fire, Holy Magic, Bright Light...' },
      { key: 'drops', label: 'Drops / Materials', placeholder: 'Magic stones, fangs, pelts, scales...' },
      { key: 'diet', label: 'Diet', placeholder: 'Carnivore, mana-eater, absorbs fear...' },
      { key: 'taming', label: 'Taming', placeholder: 'Can it be tamed? Method, difficulty...' },
    ],
  },

  Creature: {
    table: 'creatures',
    label: 'Creature / Beast',
    fields: [
      { key: 'species', label: 'Species Type', placeholder: 'e.g. Spirit Beast, Elemental, Insect, Avian...' },
      { key: 'size', label: 'Size', placeholder: 'e.g. Tiny, Horse-sized, Leviathan...' },
      { key: 'habitat', label: 'Habitat', placeholder: 'Where it lives naturally...' },
      { key: 'temperament', label: 'Temperament', placeholder: 'e.g. Docile, Shy, Playful, Aggressive if provoked...' },
      { key: 'abilities', label: 'Abilities', placeholder: 'Special skills, elemental affinity...' },
      { key: 'rarity', label: 'Rarity', placeholder: 'e.g. Common, Rare, Nearly Extinct, Mythical...' },
      { key: 'uses', label: 'Uses', placeholder: 'Mount, pet, material source, familiar...' },
      { key: 'diet', label: 'Diet', placeholder: 'Herbivore, omnivore, mana crystals...' },
    ],
  },

  Faction: {
    table: 'factions',
    label: 'Faction / Organization',
    fields: [
      { key: 'leader', label: 'Leader', placeholder: 'Current or founding leader...' },
      { key: 'ideology', label: 'Ideology / Goals', placeholder: 'Beliefs, objectives, mission statement...' },
      { key: 'headquarters', label: 'Headquarters', placeholder: 'Base location, hidden or public...' },
      { key: 'ranks', label: 'Ranks / Hierarchy', placeholder: 'Internal structure, advancement path...' },
      { key: 'notable_members', label: 'Notable Members', placeholder: 'Key figures, famous alumni...' },
      { key: 'alliances', label: 'Alliances / Enemies', placeholder: 'Allies and rivals...' },
      { key: 'resources', label: 'Resources / Assets', placeholder: 'Wealth, armies, territory, intel networks...' },
      { key: 'reputation', label: 'Public Reputation', placeholder: 'Feared, respected, unknown, notorious...' },
      { key: 'history', label: 'History', placeholder: 'Founding, major events, schisms...', textarea: true },
    ],
  },

  Nobility: {
    table: 'nobility',
    label: 'Nobility / Royalty',
    fields: [
      { key: 'title', label: 'Title', placeholder: 'e.g. Duke, Marquess, Count, Baron, Princess...' },
      { key: 'house_name', label: 'House / Family Name', placeholder: 'Noble house, dynasty name...' },
      { key: 'territory', label: 'Territory / Domain', placeholder: 'Lands they govern or own...' },
      { key: 'lineage', label: 'Lineage / Bloodline', placeholder: 'Notable ancestors, bloodline powers...' },
      { key: 'political_stance', label: 'Political Stance', placeholder: 'Loyalist, reformist, rebel sympathizer...' },
      { key: 'wealth', label: 'Wealth / Assets', placeholder: 'Economic power, estates, businesses...' },
      { key: 'vassals', label: 'Vassals / Subjects', placeholder: 'Lower nobles, territories under them...' },
      { key: 'coat_of_arms', label: 'Coat of Arms / Motto', placeholder: 'Family crest description, house words...' },
    ],
  },

  Cult: {
    table: 'cults',
    label: 'Cult / Secret Society',
    fields: [
      { key: 'deity', label: 'Deity / Entity', placeholder: 'Who or what they worship, patron god...' },
      { key: 'beliefs', label: 'Beliefs / Doctrine', placeholder: 'Core tenets, prophecies, worldview...' },
      { key: 'rituals', label: 'Rituals', placeholder: 'Ceremonies, sacrifices, initiations...' },
      { key: 'hierarchy', label: 'Hierarchy', placeholder: 'High Priest, Acolytes, Inner Circle...' },
      { key: 'recruitment', label: 'Recruitment', placeholder: 'How they gain members, who they target...' },
      { key: 'secrets', label: 'Secrets', placeholder: 'Hidden knowledge, true purpose, forbidden texts...' },
      { key: 'base_of_operations', label: 'Base of Operations', placeholder: 'Hidden temple, underground, pocket dimension...' },
    ],
  },

  Magic_System: {
    table: 'magic_systems',
    label: 'Magic System',
    fields: [
      { key: 'rules', label: 'Rules / Mechanics', placeholder: 'How it works, fundamental laws...' },
      { key: 'tiers', label: 'Tiers / Ranks', placeholder: 'Power levels, classification system...' },
      { key: 'limitations', label: 'Limitations / Costs', placeholder: 'What it cannot do, mana drain, backlash...' },
      { key: 'practitioners', label: 'Practitioners', placeholder: 'Who can use it, inborn vs learned...' },
      { key: 'origins', label: 'Origins', placeholder: 'Where it came from, who discovered it...' },
      { key: 'forbidden_arts', label: 'Forbidden Arts', placeholder: 'Taboo branches, banned spells, dark magic...' },
      { key: 'components', label: 'Components / Catalysts', placeholder: 'Wands, circles, crystals, chants...' },
    ],
  },

  Spell: {
    table: 'spells',
    label: 'Spell / Ability',
    fields: [
      { key: 'element', label: 'Element / School', placeholder: 'e.g. Fire, Necromancy, Healing, Spatial...' },
      { key: 'tier', label: 'Tier / Rank', placeholder: 'e.g. Basic, Advanced, Forbidden, Divine...' },
      { key: 'effect', label: 'Effect', placeholder: 'What happens when cast, area of impact...' },
      { key: 'mana_cost', label: 'Mana / Energy Cost', placeholder: 'Low, drains half MP, requires sacrifice...' },
      { key: 'incantation', label: 'Incantation / Gesture', placeholder: 'Chant words, hand seals, ritual dance...' },
      { key: 'requirements', label: 'Requirements', placeholder: 'Level needed, specific class, reagents...' },
      { key: 'cooldown', label: 'Cooldown / Usage Limit', placeholder: 'Once per day, 30 seconds, no limit...' },
      { key: 'spell_range', label: 'Range / Area', placeholder: 'Touch, 50m, Line of sight, Global...' },
    ],
  },

  Item: {
    table: 'items',
    label: 'Item / Artifact',
    fields: [
      { key: 'item_type', label: 'Type / Classification', placeholder: 'e.g. Weapon, Armor, Consumable, Artifact...' },
      { key: 'rarity', label: 'Rarity', placeholder: 'e.g. Common, Epic, Legendary, One-of-a-kind...' },
      { key: 'effects', label: 'Effects / Abilities', placeholder: 'Stat boost, summon, curse, healing...' },
      { key: 'materials', label: 'Materials', placeholder: 'Mythril, dragon bone, enchanted wood...' },
      { key: 'origin', label: 'Origin / Creator', placeholder: 'Who forged it, where was it found...' },
      { key: 'restrictions', label: 'Restrictions', placeholder: 'Class-locked, cursed, level requirement...' },
      { key: 'value', label: 'Value', placeholder: 'Priceless, 5000 gold, worthless to most...' },
      { key: 'lore', label: 'Item Lore', placeholder: 'Legends, prophecies tied to this item...', textarea: true },
    ],
  },

  Plant: {
    table: 'plants',
    label: 'Plant / Herb',
    fields: [
      { key: 'rarity', label: 'Rarity', placeholder: 'e.g. Common weed, Rare, Nearly Extinct...' },
      { key: 'habitat', label: 'Habitat', placeholder: 'Forest floor, volcanic soil, underwater...' },
      { key: 'properties', label: 'Properties / Effects', placeholder: 'Healing, poison, hallucinogenic, mana-boosting...' },
      { key: 'uses', label: 'Uses', placeholder: 'Alchemy ingredient, cooking, medicine, dye...' },
      { key: 'appearance_detail', label: 'Visual Appearance', placeholder: 'Glowing petals, thorny vine, 3m tall...' },
      { key: 'season', label: 'Season / Growth Cycle', placeholder: 'Blooms in winter, 100-year cycle...' },
      { key: 'dangers', label: 'Dangers', placeholder: 'Toxic spores, carnivorous, attracts monsters...' },
    ],
  },

  Technology: {
    table: 'technology',
    label: 'Technology / Invention',
    fields: [
      { key: 'tech_era', label: 'Era / Period', placeholder: 'e.g. Ancient, Steampunk, Magitech, Futuristic...' },
      { key: 'purpose', label: 'Purpose / Function', placeholder: 'What it does, problem it solves...' },
      { key: 'inventor', label: 'Inventor / Creator', placeholder: 'Who made it, organization behind it...' },
      { key: 'materials', label: 'Materials / Components', placeholder: 'What it is built from...' },
      { key: 'availability', label: 'Availability', placeholder: 'Mass-produced, prototype, lost technology...' },
      { key: 'power_source', label: 'Power Source', placeholder: 'Mana crystals, steam, solar, blood...' },
    ],
  },

  Lore: {
    table: null,
    label: 'Lore / History',
    fields: [],
  },
}

/** All category keys in display order */
export const CATEGORY_KEYS = Object.keys(CATEGORY_CONFIG)

/** All category keys that have a specific sub-table */
export const CATEGORY_TABLES = Object.entries(CATEGORY_CONFIG)
  .filter(([, v]) => v.table)
  .map(([k, v]) => ({ key: k, table: v.table }))

/** Build the Supabase select string for fetching lorebooks with all sub-tables joined */
export const LOREBOOK_SELECT_STRING = `*, ${CATEGORY_TABLES.map(c => `${c.table}(*)`).join(', ')}`

/** Get all unique field keys across all categories (for initializing empty lorebook entry) */
export function getEmptyLoreFields() {
  const defaults = {}
  for (const cat of Object.values(CATEGORY_CONFIG)) {
    for (const field of cat.fields) {
      defaults[field.key] = ''
    }
  }
  return defaults
}
