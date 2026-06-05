<template>
  <div class="create-novel">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
      <div>
        <h1 class="title" style="font-size: 2rem;">Create Manually</h1>
        <p style="color: var(--text-muted); font-size: 0.9rem;">Set up your novel project by hand.</p>
      </div>
      <router-link to="/create" class="btn btn-secondary">Back</router-link>
    </div>

    <form @submit.prevent="saveNovel" class="glass-panel">
      <div class="grid grid-cols-2">
        <!-- Left Column: Core Info -->
        <div style="grid-column: span 1;">
          <h3 style="margin-bottom: 1rem; border-bottom: 1px solid var(--border); padding-bottom: 0.5rem;">Core Info</h3>
          
          <div class="form-group">
            <label for="title">Novel Title</label>
            <input type="text" id="title" v-model="form.title" class="form-control" required placeholder="For example: The Last Magus" />
          </div>

          <div class="form-group">
            <label for="synopsis">Synopsis</label>
            <textarea id="synopsis" v-model="form.synopsis" class="form-control" rows="5" placeholder="Brief story summary..."></textarea>
          </div>

          <div class="form-group">
            <label>Format</label>
            <div class="tag-selector">
              <label v-for="f in formatOptions" :key="f" class="tag-label">
                <input type="radio" v-model="form.format" :value="f" name="formatOption" />
                {{ f }}
              </label>
            </div>
          </div>
          
          <div class="form-group">
            <label>Tags <span style="font-weight:normal; font-size:0.8rem; color:var(--text-muted);">(Select from list or create new)</span></label>
            <div style="display:flex; gap: 0.5rem; margin-bottom: 0.5rem;">
              <input type="text" v-model="newTag" @keydown.enter.prevent="addTag" list="existing-tags" class="form-control" placeholder="Search or add a tag..." autocomplete="off" />
              <datalist id="existing-tags">
                <option v-for="tagOption in availableTags" :key="tagOption" :value="tagOption"></option>
              </datalist>
              <button type="button" @click="addTag" class="btn btn-secondary">+</button>
            </div>
            <div style="display:flex; flex-wrap: wrap; gap: 0.5rem;">
              <span v-for="(tag, index) in form.tags" :key="index" class="badge tag">
                {{ tag }} <button type="button" @click="removeTag(index)" style="background:transparent;border:none;color:inherit;cursor:pointer;margin-left:5px;">&times;</button>
              </span>
            </div>
          </div>
        </div>

        <!-- Right Column: Classification -->
        <div style="grid-column: span 1;">
          <h3 style="margin-bottom: 1rem; border-bottom: 1px solid var(--border); padding-bottom: 0.5rem;">Classification</h3>
          
          <div class="form-group">
            <label>Genres <span style="font-weight:normal; font-size:0.8rem; color:var(--text-muted);">(Style and feeling of the story)</span></label>
            <div class="tag-selector">
              <label v-for="g in genreOptions" :key="g" class="tag-label" :class="{ selected: form.genres.includes(g) }">
                <input type="checkbox" :value="g" v-model="form.genres" />
                {{ g }}
              </label>
            </div>
          </div>

          <div class="form-group">
            <label>Themes <span style="font-weight:normal; font-size:0.8rem; color:var(--text-muted);">(Specific narrative motifs)</span></label>
            <div class="tag-selector">
              <label v-for="t in themeOptions" :key="t" class="tag-label" :class="{ selected: form.themes.includes(t) }">
                <input type="checkbox" :value="t" v-model="form.themes" />
                {{ t }}
              </label>
            </div>
          </div>
        </div>
      </div>
      
      <div style="margin-top: 2rem; border-top: 1px solid var(--border); padding-top: 1.5rem; text-align: right;">
        <button type="submit" class="btn btn-primary" :disabled="saving">
          <span v-if="saving">Creating...</span>
          <span v-else>Create Novel Project</span>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../supabase'

const router = useRouter()

const form = ref({
  title: '',
  synopsis: '',
  format: 'Web Novel',
  genres: [],
  themes: [],
  tags: []
})

const newTag = ref('')
const saving = ref(false)
const availableTags = ref([])

onMounted(async () => {
  const { data } = await supabase.from('tags').select('name').order('name')
  if (data) {
    availableTags.value = data.map(d => d.name)
  }
})

const formatOptions = ['Web Novel', 'Light Novel', 'Short Story', 'Serialized', 'Web Comic']
const genreOptions = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Thriller']
const themeOptions = ['Aliens', 'Animals', 'Cooking', 'Delinquents', 'Ghosts', 'Magic', 'Military', 'Monsters', 'Post-Apocalyptic', 'Reincarnation', 'School Life', 'Supernatural', 'Time Travel', 'Vampires', 'Video Games', 'Villainess', 'Virtual Reality']

const addTag = () => {
  const tag = newTag.value.trim()
  if (tag && !form.value.tags.includes(tag)) {
    form.value.tags.push(tag)
  }
  newTag.value = ''
}

const removeTag = (index) => {
  form.value.tags.splice(index, 1)
}

const saveNovel = async () => {
  if (!form.value.title) {
    alert("Title is required!")
    return
  }
  saving.value = true
  
  const generatedSlug = form.value.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.random().toString(36).substr(2, 6)

  const { data, error } = await supabase
    .from('novels')
    .insert([
      {
         title: form.value.title,
         slug: generatedSlug,
         synopsis: form.value.synopsis,
         format: form.value.format,
         genres: form.value.genres,
         themes: form.value.themes,
         tags: form.value.tags
      }
    ])
    .select()

  saving.value = false
  
  if (error) {
    console.error('Error creating novel:', error)
    alert('Failed to save novel. Check console.')
  } else {
    if (data && data[0]) {
       router.push({ name: 'NovelDetail', params: { slug: generatedSlug }})
    } else {
       router.push({ name: 'Home' })
    }
  }
}
</script>

<style scoped>
.tag-label.selected {
  background: var(--primary);
  border-color: var(--primary);
  color: #111113;
}
</style>
