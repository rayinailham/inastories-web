<template>
  <div class="chapter-page" v-if="novel">
    <!-- Layout Wrapper -->
    <div class="chapter-layout">
      
      <!-- Main Editor Area -->
      <div class="editor-main">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 2rem;">
          <div style="display:flex; align-items:center; gap: 1rem;">
            <router-link :to="'/novel/' + novel.slug" class="btn btn-secondary btn-icon">&larr; Back</router-link>
            <h1 class="title" style="margin:0; font-size: 1.5rem;">
              <span style="color:var(--text-muted)">Chapter {{ editingChapter.chapter_number }}:</span> 
              {{ isNew ? 'New Chapter' : 'Edit Chapter' }}
            </h1>
          </div>
          <div>
             <button v-if="!isNew || (isNew && hasGeneratedContent)" @click="discardContent" class="btn" style="background: rgba(200,60,60,0.15); color: #e88; margin-right: 0.75rem;">
               {{ isNew ? 'Discard' : 'Revert' }}
             </button>
             <button class="btn btn-primary" @click="saveChapter" :disabled="savingChapter">
               {{ savingChapter ? 'Saving...' : 'Save Chapter' }}
             </button>
          </div>
        </div>

        <div class="form-group">
          <label>Chapter Title</label>
          <input type="text" v-model="editingChapter.title" class="form-control" placeholder="Optional chapter title..." />
        </div>

        <div class="form-group editor-group">
          <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom: 0.5rem;">
            <label style="margin:0;">Content</label>
            <button class="btn-link" @click="previewMode = !previewMode">{{ previewMode ? 'Edit Mode' : 'Preview Markdown' }}</button>
          </div>
          
          <textarea v-if="!previewMode" v-model="editingChapter.content" class="form-control chapter-textarea" placeholder="Start writing your chapter here..."></textarea>
          <div v-else class="form-control chapter-preview" v-html="formattedContent"></div>
        </div>

        <div class="form-group">
          <label>Chapter Summary <span style="font-weight:normal; color: var(--text-muted); font-size:0.8rem;">(Used as context for INA in future chapters)</span></label>
          <textarea v-model="editingChapter.summary" class="form-control" rows="3" placeholder="Brief 2-3 sentence summary of what happens in this chapter..."></textarea>
        </div>
      </div>

      <!-- INA Sidebar -->
      <div class="editor-sidebar glass-panel" style="display:flex; flex-direction:column; height: 100%; max-height: calc(100vh - 100px);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1rem;">
          <h2 style="font-size: 1.25rem; color: var(--primary);">✦ INA Assistant</h2>
        </div>

        <div class="form-group">
          <label style="font-size: 0.85rem;">AI Model</label>
          <input type="text" v-model="selectedModel" @change="saveModel" class="form-control" style="font-size: 0.9rem; padding: 0.5rem;" placeholder="e.g. anthropic/claude-3.5-sonnet" />
        </div>

        <p style="color: var(--text-muted); font-size: 0.8rem; margin-bottom: 0.5rem; line-height: 1.4;">
          INA uses your <strong>Lorebook ({{ lorebook.length }} entries)</strong> and previous chapter summaries to maintain consistency.
        </p>

        <!-- Chat Stream -->
        <div class="chat-container" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:1rem; margin-bottom: 1rem; padding-right:0.5rem;">
          <div v-for="(msg, idx) in chatHistory" :key="idx" style="font-size: 0.9rem;">
            <div style="font-weight: 600; font-size: 0.75rem; margin-bottom: 0.25rem;" :style="{color: msg.role === 'user' ? 'inherit' : 'var(--primary)'}">{{ msg.role === 'user' ? 'You' : 'INA' }}</div>
            <div class="message-content" style="line-height: 1.5; color: var(--text-muted);" v-html="formatHtml(msg.content)"></div>
            <div v-if="msg.role === 'assistant'" style="margin-top: 0.5rem; text-align:right;">
               <button class="btn btn-secondary" style="font-size:0.75rem; padding: 0.25rem 0.5rem;" @click="applyToChapter(msg.content)">Apply to Chapter</button>
            </div>
          </div>
          
          <div v-if="inaWorking" style="font-size: 0.9rem;">
            <div style="font-weight: 600; font-size: 0.75rem; margin-bottom: 0.25rem; color: var(--primary);">INA Thinking...</div>
            <div class="message-content" style="line-height: 1.5; color: var(--text-muted);" v-html="formatHtml(streamingPreview)"></div>
          </div>
        </div>

        <div class="form-group" style="margin-bottom:0;">
          <textarea v-model="chapterInstructions" class="form-control" rows="3" placeholder="Tell INA what to write or chat about..." @keydown.ctrl.enter="sendChatMessage"></textarea>
        </div>

        <div style="display:flex; justify-content:flex-end; margin-top:0.5rem;">
          <button v-if="inaWorking" class="btn" style="background: rgba(200,60,60,0.15); color: #e88; width:100%;" @click="stopWriting">
            Stop Generating
          </button>
          <button v-else class="btn btn-primary" style="width:100%;" @click="sendChatMessage" :disabled="!chapterInstructions.trim()">
            ✦ Send
          </button>
        </div>
      </div>
    </div>
  </div>
  <div v-else style="padding: 4rem; text-align:center; color: var(--text-muted);">Loading Chapter Editor...</div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { supabase } from '../supabase'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { CATEGORY_CONFIG } from '../lorebook-config'
import { chatWithINA, streamFromINA, SCHEMA_CHAPTER_META, LOREBOOK_PLANNER_PROMPT, getCategoryExecutorPrompt, SCHEMA_LOREBOOK_PLAN, SCHEMA_LORE_UPDATES } from '../ina'

const props = defineProps(['slug', 'chapterSlug'])
const router = useRouter()
const route = useRoute()

const novel = ref(null)
const lorebook = ref([])
const chapters = ref([])

const isNew = computed(() => !props.chapterSlug)
const previewMode = ref(false)

const defaultModel = localStorage.getItem('inastories_openrouter_model') || 'anthropic/claude-3.5-sonnet'
const selectedModel = ref(defaultModel)

const editingChapter = ref({
  id: null,
  chapter_number: 1,
  title: '',
  content: '',
  summary: ''
})

const originalChapter = ref(null)
const savingChapter = ref(false)
const hasGeneratedContent = ref(false)

// INA State
const inaWorking = ref(false)
const chapterInstructions = ref('')
const streamingPreview = ref('')
const streamingReasoning = ref('')
const showSidebarReasoning = ref(false)
const chatHistory = ref([])

const saveModel = () => {
  localStorage.setItem('inastories_openrouter_model', selectedModel.value)
}

const applyToChapter = (text) => {
  if (editingChapter.value.content) {
    editingChapter.value.content += '\n\n' + text
  } else {
    editingChapter.value.content = text
  }
}
const abortController = ref(null)

const previewLength = computed(() => {
  if (!streamingPreview.value) return 0
  return streamingPreview.value.split(/\s+/).length
})

const formatHtml = (text) => {
  if (!text) return ''
  return DOMPurify.sanitize(marked.parse(text))
}

const formattedContent = computed(() => {
  return formatHtml(editingChapter.value.content || '*No content yet.*')
})

const fetchData = async () => {
  // 1. Fetch Novel
  const { data: nData, error: nErr } = await supabase.from('novels').select('*').eq('slug', props.slug).single()
  if (nErr || !nData) { router.push('/'); return }
  novel.value = nData

  // 2. Fetch Chapters & Lorebook
  const [cRes, lRes] = await Promise.all([
    supabase.from('chapters').select('*').eq('novel_id', nData.id).order('chapter_number', { ascending: true }),
    supabase.from('lorebooks').select('*').eq('novel_id', nData.id)
  ])

  chapters.value = cRes.data || []
  lorebook.value = lRes.data || []

  // 3. Set Editing Chapter
  if (!isNew.value) {
    const chap = chapters.value.find(c => c.slug === props.chapterSlug)
    if (chap) {
      editingChapter.value = { ...chap }
      originalChapter.value = { ...chap }
    } else {
      router.push(`/novel/${props.slug}`)
    }
  } else {
    // New Chapter
    editingChapter.value.chapter_number = chapters.value.length > 0 
      ? Math.max(...chapters.value.map(c => c.chapter_number)) + 1 
      : 1
    
    // Auto populate instructions if in ina mode
    if (route.query.mode === 'ina') {
      chapterInstructions.value = 'Please write the next chapter of the story.'
    }
  }
}

const stopWriting = () => {
  if (abortController.value) {
    abortController.value.abort()
    abortController.value = null
  }
}

const discardContent = () => {
  if (isNew.value) {
    editingChapter.value.title = ''
    editingChapter.value.content = ''
    editingChapter.value.summary = ''
    hasGeneratedContent.value = false
    streamingPreview.value = ''
    streamingReasoning.value = ''
  } else if (originalChapter.value) {
    editingChapter.value = { ...originalChapter.value }
    streamingPreview.value = ''
    streamingReasoning.value = ''
    hasGeneratedContent.value = false
  }
}

const sendChatMessage = async () => {
  if (!chapterInstructions.value.trim() || inaWorking.value) return
  
  const userMsg = chapterInstructions.value
  chatHistory.value.push({ role: 'user', content: userMsg })
  chapterInstructions.value = ''
  
  inaWorking.value = true
  streamingPreview.value = ''
  
  const loreContext = lorebook.value.map(l => `[${l.category}] ${l.name}: ${l.description}`).join('\n\n')
  const chaptersContext = chapters.value.map(c => `Chapter ${c.chapter_number} (${c.title || 'Untitled'}): ${c.summary || 'No summary'}`).join('\n')

  const systemPrompt = `You are INA, an expert novelist writing for the novel "${novel.value.title}".

=== STORY BIBLE ===
${loreContext || 'No lorebook entries yet.'}

=== PREVIOUS CHAPTERS ===
${chaptersContext || 'This is the first chapter.'}

=== STORY META ===
Synopsis: ${novel.value.synopsis}
Genres: ${(novel.value.genres || []).join(', ')}

=== INSTRUCTIONS ===
You are brainstorming and co-writing Chapter ${editingChapter.value.chapter_number}. 
The user is providing instructions, ideas, or asking you to generate parts of the chapter.
Respond naturally to chat questions. If asked to write, provide the prose directly formatted in Markdown.

=== WRITING RULES (When generating prose) ===
1. SHOW, DON'T TELL: Avoid excessive internal narration and purely descriptive summaries.
2. ACTION & ENVIRONMENT: Rely heavily on body language, environmental storytelling, and people's natural behaviors.
3. EXPRESSIONS: Vividly describe characters' physical reactions to convey emotions.
4. DIALOGUE-DRIVEN: Use an abundance of dialogue.
5. CHARACTER VOICE: Strictly adhere to established personalities.
`

  try {
    abortController.value = new AbortController()
    let fullText = ''

    const messages = [
      { role: 'system', content: systemPrompt },
      ...chatHistory.value.slice(0, -1).map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: userMsg }
    ]

    await streamFromINA(messages, (chunk, reasoningChunk) => {
      if (chunk) fullText += chunk
      streamingPreview.value = fullText
    }, { 
      model: selectedModel.value,
      max_tokens: 8192, 
      temperature: 0.85,
      include_reasoning: true,
      signal: abortController.value.signal 
    })

    chatHistory.value.push({ role: 'assistant', content: fullText })

    // Generate Meta if editing content and no title exists
    if (!editingChapter.value.title && editingChapter.value.content.length > 300) {
      const metaResult = await chatWithINA([
        { role: 'system', content: `Given the following chapter content, provide a JSON object with "title" (a short chapter title) and "summary" (a 2-3 sentence summary of key events).` },
        { role: 'user', content: editingChapter.value.content }
      ], { model: selectedModel.value, temperature: 0.1, response_format: { type: 'json_schema', json_schema: SCHEMA_CHAPTER_META } })
      try { 
        const meta = JSON.parse(metaResult) 
        if (meta.title) editingChapter.value.title = meta.title
        if (meta.summary) editingChapter.value.summary = meta.summary
      } catch (e) {}
    }
  } catch (err) {
    if (err.name !== 'AbortError') {
      console.error(err)
      chatHistory.value.push({ role: 'assistant', content: '_Error occurred while generating response..._' })
    }
  }

  inaWorking.value = false
  streamingPreview.value = ''
  abortController.value = null
}

/**
 * Two-Phase Lorebook Update System
 * Phase 1: Planner — INA reviews chapter and decides what categories need work
 * Phase 2: Executor — Parallel calls per category with focused prompts
 */
const updateLorebookFromChapter = async (chapterContent) => {
  try {
    const lorebookContext = lorebook.value.map(l => `ID: ${l.id} | [${l.category}] ${l.name}: ${l.description}`).join('\n\n')
    const chapterUserContent = `Existing Lorebook:\n${lorebookContext || 'No entries yet'}\n\nNew Chapter Content:\n${chapterContent}`

    // ═══ PHASE 1: PLANNER ═══
    // INA reviews the chapter and returns which categories need updates/creates
    console.log('[Lorebook] Phase 1: Planning...')
    const planResult = await chatWithINA([
      { role: 'system', content: LOREBOOK_PLANNER_PROMPT },
      { role: 'user', content: chapterUserContent }
    ], { model: selectedModel.value, temperature: 0.1, max_tokens: 2048, response_format: { type: 'json_schema', json_schema: SCHEMA_LOREBOOK_PLAN } })

    let plan
    try { plan = JSON.parse(planResult) } catch(e) { console.warn('Planner returned invalid JSON'); return }

    if (!plan.plan || plan.plan.length === 0) {
      console.log('[Lorebook] Planner says: No updates needed.', plan.summary)
      return
    }

    console.log(`[Lorebook] Plan: ${plan.plan.length} categories need work.`, plan.summary)

    // ═══ PHASE 2: PARALLEL EXECUTORS ═══  
    // Fire one focused call per category, all in parallel
    const executorPromises = plan.plan.map(async (categoryPlan) => {
      const { category } = categoryPlan
      console.log(`[Lorebook] Executor: ${category} (${categoryPlan.updates.length} updates, ${categoryPlan.creates.length} creates)`)

      const executorPrompt = getCategoryExecutorPrompt(category, categoryPlan)
      
      const result = await chatWithINA([
        { role: 'system', content: executorPrompt },
        { role: 'user', content: chapterUserContent }
      ], { model: selectedModel.value, temperature: 0.1, max_tokens: 4096, response_format: { type: 'json_schema', json_schema: SCHEMA_LORE_UPDATES } })

      let updates = []
      try { updates = JSON.parse(result).updates || [] } catch(e) {}
      return { category, updates }
    })

    // Wait for all parallel executor calls
    const results = await Promise.all(executorPromises)

    // ═══ PHASE 3: APPLY RESULTS ═══
    for (const { category, updates } of results) {
      for (const item of updates) {
        if (item.action === 'update' && item.id) {
          await supabase.from('lorebooks').update({ 
            description: item.new_description
          }).eq('id', item.id)
          console.log(`[Lorebook] Updated: ${item.name}`)
        } else if (item.action === 'create' && item.name) {
          const cat = item.category || category
          const { data: newEntry, error } = await supabase.from('lorebooks').insert([{
            novel_id: novel.value.id,
            category: cat,
            name: item.name,
            description: item.description
          }]).select()

          if (!error && newEntry && newEntry[0]) {
            const config = CATEGORY_CONFIG[cat]
            if (config?.table) {
              await supabase.from(config.table).insert({
                id: newEntry[0].id,
                novel_id: novel.value.id
              })
            }
            console.log(`[Lorebook] Created: [${cat}] ${item.name}`)
          }
        }
      }
    }

    console.log('[Lorebook] Update complete.')
  } catch(e) {
    console.warn("Lorebook update skipped/failed", e)
  }
}

const saveChapter = async () => {
  savingChapter.value = true
  
  const generatedSlug = 'chapter-' + editingChapter.value.chapter_number + '-' + Math.random().toString(36).substr(2, 6)

  if (isNew.value) {
    const { data, error } = await supabase.from('chapters')
      .insert([{
        novel_id: novel.value.id,
        chapter_number: editingChapter.value.chapter_number,
        title: editingChapter.value.title,
        slug: generatedSlug,
        content: editingChapter.value.content,
        summary: editingChapter.value.summary
      }])
      .select()
      
    if (!error && data) {
       if (hasGeneratedContent.value) {
           await updateLorebookFromChapter(editingChapter.value.content)
       }
       router.push(`/novel/${novel.value.slug}`)
    } else {
      alert("Error saving chapter: " + (error?.message || "Unknown error"))
    }
  } else {
    // Update
    const { error } = await supabase.from('chapters')
      .update({
        title: editingChapter.value.title,
        content: editingChapter.value.content,
        summary: editingChapter.value.summary
      })
      .eq('id', editingChapter.value.id)
      
    if (!error) {
       if (hasGeneratedContent.value) {
           await updateLorebookFromChapter(editingChapter.value.content)
       }
       router.push(`/novel/${novel.value.slug}`)
    } else {
      alert("Error saving chapter: " + (error?.message || "Unknown error"))
    }
  }
  
  savingChapter.value = false
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.chapter-page {
  padding-bottom: 4rem;
}

.chapter-layout {
  display: flex;
  gap: 2rem;
  align-items: flex-start;
}

.editor-main {
  flex: 1;
  min-width: 0;
}

.editor-sidebar {
  width: 350px;
  flex-shrink: 0;
  position: sticky;
  top: 100px; /* Below navbar */
}

.editor-group {
  margin-bottom: 2rem;
}

.chapter-textarea {
  min-height: 60vh;
  font-family: 'Inter', sans-serif;
  line-height: 1.8;
  font-size: 1.1rem;
  resize: vertical;
}

.chapter-preview {
  min-height: 60vh;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  padding: 1.5rem 2rem;
  border-radius: 8px;
  color: #cbc9c5;
  line-height: 1.8;
  font-size: 1.1rem;
}

:deep(.chapter-preview p) { margin-bottom: 1rem; }
:deep(.chapter-preview h1, .chapter-preview h2, .chapter-preview h3) { color: white; margin-top: 1.5rem; margin-bottom: 1rem;}
:deep(.chapter-preview strong) { color: white; }
:deep(.chapter-preview em) { color: #aaa;}

.btn-icon {
  padding: 0.5rem 1rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.ina-stream-panel {
  margin-top: 1.5rem;
  border-top: 1px solid var(--border);
  padding-top: 1.5rem;
}

.reasoning-container {
  margin-bottom: 1rem;
}

.btn-reasoning {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #a1a1aa;
  font-size: 0.8rem;
  padding: 0.5rem;
  border-radius: 6px;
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
  font-size: 0.85rem;
  font-style: italic;
  margin-top: 0.5rem;
  padding: 0.75rem;
  background: rgba(0,0,0,0.2);
  border-radius: 6px;
  max-height: 300px;
  overflow-y: auto;
}

.preview-text {
  font-size: 0.85rem;
  color: var(--primary);
  text-align: right;
  font-weight: 500;
}
</style>
