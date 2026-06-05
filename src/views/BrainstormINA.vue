<template>
  <div class="brainstorm">
    <!-- Phase 1: Brainstorm Chat -->
    <div v-if="phase === 'chat'" class="chat-layout">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
        <div>
          <h1 class="title" style="font-size: 2rem;">Brainstorm with INA</h1>
          <p style="color: var(--text-muted); font-size: 0.9rem;">Tell INA about your story idea. She'll help you shape it into something amazing.</p>
        </div>
        <router-link to="/create" class="btn btn-secondary">Back</router-link>
      </div>

      <!-- Chat Messages -->
      <div class="chat-container" ref="chatContainer">
        <div v-for="(msg, i) in messages" :key="i" class="chat-bubble" :class="msg.role">
          <div class="chat-avatar">{{ msg.role === 'assistant' ? '✦' : '✎' }}</div>
          <div class="chat-content">
            <span class="chat-name">{{ msg.role === 'assistant' ? 'INA' : 'You' }}</span>
            
            <div v-if="msg.reasoning" class="reasoning-container">
               <button @click="msg.showReasoning = !msg.showReasoning" class="btn-reasoning">
                 {{ msg.showReasoning ? 'Hide Thought Process' : 'Show Thought Process' }}
               </button>
               <div v-if="msg.showReasoning" class="reasoning-text" v-html="formatText(msg.reasoning)"></div>
            </div>

            <div class="chat-text" v-html="formatText(msg.content)"></div>
          </div>
        </div>

        <!-- Streaming indicator -->
        <div v-if="isStreaming" class="chat-bubble assistant">
          <div class="chat-avatar">✦</div>
          <div class="chat-content">
            <span class="chat-name">INA</span>
            
            <div v-if="streamingReasoning" class="reasoning-container">
               <div style="font-size: 0.8rem; color: #a1a1aa; font-style: italic; margin-bottom: 0.5rem;">✨ INA is thinking...</div>
               <div class="reasoning-text" v-html="formatText(streamingReasoning)"></div>
            </div>

            <div class="chat-text">
              <span v-if="streamingText" v-html="formatText(streamingText)"></span>
              <span class="typing-dots" v-else>
                <span>.</span><span>.</span><span>.</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Chat Input -->
      <div class="chat-input-area">
        <textarea 
          ref="chatInputRef"
          v-model="userInput" 
          @input="adjustTextareaHeight"
          @keydown.enter.exact.prevent="sendMessage" 
          class="form-control chat-input" 
          placeholder="Tell INA about your story idea... (Shift+Enter for new line)" 
          rows="1"
          :disabled="isStreaming"
        ></textarea>
        <div class="chat-actions">
          <div class="model-selection-mini">
            <span style="font-size: 0.75rem; color: var(--text-muted);">Model:</span>
            <input 
              type="text" 
              v-model="selectedModel" 
              @change="saveModel" 
              class="form-control" 
              style="width: 220px; font-size: 0.8rem; padding: 0.25rem 0.5rem; background: rgba(0,0,0,0.2);" 
              placeholder="Model name..." 
            />
          </div>
          <button v-if="isStreaming" @click="stopGenerating" class="btn" style="background: rgba(200,60,60,0.15); color: #e88; border: 1px solid rgba(200,60,60,0.3);">
            Stop Generating
          </button>
          <button v-else @click="sendMessage" class="btn btn-primary" :disabled="!userInput.trim()">
            Send
          </button>
          <button 
            v-if="messages.length >= 3" 
            @click="initializeNovel" 
            class="btn btn-accent" 
            :disabled="isStreaming"
          >
            ✦ Turn It Into a Story
          </button>
        </div>
      </div>
    </div>

    <!-- Phase 2: INA is building the novel -->
    <div v-if="phase === 'building'" class="building-phase">
      <div class="building-card">
        <div class="building-icon">✦</div>
        <h2>INA is building your novel</h2>
        <p style="color: var(--text-muted); margin-top: 0.5rem;">Extracting characters, locations, lore, and more from your brainstorm...</p>
        <div class="building-progress">
          <div class="building-bar"></div>
        </div>
        <p v-if="buildingStatus" style="color: var(--text-muted); font-size: 0.85rem; margin-top: 1rem;">{{ buildingStatus }}</p>
      </div>
    </div>

    <!-- Phase 3: Error -->
    <div v-if="phase === 'error'" class="building-phase">
      <div class="building-card">
        <h2 style="color: #e55;">Something went wrong</h2>
        <p style="color: var(--text-muted); margin-top: 0.5rem;">{{ errorMessage }}</p>
        <div style="margin-top: 1.5rem; display: flex; gap: 1rem;">
          <button @click="phase = 'chat'" class="btn btn-secondary">Go Back to Chat</button>
          <button @click="initializeNovel" class="btn btn-primary">Retry</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted, onUnmounted } from 'vue'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { useRouter } from 'vue-router'
import { supabase } from '../supabase'
import { CATEGORY_CONFIG } from '../lorebook-config'
import { 
  chatWithINA, streamFromINA, BRAINSTORM_SYSTEM_PROMPT, 
  INIT_NOVEL_BASE_PROMPT, SCHEMA_BASE_NOVEL, 
  LOREBOOK_PLANNER_PROMPT, SCHEMA_LOREBOOK_PLAN,
  getCategoryExecutorPrompt, SCHEMA_LORE_UPDATES, 
  SCHEMA_CHARACTERS, SCHEMA_LOCATIONS, SCHEMA_OTHER_LORE
} from '../ina'

const router = useRouter()

const phase = ref('chat')
const messages = ref([])
const userInput = ref('')
const isStreaming = ref(false)
const streamingText = ref('')
const streamingReasoning = ref('')
const chatContainer = ref(null)
const chatInputRef = ref(null)
const buildingStatus = ref('')
const errorMessage = ref('')
const abortController = ref(null)

const adjustTextareaHeight = () => {
  const el = chatInputRef.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = el.scrollHeight + 'px'
}

const stopGenerating = () => {
  if (abortController.value) {
    abortController.value.abort()
    abortController.value = null
  }
}

const defaultModel = localStorage.getItem('inastories_openrouter_model') || 'anthropic/claude-3.5-sonnet'
const selectedModel = ref(defaultModel)

const saveModel = () => {
  localStorage.setItem('inastories_openrouter_model', selectedModel.value)
}

let userScrolledUp = false

const handleScroll = () => {
  const isAtBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 250
  userScrolledUp = !isAtBottom
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  messages.value.push({
    role: 'assistant',
    content: `Hey there! 👋 I'm INA, your writing partner.\n\nTell me about the story you have in mind — it can be as vague as a feeling, or as detailed as a full plot outline. I'm here to help you shape it.\n\nWhat kind of story are you dreaming of?`
  })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

const scrollToBottom = async () => {
  await nextTick()
  if (!userScrolledUp) {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })
  }
}

const formatText = (text) => {
  if (!text) return ''
  return DOMPurify.sanitize(marked.parse(text))
}

const sendMessage = async () => {
  const text = userInput.value.trim()
  if (!text || isStreaming.value) return

  messages.value.push({ role: 'user', content: text })
  userInput.value = ''
  if (chatInputRef.value) chatInputRef.value.style.height = 'auto'
  scrollToBottom()

  isStreaming.value = true
  streamingText.value = ''
  streamingReasoning.value = ''

  const apiMessages = [
    { role: 'system', content: BRAINSTORM_SYSTEM_PROMPT },
    ...messages.value.map(m => ({ role: m.role, content: m.content }))
  ]

  abortController.value = new AbortController()

  try {
    let fullResponse = ''
    let fullReasoning = ''
    await streamFromINA(apiMessages, (chunk, reasoningChunk) => {
      if (chunk) fullResponse += chunk
      if (reasoningChunk) fullReasoning += reasoningChunk
      streamingText.value = fullResponse
      streamingReasoning.value = fullReasoning
      scrollToBottom()
    }, { model: selectedModel.value, presence_penalty: 0.3, signal: abortController.value.signal, include_reasoning: true })

    messages.value.push({ role: 'assistant', content: fullResponse, reasoning: fullReasoning, showReasoning: false })
    streamingText.value = ''
    streamingReasoning.value = ''
  } catch (err) {
    if (err.name === 'AbortError') {
      messages.value.push({ role: 'assistant', content: streamingText.value + '\n\n*[Stopped by author]*', reasoning: streamingReasoning.value, showReasoning: false })
      streamingText.value = ''
      streamingReasoning.value = ''
    } else {
      console.error('INA stream error:', err)
      messages.value.push({ 
        role: 'assistant', 
        content: 'Oops, I had a connection issue. Could you try sending that again? 🙏' 
      })
    }
  }

  isStreaming.value = false
  scrollToBottom()
}

const initializeNovel = async () => {
  phase.value = 'building'
  buildingStatus.value = 'Asking INA to extract novel foundations...'

  const transcript = messages.value
    .map(m => `${m.role === 'user' ? 'Author' : 'INA'}: ${m.content}`)
    .join('\n\n')

  const userContent = `Here is the brainstorming conversation:\n\n${transcript}\n\nPlease analyze this conversation.`

  try {
    // 1. Core Novel Data
    const baseResult = await chatWithINA([
      { role: 'system', content: INIT_NOVEL_BASE_PROMPT },
      { role: 'user', content: userContent }
    ], { model: selectedModel.value, temperature: 0.1, max_tokens: 2048, response_format: { type: 'json_schema', json_schema: SCHEMA_BASE_NOVEL } })

    let novelData = JSON.parse(baseResult)

    buildingStatus.value = 'Creating novel record...'

    const generatedSlug = novelData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.random().toString(36).substr(2, 6)

    const { data: novelRecord, error: novelError } = await supabase
      .from('novels')
      .insert([{
        title: novelData.title,
        slug: generatedSlug,
        synopsis: novelData.synopsis,
        format: novelData.format || 'Web Novel',
        genres: novelData.genres || [],
        themes: novelData.themes || [],
        tags: novelData.tags || []
      }])
      .select()

    if (novelError) throw new Error(`Database error: ${novelError.message}`)
    const novelId = novelRecord[0].id

    buildingStatus.value = `Analyzing story element categories...`

    // ═══ PHASE 1: PLANNER ═══
    const planResult = await chatWithINA([
      { role: 'system', content: LOREBOOK_PLANNER_PROMPT },
      { role: 'user', content: userContent }
    ], { model: selectedModel.value, temperature: 0.1, max_tokens: 2048, response_format: { type: 'json_schema', json_schema: SCHEMA_LOREBOOK_PLAN } })

    let plan
    try { plan = JSON.parse(planResult) } catch(e) { throw new Error('Planner returned invalid JSON') }

    if (!plan.plan || plan.plan.length === 0) {
      buildingStatus.value = 'No lore elements found. Finalizing novel...'
    } else {
      buildingStatus.value = `Extracting ${plan.plan.length} world-building categories...`

      // ═══ PHASE 2: PARALLEL EXECUTORS ═══
      const executorPromises = plan.plan.map(async (categoryPlan) => {
        const { category } = categoryPlan
        let schema = SCHEMA_OTHER_LORE
        
        if (category === 'Character') schema = SCHEMA_CHARACTERS
        else if (['Location', 'Kingdom', 'Region', 'Island', 'Dungeon', 'Ruin'].includes(category)) schema = SCHEMA_LOCATIONS

        const result = await chatWithINA([
          { role: 'system', content: getCategoryExecutorPrompt(category, categoryPlan) },
          { role: 'user', content: userContent }
        ], { model: selectedModel.value, temperature: 0.1, response_format: { type: 'json_schema', json_schema: schema } })

        let items = []
        try { 
          const parsed = JSON.parse(result)
          items = parsed.characters || parsed.locations || parsed.entries || parsed.updates || []
        } catch(e) {}
        return { category, items }
      })

      const results = await Promise.all(executorPromises)

      // ═══ PHASE 3: APPLY RESULTS ═══
      for (const { category, items } of results) {
        for (const item of items) {
          const { data: newEntry, error } = await supabase.from('lorebooks').insert([{
            novel_id: novelId,
            category: category,
            name: item.name,
            description: item.description || item.new_description || ''
          }]).select()

          if (!error && newEntry && newEntry[0]) {
            const loreId = newEntry[0].id
            const config = CATEGORY_CONFIG[category]
            if (config?.table) {
              const subRecord = { id: loreId, novel_id: novelId }
              // Safe field mapping based on config
              config.fields.forEach(f => {
                if (item[f.key]) subRecord[f.key] = item[f.key]
              })
              await supabase.from(config.table).insert(subRecord)
            }
          }
        }
      }
    }

    // 4. Save Chat Session
    const { data: sessionInfo, error: sessionErr } = await supabase
      .from('chat_sessions')
      .insert([{ novel_id: novelId, title: 'Initial Brainstorm', purpose: 'brainstorm' }])
      .select()
      
    if (!sessionErr && sessionInfo[0]) {
      const messagesToSave = messages.value.map(msg => ({
        session_id: sessionInfo[0].id,
        role: msg.role,
        content: msg.content,
        reasoning: msg.reasoning || null
      }))
      await supabase.from('chat_messages').insert(messagesToSave)
    }

    buildingStatus.value = 'Done! Redirecting to your novel...'
    setTimeout(() => { router.push({ name: 'NovelDetail', params: { slug: generatedSlug } }) }, 1000)

  } catch (err) {
    console.error('Novel init error:', err)
    errorMessage.value = err.message || 'Unknown error occurred.'
    phase.value = 'error'
  }
}
</script>

<style scoped>
.chat-layout {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 120px);
}

.chat-container {
  margin-bottom: 2rem;
  flex: 1;
}

.chat-bubble {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  animation: fadeIn 0.3s ease;
}

.chat-bubble.user {
  flex-direction: row-reverse;
}

.chat-bubble.user .chat-content {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.chat-bubble.user .chat-text {
  background: rgba(255, 255, 255, 0.08); /* visibly differentiated bubble */
  padding: 0.75rem 1.25rem;
  border-radius: 12px;
  border-top-right-radius: 4px;
}

.chat-bubble.assistant .chat-text {
  max-width: 90%;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.chat-avatar {
  width: 36px;
  height: 36px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  flex-shrink: 0;
}

.chat-bubble.assistant .chat-avatar {
  background: var(--primary);
  color: #111113;
}

.chat-bubble.user .chat-avatar {
  background: rgba(255, 255, 255, 0.08);
  color: var(--text-muted);
}

.chat-name {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  display: block;
  margin-bottom: 0.25rem;
}

.chat-text {
  font-size: 1.1rem;
  line-height: 1.6;
  color: var(--text-main);
}

.chat-input-area {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  position: sticky;
  bottom: 0;
  background: var(--bg-color);
  padding: 1rem 0 2rem 0;
  z-index: 10;
  margin-top: auto;
}

.chat-input {
  min-height: 60px;
  max-height: none;
  resize: vertical;
  line-height: 1.5;
  font-size: 1.05rem;
  border-radius: 10px;
  overflow-y: hidden;
}

.chat-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

.btn-accent {
  background: var(--secondary);
  color: white;
  border: none;
  font-weight: 600;
  cursor: pointer;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  transition: background 0.2s;
}

.btn-accent:hover {
  filter: brightness(1.1);
}

.typing-dots span {
  animation: blink 1.4s infinite;
  font-size: 1.5rem;
  line-height: 1;
}
.typing-dots span:nth-child(2) { animation-delay: 0.2s; }
.typing-dots span:nth-child(3) { animation-delay: 0.4s; }

@keyframes blink {
  0%, 20% { opacity: 0.2; }
  50% { opacity: 1; }
  100% { opacity: 0.2; }
}

.building-phase {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
}

.building-card {
  text-align: center;
  max-width: 500px;
}

.building-icon {
  font-size: 3rem;
  color: var(--primary);
  margin-bottom: 1rem;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.15); opacity: 0.7; }
}

.building-progress {
  margin-top: 1.5rem;
  height: 3px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 2px;
  overflow: hidden;
}

.building-bar {
  height: 100%;
  background: var(--primary);
  border-radius: 2px;
  animation: progress 3s ease-in-out infinite;
}

@keyframes progress {
  0% { width: 0%; }
  50% { width: 70%; }
  100% { width: 100%; }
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

:deep(.chat-text p) { margin-bottom: 0.75rem; }
:deep(.chat-text p:last-child) { margin-bottom: 0; }
:deep(.chat-text strong) { color: #fff; font-weight: 700; }
:deep(.chat-text em) { color: #d1d1d6; }
:deep(.reasoning-text p) { margin-bottom: 0.5rem; }
:deep(.reasoning-text p:last-child) { margin-bottom: 0; }
</style>
