<template>
  <div class="novel-detail" v-if="novel">
    <!-- Banner -->
    <div class="novel-banner"></div>

    <!-- Header Section -->
    <div class="novel-header" v-if="novel">
      <div class="novel-cover">
        <span class="cover-text">COVER<br>IMAGE</span>
      </div>
      
      <div class="novel-info">
        <div style="display:flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem;">
          <div>
            <h1 class="title" style="margin:0 0 0.5rem 0; font-size: 3.5rem;">{{ novel.title }}</h1>
            <div class="meta-row">
              <span><strong>Format:</strong> {{ novel.format || 'Web Novel' }}</span>
              <span><strong>Status:</strong> Ongoing</span>
              <span><strong>Authors:</strong> You & INA</span>
            </div>
          </div>
          <button @click="router.push('/')" class="btn btn-secondary" style="padding: 0.5rem 1rem;">Back</button>
        </div>

        <div class="tags-group">
          <span class="tags-label">Genres</span>
          <div class="tags-container expanded">
            <span v-for="g in novel.genres" :key="g" class="badge genre" style="margin:0;">{{ g }}</span>
          </div>
        </div>
        
        <div class="tags-group" v-if="novel.themes && novel.themes.length > 0">
          <span class="tags-label">Themes</span>
          <div class="tags-container expanded">
            <span v-for="t in novel.themes" :key="t" class="badge theme" style="margin:0;">{{ t }}</span>
          </div>
        </div>
        
        <div class="tags-group" style="margin-top: 1rem;">
          <div style="display:flex; flex-direction: column; width: 100%;">
            <div style="display:flex; justify-content: space-between; align-items: flex-end; margin-bottom: 0.5rem;">
              <span class="tags-label" style="margin:0;">Tags</span>
              <button v-if="novel.tags && novel.tags.length > 0" @click="showAllTags = !showAllTags" class="btn-link">
                {{ showAllTags ? 'Hide Tags' : 'Show All Tags' }}
              </button>
            </div>
            <div class="tags-container" :class="{ 'expanded': showAllTags }">
              <span v-for="tag in novel.tags" :key="tag" class="badge tag" style="margin:0;">{{ tag }}</span>
              <span v-if="!novel.tags || novel.tags.length === 0" style="color:var(--text-muted); font-size: 0.85rem; font-style: italic;">No tags</span>
            </div>
          </div>
        </div>

        <div class="synopsis-section">
          <h3 class="synopsis-title">Synopsis</h3>
          <div class="synopsis-content" :class="{ 'expanded': showFullSynopsis }" v-html="formatSynopsis(novel.synopsis)"></div>
          <div class="synopsis-fade" v-if="!showFullSynopsis && isSynopsisLong"></div>
          <button v-if="isSynopsisLong" @click="showFullSynopsis = !showFullSynopsis" class="btn-link synopsis-toggle">
            {{ showFullSynopsis ? 'Read Less' : 'Read More' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Tabs -->
    <div class="tab-nav">
      <button @click="activeTab = 'chapters'" class="tab-btn" :class="{ active: activeTab === 'chapters' }">Chapters</button>
      <button @click="activeTab = 'lorebook'" class="tab-btn" :class="{ active: activeTab === 'lorebook' }">Lorebook</button>
    </div>

    <!-- ═══════════ CHAPTERS TAB ═══════════ -->
    <div v-if="activeTab === 'chapters'">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1rem;">
        <h2>Chapters</h2>
        <div style="display:flex; gap: 0.5rem;">
          <button class="btn btn-secondary" @click="openAddChapter">+ Manual</button>
          <button class="btn btn-primary" @click="openChapterWriter">✦ Ask INA to Write</button>
        </div>
      </div>
      
      <div v-if="loadingChapters" style="color:var(--text-muted);">Loading...</div>
      <div v-else-if="chapters.length === 0" class="card" style="text-align:center; padding: 3rem;">
        <p style="color:var(--text-muted);">No chapters yet. Let INA write the first one!</p>
      </div>
      
      <div v-else>
        <div v-for="chapter in chapters" :key="chapter.id" class="card chapter-card" @click="openChapterEditor(chapter)">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <h4>Chapter {{ chapter.chapter_number }}: {{ chapter.title || 'Untitled' }}</h4>
            <span style="font-size: 0.75rem; color: var(--text-muted);">click to read/edit</span>
          </div>
          <p style="color:var(--text-muted); font-size: 0.9rem; margin-top: 0.5rem;">{{ chapter.summary || 'No summary.' }}</p>
        </div>
      </div>
    </div>

    <!-- ═══════════ LOREBOOK TAB ═══════════ -->
    <div v-if="activeTab === 'lorebook'">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1rem;">
        <h2>Lorebook Entries</h2>
        <div style="display:flex; gap: 0.5rem;">
          <button class="btn btn-secondary" @click="openAddLorebook">+ Manual</button>
          <button class="btn btn-primary" @click="openINALorebook">✦ Ask INA</button>
        </div>
      </div>

      <!-- Category Filters -->
      <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem; flex-wrap: wrap; overflow-x: auto;">
        <span class="filter-badge" :class="{ active: loreFilter === 'All' }" @click="loreFilter = 'All'">All</span>
        <span v-for="(cfg, catKey) in CATEGORY_CONFIG" :key="catKey" class="filter-badge" :class="{ active: loreFilter === catKey }" @click="loreFilter = catKey">{{ cfg.label }}</span>
      </div>

      <div v-if="loadingLorebook" style="color:var(--text-muted);">Loading...</div>
      <div v-else-if="filteredLorebook.length === 0" class="card" style="text-align:center; padding: 3rem;">
        <p style="color:var(--text-muted);">No entries yet. Start building your world!</p>
      </div>

      <div class="grid grid-cols-2" v-else>
        <div v-for="entry in filteredLorebook" :key="entry.id" class="card lore-card" @click="openLoreEditor(entry)">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <h4 style="color: var(--primary);">{{ entry.name }}</h4>
            <span class="badge" style="background: rgba(255,255,255,0.05); color: var(--text-muted); font-size: 0.7rem;">{{ CATEGORY_CONFIG[entry.category]?.label || entry.category }}</span>
          </div>
          <p style="margin-top: 0.5rem; font-size: 0.9rem; color: var(--text-muted); white-space: pre-wrap; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden;">{{ entry.description }}</p>
          <span style="font-size: 0.7rem; color: var(--text-muted); margin-top: 0.5rem; display: block; opacity: 0.6;">click to edit</span>
        </div>
      </div>
    </div>

    <!-- ═══════════ MODAL: Lorebook Editor ═══════════ -->
    <div v-if="modal === 'lore-editor'" class="modal-overlay" @click.self="closeModal">
      <div class="modal-panel">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1.5rem;">
          <h3>{{ editingLore.id ? 'Edit Entry' : 'New Entry' }}</h3>
          <button @click="closeModal" class="modal-close">&times;</button>
        </div>
        
        <form @submit.prevent="saveLorebook">
          <div class="form-group">
            <label>Category</label>
            <select v-model="editingLore.category" class="form-control" style="appearance: auto;" required>
              <option v-for="(cfg, catKey) in CATEGORY_CONFIG" :key="catKey" :value="catKey">{{ cfg.label }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Name</label>
            <input type="text" v-model="editingLore.name" class="form-control" required placeholder="Name" />
          </div>

          <!-- Dynamic Category-Specific Fields -->
          <div v-if="categoryFields.length > 0" style="display:flex; flex-direction:column; gap:0.75rem; margin-bottom: 1rem; max-height: 400px; overflow-y: auto; padding-right: 0.5rem;">
            <div v-for="field in categoryFields" :key="field.key" class="form-group" style="margin-bottom:0;">
              <label>{{ field.label }}</label>
              <textarea v-if="field.textarea" v-model="editingLore[field.key]" class="form-control" rows="2" :placeholder="field.placeholder"></textarea>
              <input v-else type="text" v-model="editingLore[field.key]" class="form-control" :placeholder="field.placeholder" />
            </div>
          </div>

          <div class="form-group">
            <label>General Description / History</label>
            <textarea v-model="editingLore.description" class="form-control" rows="8" required placeholder="Detailed description..."></textarea>
          </div>
          <div class="form-group" style="margin-bottom: 0; padding: 1rem; border-radius: 8px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 0.5rem;">
              <label style="margin: 0;">AI Model</label>
              <input type="text" v-model="selectedModel" @change="saveModel" class="form-control" style="width: 250px; font-size: 0.85rem; padding: 0.35rem 0.5rem;" placeholder="e.g. anthropic/claude-3.5-sonnet" />
            </div>
            <button type="button" class="btn btn-secondary" style="width:100%;" @click="inaExpandLore" :disabled="inaWorking">
              ✦ {{ inaWorking ? 'INA is writing...' : 'Ask INA to Expand' }}
            </button>
          </div>
          <div style="display:flex; gap: 0.75rem; justify-content: flex-end; margin-top: 1rem; border-top: 1px solid var(--border); padding-top: 1rem;">
            <button v-if="editingLore.id" type="button" class="btn" style="background: rgba(200,60,60,0.15); color: #e88; border: 1px solid rgba(200,60,60,0.3);" @click="deleteLorebook">Delete</button>
            <button type="submit" class="btn btn-primary" :disabled="savingLore">{{ savingLore ? 'Saving...' : 'Save' }}</button>
          </div>
        </form>
      </div>
    </div>

    <!-- ═══════════ MODAL: INA Lorebook Generator ═══════════ -->
    <div v-if="modal === 'ina-lore'" class="modal-overlay" @click.self="closeModal">
      <div class="modal-panel">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1rem;">
          <h3>✦ Ask INA to Create Entries</h3>
          <button @click="closeModal" class="modal-close">&times;</button>
        </div>
        <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1rem;">
          Describe what you want INA to add. For example: "Add 3 new side characters that attend the same school" or "Create the magic ranking system from F to SSS"
        </p>
        <div class="form-group">
          <textarea v-model="inaLorePrompt" class="form-control" rows="4" placeholder="Tell INA what to create..."></textarea>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <input type="text" v-model="selectedModel" @change="saveModel" class="form-control" style="width: 250px; font-size: 0.85rem; padding: 0.35rem 0.5rem;" placeholder="e.g. anthropic/claude-3.5-sonnet" />
          <button class="btn btn-primary" @click="inaGenerateLore" :disabled="inaWorking || !inaLorePrompt.trim()">
            {{ inaWorking ? 'INA is creating...' : '✦ Generate' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ═══════════ MODAL: Chapter Editor ═══════════ -->
    <div v-if="modal === 'chapter-editor'" class="modal-overlay" @click.self="closeModal">
      <div class="modal-panel modal-wide">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1rem;">
          <h3>Chapter {{ editingChapter.chapter_number }}: {{ editingChapter.title || 'Untitled' }}</h3>
          <button @click="closeModal" class="modal-close">&times;</button>
        </div>
        <div class="form-group">
          <label>Title</label>
          <input type="text" v-model="editingChapter.title" class="form-control" placeholder="Chapter title..." />
        </div>
        <div class="form-group">
          <label>Content</label>
          <textarea v-model="editingChapter.content" class="form-control chapter-textarea" rows="20" placeholder="Chapter content..."></textarea>
        </div>
        <div class="form-group">
          <label>Summary <span style="font-weight:normal; color: var(--text-muted); font-size:0.8rem;">(used as context for future chapters)</span></label>
          <textarea v-model="editingChapter.summary" class="form-control" rows="3" placeholder="Brief summary of what happens..."></textarea>
        </div>
        <div style="display:flex; gap: 0.75rem; justify-content: flex-end; border-top: 1px solid var(--border); padding-top: 1rem;">
          <button class="btn btn-secondary" @click="closeModal">Cancel</button>
          <button class="btn btn-primary" @click="saveChapter" :disabled="savingChapter">{{ savingChapter ? 'Saving...' : 'Save Chapter' }}</button>
        </div>
      </div>
    </div>

    <!-- ═══════════ MODAL: INA Chapter Writer ═══════════ -->
    <div v-if="modal === 'chapter-writer'" class="modal-overlay" @click.self="closeModal">
      <div class="modal-panel modal-wide">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1rem;">
          <h3>✦ INA — Write Chapter {{ nextChapterNumber }}</h3>
          <button @click="closeModal" class="modal-close">&times;</button>
        </div>

        <div v-if="!generatedChapter">
          <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1rem;">
            INA will use your Lorebook ({{ lorebook.length }} entries) and previous chapter summaries as context.
          </p>
          <div class="form-group">
            <label>Instructions for INA</label>
            <textarea v-model="chapterInstructions" class="form-control" rows="4" placeholder="Tell INA what should happen in this chapter. E.g.: 'The protagonist discovers the hidden cave and meets the dragon for the first time.'"></textarea>
          </div>
          <div style="text-align: right; display:flex; justify-content: flex-end; gap: 0.5rem;">
            <button v-if="inaWorking && streamingPreview" class="btn" style="background: rgba(200,60,60,0.15); color: #e88;" @click="stopWritingChapter">
              Stop Writing
            </button>
            <button v-else class="btn btn-primary" @click="inaWriteChapter" :disabled="inaWorking">
              {{ inaWorking ? 'INA is writing...' : '✦ Write Chapter' }}
            </button>
          </div>
          
          <!-- Streaming preview -->
          <div v-if="inaWorking && (streamingPreview || streamingReasoning)" class="streaming-preview">
            <h4 style="margin-bottom: 0.5rem; color: var(--primary);">INA is writing...</h4>
            
            <div v-if="streamingReasoning" class="reasoning-container">
               <button @click="showChapterReasoning = !showChapterReasoning" class="btn-reasoning">
                 {{ showChapterReasoning ? 'Hide Thought Process' : 'Show Thought Process' }}
               </button>
               <div v-if="showChapterReasoning" class="reasoning-text" v-html="formatText(streamingReasoning)"></div>
            </div>

            <div v-if="streamingPreview" style="white-space: pre-wrap; line-height: 1.7; font-size: 0.95rem;">{{ streamingPreview }}</div>
          </div>
        </div>

        <div v-else>
          <div class="form-group">
            <label>Title</label>
            <input type="text" v-model="generatedChapter.title" class="form-control" />
          </div>
          <div class="form-group">
            <label>Content <span style="font-weight:normal; color: var(--text-muted); font-size:0.8rem;">(you can edit before saving)</span></label>
            <textarea v-model="generatedChapter.content" class="form-control chapter-textarea" rows="20"></textarea>
          </div>
          <div class="form-group">
            <label>Summary</label>
            <textarea v-model="generatedChapter.summary" class="form-control" rows="3"></textarea>
          </div>
          <div style="display:flex; gap: 0.75rem; justify-content: flex-end; align-items: center; border-top: 1px solid var(--border); padding-top: 1rem;">
            <span v-if="savingChapterMessage" style="color: var(--primary); font-size: 0.9rem; margin-right: auto;">{{ savingChapterMessage }}</span>
            <button class="btn btn-secondary" @click="generatedChapter = null" :disabled="savingChapter">✦ Rewrite</button>
            <button class="btn btn-primary" @click="saveGeneratedChapter" :disabled="savingChapter">{{ savingChapter ? 'Saving...' : 'Save Chapter' }}</button>
          </div>
        </div>
      </div>
    </div>

  </div>
  <div v-else style="padding: 4rem; text-align:center; color: var(--text-muted);">Loading...</div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../supabase'
import { 
  chatWithINA, streamFromINA, BRAINSTORM_SYSTEM_PROMPT, 
  INIT_NOVEL_BASE_PROMPT, SCHEMA_BASE_NOVEL, 
  LOREBOOK_PLANNER_PROMPT, SCHEMA_LOREBOOK_PLAN,
  getCategoryExecutorPrompt, SCHEMA_LORE_UPDATES, 
  SCHEMA_CHARACTERS, SCHEMA_LOCATIONS, SCHEMA_OTHER_LORE, SCHEMA_CHAPTER_META
} from '../ina'
import { CATEGORY_CONFIG, CATEGORY_KEYS, CATEGORY_TABLES, LOREBOOK_SELECT_STRING, getEmptyLoreFields } from '../lorebook-config'

const props = defineProps(['slug'])
const router = useRouter()

const novel = ref(null)
const activeTab = ref('chapters')
const modal = ref(null) // null | 'lore-editor' | 'ina-lore' | 'chapter-editor' | 'chapter-writer'

const showAllTags = ref(false)
const showFullSynopsis = ref(false)

const formatSynopsis = (text) => {
  if (!text) return 'No synopsis available.'
  return text.replace(/\n/g, '<br>')
}

const isSynopsisLong = computed(() => {
  if (!novel.value || !novel.value.synopsis) return false
  return novel.value.synopsis.length > 400 || novel.value.synopsis.split('\n').length > 5
})

// Chapters
const chapters = ref([])
const loadingChapters = ref(false)
const editingChapter = ref({})
const savingChapter = ref(false)
const savingChapterMessage = ref('')

// Lorebook
const lorebook = ref([])
const loadingLorebook = ref(false)
const loreFilter = ref('All')
const editingLore = ref({ category: 'Character', name: '', description: '' })
const savingLore = ref(false)

// INA
const defaultModel = localStorage.getItem('inastories_openrouter_model') || 'anthropic/claude-3.5-sonnet'
const selectedModel = ref(defaultModel)
const inaWorking = ref(false)
const inaLorePrompt = ref('')
const chapterInstructions = ref('')
const generatedChapter = ref(null)
const streamingPreview = ref('')
const streamingReasoning = ref('')
const showChapterReasoning = ref(false)
const abortControllerChapter = ref(null)

const saveModel = () => {
  localStorage.setItem('inastories_openrouter_model', selectedModel.value)
}

const formatText = (text) => text.replace(/\n/g, '<br>')

const stopWritingChapter = () => {
  if (abortControllerChapter.value) {
    abortControllerChapter.value.abort()
    abortControllerChapter.value = null
  }
}

const filteredLorebook = computed(() => {
  if (loreFilter.value === 'All') return lorebook.value
  return lorebook.value.filter(l => l.category === loreFilter.value)
})

const categoryFields = computed(() => {
  return CATEGORY_CONFIG[editingLore.value.category]?.fields || []
})

const nextChapterNumber = computed(() => {
  if (chapters.value.length === 0) return 1
  return Math.max(...chapters.value.map(c => c.chapter_number)) + 1
})

// ── Data Fetching ──
const fetchNovelData = async () => {
  const { data, error } = await supabase
    .from('novels').select('*').eq('slug', props.slug).single()
  if (error) { router.push('/'); return }
  novel.value = data
  await Promise.all([fetchChapters(), fetchLorebooks()])
}

const fetchChapters = async () => {
  loadingChapters.value = true
  const { data } = await supabase
    .from('chapters').select('*').eq('novel_id', novel.value.id)
    .order('chapter_number', { ascending: true })
  chapters.value = data || []
  loadingChapters.value = false
}

const fetchLorebooks = async () => {
  loadingLorebook.value = true
  const { data } = await supabase
    .from('lorebooks')
    .select(LOREBOOK_SELECT_STRING)
    .eq('novel_id', novel.value.id)
    .order('created_at', { ascending: false })
  
  if (data) {
    lorebook.value = data.map(item => {
      let specificData = {}
      const config = CATEGORY_CONFIG[item.category]
      if (config?.table) {
        const tableData = item[config.table]
        if (tableData && tableData.length) specificData = tableData[0]
      }
      // Clean up all joined table keys
      for (const ct of CATEGORY_TABLES) {
        delete item[ct.table]
      }
      return { ...item, ...specificData }
    })
  } else {
    lorebook.value = []
  }
  loadingLorebook.value = false
}

// ── Modal Helpers ──
const closeModal = () => { modal.value = null }

const openLoreEditor = (entry) => {
  editingLore.value = { ...entry }
  modal.value = 'lore-editor'
}

const openAddLorebook = () => {
  editingLore.value = { 
    category: 'Character', name: '', description: '',
    ...getEmptyLoreFields()
  }
  modal.value = 'lore-editor'
}

const openINALorebook = () => {
  inaLorePrompt.value = ''
  modal.value = 'ina-lore'
}

const openChapterEditor = (chapter) => {
  editingChapter.value = { ...chapter }
  modal.value = 'chapter-editor'
}

const openAddChapter = () => {
  editingChapter.value = {
    chapter_number: nextChapterNumber.value,
    title: '',
    content: '',
    summary: ''
  }
  modal.value = 'chapter-editor'
}

const openChapterWriter = () => {
  router.push(`/novel/${novel.value.slug}/write?mode=ina`)
}

// ── Lorebook CRUD ──
const saveLorebook = async () => {
  savingLore.value = true
  
  const basePayload = {
    category: editingLore.value.category,
    name: editingLore.value.name,
    description: editingLore.value.description
  }

  let loreId = editingLore.value.id
  if (loreId) {
    const { error } = await supabase.from('lorebooks').update(basePayload).eq('id', loreId)
    if (error) { savingLore.value = false; return; }
  } else {
    const { data, error } = await supabase.from('lorebooks').insert([{ novel_id: novel.value.id, ...basePayload }]).select()
    if (error || !data) { savingLore.value = false; return; }
    loreId = data[0].id
    editingLore.value.id = loreId
  }

  // Upsert into the category-specific table
  const config = CATEGORY_CONFIG[editingLore.value.category]
  if (config?.table) {
    const specificPayload = { id: loreId, novel_id: novel.value.id }
    for (const field of config.fields) {
      specificPayload[field.key] = editingLore.value[field.key] || null
    }
    await supabase.from(config.table).upsert(specificPayload)
  }

  const idx = lorebook.value.findIndex(l => l.id === loreId)
  if (idx !== -1) {
    lorebook.value[idx] = { ...editingLore.value, id: loreId }
  } else {
    lorebook.value.unshift({ ...editingLore.value, id: loreId })
  }
  
  savingLore.value = false
  closeModal()
}

const deleteLorebook = async () => {
  if (!confirm('Delete this lorebook entry?')) return
  await supabase.from('lorebooks').delete().eq('id', editingLore.value.id)
  lorebook.value = lorebook.value.filter(l => l.id !== editingLore.value.id)
  closeModal()
}

// ── INA: Expand Lorebook Entry ──
const inaExpandLore = async () => {
  inaWorking.value = true
  try {
    const lorebookContext = lorebook.value.map(l => `[${l.category}] ${l.name}: ${l.description}`).join('\n')
    
    // Dynamically build field instructions from config
    const config = CATEGORY_CONFIG[editingLore.value.category]
    let additionalInstruction = ''
    let schema = SCHEMA_OTHER_LORE // Default schema
    
    if (config?.fields.length > 0) {
      const fieldNames = config.fields.map(f => `"${f.key}"`).join(', ')
      additionalInstruction = `Provide a JSON response with the following keys filled out: ${fieldNames}, "expanded_description".`
      
      // Use specialized schemas for major categories if needed
      if (editingLore.value.category === 'Character') schema = SCHEMA_CHARACTERS
      else if (['Location', 'Kingdom', 'Region', 'Island', 'Dungeon', 'Ruin'].includes(editingLore.value.category)) schema = SCHEMA_LOCATIONS
      // For other categories with fields, SCHEMA_OTHER_LORE is fine as it allows additionalProperties
    } else {
      additionalInstruction = 'Return a JSON response with a single key "expanded_description".'
    }

    const result = await chatWithINA([
      { role: 'system', content: `You are INA, a creative writing AI. Expand and enrich the following lorebook entry for the novel "${novel.value.title}". 
        
Here is the existing lorebook for context:
${lorebookContext}

Keep the existing core information but add more detail, depth, and creative suggestions. Write in a clear, encyclopedic style. 
${additionalInstruction}
No extra commentary, only valid JSON structure.` },
      { role: 'user', content: `Entry name: ${editingLore.value.name}\nCategory: ${editingLore.value.category}\nAttributes: ${JSON.stringify(editingLore.value)}\nCurrent description: ${editingLore.value.description || '(empty)'}` }
    ], { 
      model: selectedModel.value, 
      response_format: { 
        type: 'json_schema', 
        json_schema: schema 
      } 
    })
    
    const parsed = JSON.parse(result)
    // Unpack if result is wrapped in an array (from specialized schemas)
    const data = parsed.characters?.[0] || parsed.locations?.[0] || parsed.entries?.[0] || parsed.updates?.[0] || parsed
    
    if (data.expanded_description || data.description) {
      editingLore.value.description = data.expanded_description || data.description
    }

    // Apply any returned fields that match the category config
    if (config?.fields) {
      for (const field of config.fields) {
        if (data[field.key]) editingLore.value[field.key] = data[field.key]
      }
    }
    
  } catch (err) {
    alert('INA error: ' + err.message)
  }
  inaWorking.value = false
}

// ── INA: Generate Lorebook Entries ──
const inaGenerateLore = async () => {
  inaWorking.value = true
  try {
    const lorebookContext = lorebook.value.map(l => `[${l.category}] ${l.name}: ${l.description}`).join('\n')
    const validCategories = CATEGORY_KEYS.join('|')
    const result = await chatWithINA([
      { role: 'system', content: `You are INA, creating lorebook entries for the novel "${novel.value.title}".
Synopsis: ${novel.value.synopsis}
Genres: ${(novel.value.genres || []).join(', ')}

Existing lorebook:
${lorebookContext || '(empty)'}

The user will describe what entries to create. Create them and return a structured JSON object.
Valid categories: ${validCategories}

Be thorough and creative. Each entry needs category, name, and description.` },
      { role: 'user', content: inaLorePrompt.value }
    ], {
      model: selectedModel.value,
      temperature: 0.5,
      response_format: { type: 'json_schema', json_schema: SCHEMA_OTHER_LORE }
    })

    const parsed = JSON.parse(result)
    const entries = parsed.entries || parsed.updates || parsed.items || []

    if (entries.length > 0) {
      for (const e of entries) {
        const { data: inserted } = await supabase.from('lorebooks').insert([{ 
          novel_id: novel.value.id, 
          category: e.category, 
          name: e.name, 
          description: e.description || e.new_description || ''
        }]).select()
        
        if (inserted && inserted[0]) {
           lorebook.value = [inserted[0], ...lorebook.value]
           // Try sub-table too
           const config = CATEGORY_CONFIG[e.category]
           if (config?.table) {
             const subRecord = { id: inserted[0].id, novel_id: novel.value.id }
             config.fields.forEach(f => { if (e[f.key]) subRecord[f.key] = e[f.key] })
             await supabase.from(config.table).insert(subRecord)
           }
        }
      }
    }

    closeModal()
  } catch (err) {
    alert('INA error: ' + err.message)
  }
  inaWorking.value = false
}

onMounted(() => { fetchNovelData() })
</script>

<style scoped>
.novel-banner {
  width: 100%;
  height: 200px;
  background: linear-gradient(to bottom, rgba(200, 165, 90, 0.1), var(--bg-color));
  border-radius: 12px;
  margin-bottom: -60px;
  position: relative;
  z-index: 0;
  border: 1px solid var(--border);
  border-bottom: none;
}

.novel-header {
  display: flex;
  gap: 2.5rem;
  margin-bottom: 3rem;
  position: relative;
  z-index: 1;
  padding: 0 1.5rem;
}

.novel-cover {
  width: 250px;
  height: 375px;
  background: #1c1c1f;
  border: 1px solid var(--border);
  border-radius: 8px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  position: relative;
  overflow: hidden;
}

.novel-cover::after {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 50%);
}

.cover-text {
  color: var(--text-muted);
  font-weight: 700;
  font-family: 'Outfit', sans-serif;
  letter-spacing: 0.1em;
  opacity: 0.3;
  text-align: center;
  line-height: 1.5;
}

.novel-info {
  flex: 1;
  padding-top: 100px; 
}

.meta-row {
  display: flex;
  gap: 1.5rem;
  color: var(--text-muted);
  font-size: 1.05rem;
}

.meta-row strong {
  color: var(--text-main);
  font-weight: 500;
}

.tags-group {
  margin-bottom: 0.5rem;
  display: flex;
  align-items: flex-start;
}

.tags-label {
  color: var(--text-muted);
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-weight: 600;
  width: 90px;
  flex-shrink: 0;
  margin-top: 0.25rem;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  flex: 1;
  max-height: 36px;
  overflow: hidden;
  transition: max-height 0.3s ease;
}

.tags-container.expanded {
  max-height: 500px;
}

.btn-link {
  background: none;
  border: none;
  color: var(--primary);
  font-size: 0.95rem;
  cursor: pointer;
  font-weight: 500;
}

.btn-link:hover {
  text-decoration: underline;
}

.synopsis-section {
  margin-top: 2rem;
  position: relative;
  background: rgba(0,0,0,0.15);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 1.5rem;
}

.synopsis-title {
  font-size: 1.25rem;
  margin-bottom: 1rem;
  color: var(--text-main);
  border-bottom: 1px solid var(--border);
  padding-bottom: 0.5rem;
}

.synopsis-content {
  color: #cbc9c5;
  font-size: 1.15rem;
  line-height: 1.8;
  max-height: 155px;
  overflow: hidden;
  position: relative;
  transition: max-height 0.3s ease;
}

.synopsis-content.expanded {
  max-height: 2000px;
}

.synopsis-fade {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: linear-gradient(to bottom, rgba(28,28,31,0), rgba(28,28,31,0.95));
  pointer-events: none;
}

.synopsis-toggle {
  display: block;
  margin-top: 1rem;
  font-size: 1rem;
}
.tab-nav {
  display: flex;
  gap: 0;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid var(--border);
}

.tab-btn {
  background: none;
  border: none;
  padding: 0.75rem 1.25rem;
  color: var(--text-muted);
  font-weight: 600;
  font-family: 'Inter', sans-serif;
  cursor: pointer;
  transition: color 0.2s;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
}

.tab-btn.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
}

.tab-btn:hover {
  color: var(--text-main);
}

.filter-badge {
  padding: 0.3rem 0.75rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
  background: rgba(255,255,255,0.04);
  border: 1px solid var(--border);
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s;
}

.filter-badge.active {
  background: var(--primary);
  border-color: var(--primary);
  color: #111113;
}

.lore-card, .chapter-card {
  cursor: pointer;
}

.lore-card:hover, .chapter-card:hover {
  border-color: var(--primary);
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 3rem 1rem;
  z-index: 1000;
  overflow-y: auto;
}

.modal-panel {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 2rem;
  width: 100%;
  max-width: 600px;
  animation: modalIn 0.25s ease;
}

.modal-wide {
  max-width: 900px;
}

@keyframes modalIn {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

.modal-close {
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 1.5rem;
  padding: 0 0.5rem;
  transition: color 0.2s;
}

.modal-close:hover {
  color: white;
}

.chapter-textarea {
  min-height: 400px;
  font-family: 'Inter', sans-serif;
  line-height: 1.8;
}

.streaming-preview {
  margin-top: 1.5rem;
  padding: 1.5rem;
  background: rgba(0,0,0,0.2);
  border: 1px solid var(--border);
  border-radius: 8px;
  max-height: 50vh;
  overflow-y: auto;
}

.reasoning-container {
  margin-bottom: 0.75rem;
}

.btn-reasoning {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #a1a1aa;
  font-size: 0.75rem;
  padding: 0.25rem 0.6rem;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}

.btn-reasoning:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
}

.reasoning-text {
  color: #a1a1aa;
  font-size: 0.9rem;
  font-style: italic;
  margin-top: 0.5rem;
  padding-left: 0.75rem;
  border-left: 2px solid rgba(255,255,255,0.1);
  line-height: 1.5;
}
</style>
