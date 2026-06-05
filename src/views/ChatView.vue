<template>
  <div class="chat-view">
    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom: 2rem;">
      <div>
        <h1 class="title">{{ session?.title || 'Chat Session' }}</h1>
        <p style="color: var(--text-muted); font-size: 0.9rem;">
          {{ session?.novel?.title || 'Unknown Novel' }} &bull; {{ formatPurpose(session?.purpose) }} &bull; {{ formatDate(session?.created_at) }}
        </p>
      </div>
      <router-link to="/chats" class="btn btn-secondary">Back to History</router-link>
    </div>

    <div v-if="loading" style="color:var(--text-muted);">Loading chat...</div>
    <div v-else class="chat-container">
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
          <div v-if="msg.role === 'assistant'" style="margin-top: 1rem; align-self: flex-start;">
             <button @click="saveAsChapter(msg)" class="btn btn-secondary" style="font-size: 0.8rem; padding: 0.4rem 0.8rem; border: 1px solid var(--border);">
               ✦ Save as New Chapter
             </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '../supabase'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

const route = useRoute()
const router = useRouter()
const sessionId = route.params.id

const session = ref(null)
const messages = ref([])
const loading = ref(true)

const formatPurpose = (p) => {
  if (p === 'brainstorm') return 'Brainstorming'
  if (p === 'chapter_generation') return 'Chapter Writing'
  return p || ''
}

const formatDate = (d) => {
  if (!d) return ''
  const date = new Date(d)
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const formatText = (text) => {
  if (!text) return ''
  return DOMPurify.sanitize(marked.parse(text))
}

const fetchData = async () => {
  const { data: sData } = await supabase
    .from('chat_sessions').select('*, novel:novels(slug, title)').eq('id', sessionId).single()
  session.value = sData || {}

  const { data: mData } = await supabase
    .from('chat_messages').select('*').eq('session_id', sessionId).order('created_at', { ascending: true })
  
  if (mData) {
    messages.value = mData.map(m => ({ ...m, showReasoning: false }))
  }
  loading.value = false
}

const saveAsChapter = async (msg) => {
  if (!session.value.novel_id) {
    alert('This chat is not linked to a specific novel.')
    return
  }
  
  const { data: chaptersCount } = await supabase.from('chapters')
    .select('chapter_number')
    .eq('novel_id', session.value.novel_id)
    
  let nextNum = 1
  if (chaptersCount && chaptersCount.length > 0) {
    nextNum = Math.max(...chaptersCount.map(c => c.chapter_number)) + 1
  }
  
  const generatedSlug = 'chapter-' + nextNum + '-' + Math.random().toString(36).substr(2, 6)
  
  const { data, error } = await supabase.from('chapters').insert([{
    novel_id: session.value.novel_id,
    chapter_number: nextNum,
    title: `Chapter ${nextNum}`,
    slug: generatedSlug,
    content: msg.content,
    summary: 'Generated from chat session.'
  }]).select()
  
  if (!error && data) {
    router.push(`/novel/${session.value.novel.slug}/write/${data[0].slug}`)
  } else {
    alert("Error saving chapter: " + (error?.message || "Unknown error"))
  }
}

onMounted(() => fetchData())
</script>

<style scoped>
.chat-container {
  margin-bottom: 2rem;
}

.chat-bubble {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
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
  background: rgba(255, 255, 255, 0.08);
  padding: 0.75rem 1.25rem;
  border-radius: 12px;
  border-top-right-radius: 4px;
}

.chat-bubble.assistant .chat-text {
  max-width: 90%;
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
