<template>
  <div class="settings">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
      <h1 class="title" style="font-size: 2rem;">Settings</h1>
      <router-link to="/" class="btn btn-secondary">Back</router-link>
    </div>

    <div class="glass-panel">
      <div class="form-group">
        <label>OpenRouter API Key</label>
        <input 
          type="password" 
          v-model="apiKey" 
          class="form-control" 
          placeholder="sk-or-v1-..."
        />
        <p style="color: var(--text-muted); font-size: 0.8rem; margin-top: 0.5rem;">
          Your key is stored only in your browser's local storage. If empty, it uses the default key from .env.
        </p>
      </div>

      <div class="form-group">
        <label>Preferred AI Model</label>
        <input 
          type="text" 
          v-model="selectedModel" 
          class="form-control" 
          placeholder="e.g. anthropic/claude-3-haiku"
        />
        <p style="color: var(--text-muted); font-size: 0.8rem; margin-top: 0.5rem;">
          Enter the OpenRouter model ID (e.g. <code>mistralai/mistral-7b-instruct</code>). INA will use this model for brainstorming and writing chapters.
        </p>
      </div>

      <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--border); text-align: right; display: flex; justify-content: space-between; align-items: center;">
        <span v-if="saved" style="color: var(--accent); font-size: 0.9rem;">✓ Settings saved to browser!</span>
        <span v-else></span>
        <button @click="saveSettings" class="btn btn-primary">Save Settings</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const apiKey = ref('')
const selectedModel = ref('anthropic/claude-3.5-sonnet')
const saved = ref(false)

onMounted(() => {
  apiKey.value = localStorage.getItem('inastories_openrouter_key') || ''
  selectedModel.value = localStorage.getItem('inastories_openrouter_model') || 'anthropic/claude-3.5-sonnet'
})

const saveSettings = () => {
  localStorage.setItem('inastories_openrouter_key', apiKey.value)
  localStorage.setItem('inastories_openrouter_model', selectedModel.value)
  
  saved.value = true
  setTimeout(() => {
    saved.value = false
  }, 3000)
}
</script>
