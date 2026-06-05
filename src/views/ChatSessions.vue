<template>
  <div>
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 2rem;">
      <h1 class="title">Chat History</h1>
      <router-link to="/" class="btn btn-secondary">Back</router-link>
    </div>

    <div v-if="loading" style="color:var(--text-muted);">Loading sessions...</div>
    <div v-else-if="groupedSessions.length === 0" class="card" style="text-align:center; padding: 3rem;">
      <p style="color:var(--text-muted);">No chat history found. Start a brainstorm or write a chapter to save a session!</p>
    </div>
    
    <div v-else>
      <div v-for="group in groupedSessions" :key="group.novelName" style="margin-bottom: 3rem;">
        <h3 style="color: var(--primary); margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 1px solid var(--border);">
          {{ group.novelName }}
        </h3>
        <div class="grid grid-cols-2">
          <router-link v-for="session in group.sessions" :key="session.id" :to="'/chat/' + session.id" class="card session-card">
            <div style="display:flex; justify-content: space-between; align-items: flex-start;">
              <h4 style="margin-bottom: 0.5rem; color: var(--text-main);">{{ session.title }}</h4>
              <button @click.prevent="deleteSession(session.id)" style="background: none; border: none; color: #e88; cursor: pointer; font-size: 1.25rem; line-height: 1; padding: 0 0.25rem;" title="Delete Session">&times;</button>
            </div>
            <div style="display:flex; justify-content: space-between; align-items: center; margin-top: auto; padding-top: 1rem;">
              <span class="badge" style="margin:0; background: rgba(255,255,255,0.05); color: var(--text-muted); border: 1px solid var(--border);">
                {{ formatPurpose(session.purpose) }}
              </span>
              <span style="font-size: 0.8rem; color: var(--text-muted);">{{ formatDate(session.created_at) }}</span>
            </div>
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { supabase } from '../supabase'

const sessions = ref([])
const loading = ref(true)

const fetchSessions = async () => {
  const { data, error } = await supabase
    .from('chat_sessions')
    .select('*, novel:novels(title)')
    .order('created_at', { ascending: false })
  
  if (!error) {
    sessions.value = data || []
  }
  loading.value = false
}

const groupedSessions = computed(() => {
  const groups = {}
  sessions.value.forEach(s => {
    const nName = s.novel?.title || 'General / Brainstorming'
    if (!groups[nName]) groups[nName] = []
    groups[nName].push(s)
  })
  return Object.keys(groups).map(k => ({ novelName: k, sessions: groups[k] }))
})

const formatPurpose = (p) => {
  if (p === 'brainstorm') return 'Brainstorming'
  if (p === 'chapter_generation') return 'Chapter Writing'
  return p
}

const formatDate = (d) => {
  const date = new Date(d)
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const deleteSession = async (id) => {
  if (!confirm('Are you sure you want to delete this chat session?')) return
  await supabase.from('chat_sessions').delete().eq('id', id)
  sessions.value = sessions.value.filter(s => s.id !== id)
}

onMounted(() => fetchSessions())
</script>

<style scoped>
.session-card {
  text-decoration: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
}
.session-card:hover { 
  border-color: var(--primary); 
  background: var(--bg-surface-hover);
}
</style>
