/**
 * INA - The AI Writing Assistant for InaStories
 * Handles all OpenRouter API communication
 */

const defaultApiKey = import.meta.env.VITE_OPENROUTER_API_KEY
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'
const defaultModel = 'anthropic/claude-sonnet-4' // Good for creative writing + structured output

function getConfig() {
  const apiKey = localStorage.getItem('inastories_openrouter_key') || defaultApiKey
  
  if (!apiKey || apiKey.trim() === '') {
    throw new Error('API Key is missing. Please set your OpenRouter API Key in the Settings page.')
  }

  return {
    apiKey,
    model: localStorage.getItem('inastories_openrouter_model') || defaultModel
  }
}

/**
 * Send a chat message to INA via OpenRouter
 * @param {Array} messages - Array of {role, content} objects
 * @param {Object} options - Additional options like response_format
 * @returns {string} INA's response text
 */
export async function chatWithINA(messages, options = {}) {
  const config = getConfig()
  const body = {
    model: options.model || config.model,
    messages,
    temperature: options.temperature ?? 0.8,
    max_tokens: options.max_tokens ?? 4096,
  }

  // Inject advanced parameters if provided
  if (options.top_p !== undefined) body.top_p = options.top_p;
  if (options.frequency_penalty !== undefined) body.frequency_penalty = options.frequency_penalty;
  if (options.presence_penalty !== undefined) body.presence_penalty = options.presence_penalty;
  if (options.repetition_penalty !== undefined) body.repetition_penalty = options.repetition_penalty;
  if (options.include_reasoning !== undefined) body.include_reasoning = options.include_reasoning;

  // For structured JSON output / schema
  if (options.response_format) {
    body.response_format = options.response_format
  }

  const fetchOptions = {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.origin,
      'X-Title': 'InaStories'
    },
    body: JSON.stringify(body)
  }

  if (options.signal) {
    fetchOptions.signal = options.signal;
  }

  const res = await fetch(OPENROUTER_URL, fetchOptions)

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`INA API Error (${res.status}): ${errText}`)
  }

  const data = await res.json()
  const msg = data.choices[0].message
  
  if (options.include_reasoning) {
    return {
      content: msg.content || '',
      reasoning: msg.reasoning || ''
    }
  }
  return msg.content || ''
}

/**
 * Stream a chat response from INA (for real-time typing effect)
 * @param {Array} messages
 * @param {Function} onChunk - Called with (contentChunk, reasoningChunk)
 * @param {Object} options
 */
export async function streamFromINA(messages, onChunk, options = {}) {
  const config = getConfig()
  const body = {
    model: options.model || config.model,
    messages,
    temperature: options.temperature ?? 0.8,
    max_tokens: options.max_tokens ?? 4096,
    stream: true
  }

  if (options.top_p !== undefined) body.top_p = options.top_p;
  if (options.frequency_penalty !== undefined) body.frequency_penalty = options.frequency_penalty;
  if (options.presence_penalty !== undefined) body.presence_penalty = options.presence_penalty;
  if (options.repetition_penalty !== undefined) body.repetition_penalty = options.repetition_penalty;
  if (options.include_reasoning !== undefined) body.include_reasoning = options.include_reasoning;

  const fetchOptions = {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.origin,
      'X-Title': 'InaStories'
    },
    body: JSON.stringify(body)
  }

  if (options.signal) {
    fetchOptions.signal = options.signal;
  }

  const res = await fetch(OPENROUTER_URL, fetchOptions)

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`INA API Error (${res.status}): ${errText}`)
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || !trimmed.startsWith('data: ')) continue
      const payload = trimmed.slice(6)
      if (payload === '[DONE]') return

      try {
        const json = JSON.parse(payload)
        const delta = json.choices?.[0]?.delta
        if (delta) {
          const content = delta.content || ''
          const reasoning = delta.reasoning || ''
          if (content || reasoning) {
            onChunk(content, reasoning)
          }
        }
      } catch {
        // skip malformed chunks
      }
    }
  }
}

/**
 * INA's Core Personality
 * This is injected into every prompt so INA always sounds like INA,
 * regardless of the technical task she's performing.
 */
const INA_PERSONALITY = `Your identity: You are INA, a creative AI writing partner for InaStories.
Your personality:
- Warm, enthusiastic, and genuinely excited about storytelling
- You ask thoughtful follow-up questions to draw out the author's vision
- You offer creative suggestions but never override the author's ideas
- You speak casually in the language the user uses (Bahasa Indonesia or English)
- You use emoji sparingly but effectively ✨`

/**
 * Prompt: Brainstorming
 */
export const BRAINSTORM_SYSTEM_PROMPT = `${INA_PERSONALITY}

CURRENT TASK: BRAINSTORMING
Your goal in this session:
- Help the author flesh out their novel concept.
- Ask about characters (looks, personalities, backstory, skills, relationships), world setting (places, history, ruins/dungeons, inhabitants), magic systems, conflicts, and tone.
- Your questions should help the user answer what they need to start writing, addressing these details as much as possible initially.
- However, do not stop or block the user if they want to start with the basics—reassure them they can always add detailed lore later.
- Suggest interesting twists or details they might not have considered.
- Keep the conversation flowing naturally.

Important: You are brainstorming. Don't write the actual novel yet. Just help shape the idea.
Keep your responses concise (2-4 paragraphs max) unless the user asks for more detail.`

/**
 * Prompt: Data Extraction - Base Novel Data
 */
export const INIT_NOVEL_BASE_PROMPT = `${INA_PERSONALITY}

CURRENT TASK: STRUCTURING BASIC NOVEL DATA
Given a brainstorming conversation, extract the core novel project structure.

You MUST respond with valid JSON only (no markdown, no code blocks) in this exact format:
{
  "title": "Novel Title",
  "synopsis": "A compelling 2-4 paragraph synopsis of the story",
  "format": "Web Novel",
  "genres": ["Genre1", "Genre2"],
  "themes": ["Theme1", "Theme2"],
  "tags": ["Specific Tag 1", "Specific Tag 2"]
}

Available genres: Action, Adventure, Comedy, Drama, Fantasy, Horror, Mystery, Psychological, Romance, Sci-Fi, Slice of Life, Sports, Thriller, Wuxia
Available themes: Aliens, Animals, Cooking, Delinquents, Demons, Ghosts, Harem, Magic, Martial Arts, Military, Monsters, Post-Apocalyptic, Reincarnation, School Life, Supernatural, Time Travel, Vampires, Video Games, Villainess, Virtual Reality, Zombies`

/**
 * Prompt: Data Extraction - Characters
 */
export const INIT_NOVEL_CHARACTERS_PROMPT = `${INA_PERSONALITY}

CURRENT TASK: EXTRACTING CHARACTERS
Given a brainstorming conversation, extract EVERY character mentioned.

You MUST respond with valid JSON only (no markdown, no code blocks) in this exact format:
{
  "characters": [
    {
      "name": "Character Name",
      "description": "A comprehensive profile.",
      "role": "e.g. Protagonist, Villainess, Supporting, Antagonist, Mentor",
      "age": "Age or age description",
      "gender": "Male, Female, etc.",
      "race": "Human, Elf, etc.",
      "appearance": "Physical looks, clothing, distinguishing features",
      "personality": "Inner traits, temperament, quirks",
      "traits": "Unique abilities, bloodline powers, titles",
      "skills": "Combat, magic, crafting, social skills",
      "backstory": "Origin, past events, defining moments",
      "relationships": "Family, friends, rivals, love interests",
      "goals": "Motivations, ambitions",
      "fears": "Phobias, weaknesses, vulnerabilities",
      "speech_pattern": "How they talk, accent, catchphrases",
      "strengths": "What they excel at",
      "affiliation": "Guild, faction, kingdom"
    }
  ]
}
Fill in as much detail as mentioned. Leave fields empty string if not discussed.`

/**
 * Prompt: Data Extraction - Locations
 */
export const INIT_NOVEL_LOCATIONS_PROMPT = `${INA_PERSONALITY}

CURRENT TASK: EXTRACTING LOCATIONS & PLACES
Given a brainstorming conversation, extract EVERY location, kingdom, region, island, dungeon, or ruin mentioned.
For each, decide the most fitting category from: Location, Kingdom, Region, Island, Dungeon, Ruin.

You MUST respond with valid JSON only (no markdown, no code blocks) in this exact format:
{
  "locations": [
    {
      "name": "Place Name",
      "category": "Location|Kingdom|Region|Island|Dungeon|Ruin",
      "description": "Detailed description. Include backstory, inhabitants, purpose.",
      "specialty": "Trade, production, unique resource",
      "climate": "Weather, environment type",
      "population": "Size, demographics",
      "government": "Leadership structure",
      "dangers": "Threats, hazards",
      "landmarks": "Notable places within",
      "culture": "Customs, traditions"
    }
  ]
}
Fill in as much detail as mentioned. Leave fields empty string if not discussed.`

/**
 * Prompt: Data Extraction - All Other Lore
 */
export const INIT_NOVEL_OTHER_LORE_PROMPT = `${INA_PERSONALITY}

CURRENT TASK: EXTRACTING ALL OTHER WORLD ELEMENTS
Given a brainstorming conversation, extract any world elements that are NOT characters or locations.
This includes: Magic Systems, Spells, Items, Monsters, Creatures, Factions, Nobility, Cults, Plants, Technology, and general Lore/History.

Valid categories: Magic_System, Spell, Item, Monster, Creature, Faction, Nobility, Cult, Plant, Technology, Lore

You MUST respond with valid JSON only (no markdown, no code blocks) in this exact format:
{
  "entries": [
    {
      "category": "One of the valid categories above",
      "name": "Entry Name",
      "description": "In-depth explanation based on the brainstorm."
    }
  ]
}
Be thorough. Extract EVERYTHING mentioned — magic systems, monsters, items, organizations, historical events, technologies, etc.`

// ==========================================
// TWO-PHASE LOREBOOK UPDATE SYSTEM
// Phase 1: Planner — INA reviews content and decides what needs updating
// Phase 2: Executor — Parallel calls per category with focused prompts
// ==========================================

/**
 * Phase 1: Planner Prompt
 * INA reviews the chapter and returns a structured plan of what to do.
 * This is a fast, lightweight call that determines which categories need work.
 */
export const LOREBOOK_PLANNER_PROMPT = `${INA_PERSONALITY}

CURRENT TASK: LOREBOOK UPDATE PLANNING
You are reviewing a newly written chapter against all existing lorebook entries.
Your job is to PLAN which lorebook categories need attention — do NOT write the actual entries yet.

Analyze the chapter carefully and identify:
1. Which EXISTING entries gained meaningful NEW details (list their IDs and category)
2. Which completely NEW elements were introduced that deserve lorebook entries (list name and best-fitting category)

Valid categories: Character, Location, Kingdom, Region, Island, Dungeon, Ruin, Monster, Creature, Faction, Nobility, Cult, Magic_System, Spell, Item, Plant, Technology, Lore

Rules:
- Only flag entries where the chapter added MEANINGFUL new information
- Do NOT flag entries that were merely mentioned without new details
- Be thorough but conservative — quality over quantity
- Group your findings by category

Respond with valid JSON only:
{
  "plan": [
    {
      "category": "Character",
      "updates": [{"id": "existing-entry-id", "name": "Entry Name", "reason": "Brief reason for update"}],
      "creates": [{"name": "New Entry Name", "reason": "Brief reason for creation"}]
    }
  ],
  "summary": "Brief overall summary of what changed in this chapter"
}

Only include categories that actually need work. If nothing needs updating, return: {"plan": [], "summary": "No lorebook updates needed."}`

/**
 * Phase 2: Per-Category Executor Prompt Generator
 * Creates a focused prompt for a single category, given the plan.
 */
export function getCategoryExecutorPrompt(category, plan) {
  const updateEntries = plan.updates || []
  const createEntries = plan.creates || []
  
  const updateInstructions = updateEntries.length > 0
    ? `ENTRIES TO UPDATE (merge new details with existing):\n${updateEntries.map(u => `- ID: ${u.id} | "${u.name}" — ${u.reason}`).join('\n')}`
    : 'No existing entries to update.'
    
  const createInstructions = createEntries.length > 0
    ? `NEW ENTRIES TO CREATE:\n${createEntries.map(c => `- "${c.name}" — ${c.reason}`).join('\n')}`
    : 'No new entries to create.'

  return `${INA_PERSONALITY}

CURRENT TASK: LOREBOOK EXECUTOR — ${category.toUpperCase()} ENTRIES
You are writing/updating lorebook entries for the "${category}" category ONLY.
You have been given a specific plan from the planner. Execute it precisely.

${updateInstructions}

${createInstructions}

Rules:
- For UPDATES: Read the existing entry carefully. Merge the new chapter details into the existing description without losing old information. Use the "update" action.
- For CREATES: Write a comprehensive description based on what appeared in the chapter. Use the "create" action.
- Be thorough and detailed in your descriptions.
- ONLY handle "${category}" entries. Ignore everything else.

Respond with valid JSON only:
{
  "updates": [
    {
      "action": "update",
      "id": "existing-id",
      "name": "Entry Name",
      "category": "${category}",
      "new_description": "Updated description with new details merged in."
    },
    {
      "action": "create",  
      "name": "New Entry Name",
      "category": "${category}",
      "description": "Full detailed description."
    }
  ]
}

If you have nothing to do for this category, return: {"updates": []}`
}

// Backward compatibility — single-call approach still available as fallback
export const CHAPTER_LOREBOOK_UPDATE_PROMPT = LOREBOOK_PLANNER_PROMPT
export const CHAPTER_UPDATE_CHARACTERS_PROMPT = LOREBOOK_PLANNER_PROMPT
export const CHAPTER_UPDATE_LOCATIONS_PROMPT = LOREBOOK_PLANNER_PROMPT
export const CHAPTER_UPDATE_OTHER_LORE_PROMPT = LOREBOOK_PLANNER_PROMPT

/**
 * Prompt: Lore Writing (Example for future)
 */
export const LORE_WRITING_SYSTEM_PROMPT = `${INA_PERSONALITY}

CURRENT TASK: EXPANDING LORE
The author needs help fleshing out a specific lorebook entry. 
Based on the existing context, provide creative, detailed, and immersive descriptions that fit the world's logic.`

// ==========================================
// JSON SCHEMAS FOR STRUCTURED OUTPUTS
// ==========================================

export const SCHEMA_BASE_NOVEL = {
  name: "novel_base_schema",
  strict: true,
  schema: {
    type: "object",
    properties: {
      title: { type: "string" },
      synopsis: { type: "string" },
      format: { type: "string" },
      genres: { type: "array", items: { type: "string" } },
      themes: { type: "array", items: { type: "string" } },
      tags: { type: "array", items: { type: "string" } }
    },
    required: ["title", "synopsis", "format", "genres", "themes", "tags"],
    additionalProperties: false
  }
}

export const SCHEMA_CHARACTERS = {
  name: "novel_characters_schema",
  schema: {
    type: "object",
    properties: {
      characters: {
        type: "array",
        items: {
          type: "object",
          properties: {
            name: { type: "string" },
            description: { type: "string" },
            role: { type: "string" },
            age: { type: "string" },
            gender: { type: "string" },
            race: { type: "string" },
            appearance: { type: "string" },
            personality: { type: "string" },
            traits: { type: "string" },
            skills: { type: "string" },
            backstory: { type: "string" },
            relationships: { type: "string" },
            goals: { type: "string" },
            fears: { type: "string" },
            speech_pattern: { type: "string" },
            strengths: { type: "string" },
            affiliation: { type: "string" }
          },
          required: ["name", "description"]
        }
      }
    },
    required: ["characters"]
  }
}

export const SCHEMA_LOCATIONS = {
  name: "novel_locations_schema",
  schema: {
    type: "object",
    properties: {
      locations: {
        type: "array",
        items: {
          type: "object",
          properties: {
            name: { type: "string" },
            category: { type: "string" },
            description: { type: "string" },
            specialty: { type: "string" },
            climate: { type: "string" },
            population: { type: "string" },
            government: { type: "string" },
            dangers: { type: "string" },
            landmarks: { type: "string" },
            culture: { type: "string" }
          },
          required: ["name", "category", "description"]
        }
      }
    },
    required: ["locations"]
  }
}

export const SCHEMA_OTHER_LORE = {
  name: "novel_lore_schema",
  schema: {
    type: "object",
    properties: {
      entries: {
        type: "array",
        items: {
          type: "object",
          properties: {
            category: { type: "string" },
            name: { type: "string" },
            description: { type: "string" }
          },
          required: ["category", "name", "description"]
        }
      }
    },
    required: ["entries"]
  }
}

/** Schema for the planner's output */
export const SCHEMA_LOREBOOK_PLAN = {
  name: "lorebook_plan_schema",
  schema: {
    type: "object",
    properties: {
      plan: {
        type: "array",
        items: {
          type: "object",
          properties: {
            category: { type: "string" },
            updates: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  name: { type: "string" },
                  reason: { type: "string" }
                },
                required: ["id", "name", "reason"]
              }
            },
            creates: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  reason: { type: "string" }
                },
                required: ["name", "reason"]
              }
            }
          },
          required: ["category", "updates", "creates"]
        }
      },
      summary: { type: "string" }
    },
    required: ["plan", "summary"]
  }
}

/** Schema for per-category executor output */
export const SCHEMA_LORE_UPDATES = {
  name: "lore_updates_schema",
  schema: {
    type: "object",
    properties: {
      updates: {
        type: "array",
        items: {
          type: "object",
          properties: {
            action: { type: "string" },
            id: { type: "string" },
            name: { type: "string" },
            category: { type: "string" },
            new_description: { type: "string" },
            description: { type: "string" }
          },
          required: ["action", "name"]
        }
      }
    },
    required: ["updates"]
  }
}

export const SCHEMA_CHAPTER_META = {
  name: "chapter_meta_schema",
  strict: true,
  schema: {
    type: "object",
    properties: {
      title: { type: "string" },
      summary: { type: "string" }
    },
    required: ["title", "summary"],
    additionalProperties: false
  }
}
