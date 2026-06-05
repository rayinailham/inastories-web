<template>
  <div class="settings">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
      <div>
        <h1 class="title" style="font-size: 2rem;">Settings</h1>
        <p style="color: var(--text-muted); font-size: 0.9rem;">Configure your AI models and API keys.</p>
      </div>
      <router-link to="/" class="btn btn-secondary">Back</router-link>
    </div>

    <div class="glass-panel" style="max-width: 600px;">
      <h3 style="margin-bottom: 1rem; border-bottom: 1px solid var(--border); padding-bottom: 0.5rem;">OpenRouter Configuration</h3>
      
      <div v-if="successMsg" class="alert-success" style="margin-bottom: 1rem; padding: 0.75rem; background: rgba(50, 200, 100, 0.1); border: 1px solid rgba(50, 200, 100, 0.2); border-radius: 6px; color: #4ade80;">
        {{ successMsg }}
      </div>

      <div class="form-group">
        <label>API Key</label>
        <input type="password" v-model="form.apiKey" class="form-control" placeholder="sk-or-v1-..." />
        <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.25rem;">Your OpenRouter API Key. If left blank, it will fall back to the generic .env configuration.</p>
      </div>

      <div class="form-group">
        <label>Default Model</label>
        <input type="text" v-model="form.model" class="form-control" placeholder="anthropic/claude-3.5-sonnet:beta" />
        <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.25rem;">For example: anthropic/claude-sonnet-4 or google/gemini-pro. Used for brainstorming and generation.</p>
      </div>

      <div style="margin-top: 2rem; border-top: 1px solid var(--border); padding-top: 1.5rem; text-align: right;">
        <button @click="saveSettings" class="btn btn-primary">Save Settings</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const form = ref({
  apiKey: '',
  model: ''
})

const successMsg = ref('')

onMounted(() => {
  form.value.apiKey = localStorage.getItem('inastories_openrouter_key') || ''
  form.value.model = localStorage.getItem('inastories_openrouter_model') || ''
})

const saveSettings = () => {
  if (form.value.apiKey.trim()) {
    localStorage.setItem('inastories_openrouter_key', form.value.apiKey.trim())
  } else {
    localStorage.removeItem('inastories_openrouter_key')
  }

  if (form.value.model.trim()) {
    localStorage.setItem('inastories_openrouter_model', form.value.model.trim())
  } else {
    localStorage.removeItem('inastories_openrouter_model')
  }

  successMsg.value = 'Settings saved successfully!'
  setTimeout(() => {
    successMsg.value = ''
  }, 3000)
}
</script>

<style scoped>
.form-group {
  margin-bottom: 1.5rem;
}
</style>
