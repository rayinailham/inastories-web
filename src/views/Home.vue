<template>
  <div class="home">
    <h1 class="title">My Novels</h1>
    <p style="color:var(--text-muted); margin-bottom: 2rem;">Manage your writing and world-building.</p>
    
    <div v-if="novels.length > 0" class="filter-bar" style="margin-bottom: 2rem; display: flex; align-items: center; gap: 1rem;">
      <label for="tag-filter" style="color: var(--text-muted); font-size: 0.9rem;">Filter by Tag:</label>
      <select id="tag-filter" v-model="filterTag" class="form-control" style="max-width: 250px;">
        <option value="">All Novels</option>
        <option v-for="tag in availableTags" :key="tag" :value="tag">{{ tag }}</option>
      </select>
    </div>

    <div v-if="loading" class="loading">Loading...</div>
    
    <div v-else-if="novels.length === 0" class="card" style="text-align: center; padding: 4rem 2rem;">
      <h3 style="margin-bottom: 1rem;">No Novels Yet</h3>
      <p style="color:var(--text-muted); margin-bottom: 2rem;">Start brainstorming your first story with INA.</p>
      <router-link to="/create" class="btn btn-primary">✦ Brainstorm with INA</router-link>
    </div>
    
    <div v-else class="grid grid-cols-3">
      <div v-for="novel in filteredNovels" :key="novel.id" class="card novel-card">
        <h3 style="margin-bottom: 0.5rem; color: white;">{{ novel.title }}</h3>
        <p class="synopsis">{{ novel.synopsis || 'No synopsis provided.' }}</p>
        
        <div style="margin-top: 1rem; display: flex; flex-wrap: wrap; gap: 0.25rem;">
          <span v-for="genre in novel.genres.slice(0, 2)" :key="genre" class="badge genre">{{ genre }}</span>
          <span v-if="novel.genres.length > 2" class="badge genre">+{{ novel.genres.length - 2 }}</span>
        </div>
        
        <div style="margin-top: 1.5rem;">
          <router-link :to="'/novel/' + novel.slug" class="btn btn-secondary" style="width: 100%;">Manage Details</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { supabase } from '../supabase'

const novels = ref([])
const loading = ref(true)
const filterTag = ref('')
const availableTags = ref([])

const fetchNovels = async () => {
  loading.value = true
  const { data, error } = await supabase
    .from('novels')
    .select('*')
    .order('created_at', { ascending: false })
  
  if (error) {
    console.error('Error fetching novels:', error)
  } else {
    novels.value = data
  }
  loading.value = false
}

onMounted(async () => {
  fetchNovels()
  const { data } = await supabase.from('tags').select('name').order('name')
  if (data) {
    availableTags.value = data.map(d => d.name)
  }
})

const filteredNovels = computed(() => {
  if (!filterTag.value) return novels.value
  return novels.value.filter(n => n.tags && n.tags.includes(filterTag.value))
})
</script>

<style scoped>
.novel-card {
  display: flex;
  flex-direction: column;
}
.synopsis {
  color: var(--text-muted);
  font-size: 0.9rem;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex-grow: 1;
}
.loading {
  text-align: center;
  padding: 4rem;
  color: var(--text-muted);
}
</style>
