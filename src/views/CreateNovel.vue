<template>
  <div class="create-choose">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
      <h1 class="title" style="font-size: 2rem;">Create a New Novel</h1>
      <router-link to="/" class="btn btn-secondary">Back</router-link>
    </div>

    <div class="grid grid-cols-2">
      <!-- Option 1: Brainstorm with INA -->
      <router-link to="/create/brainstorm" class="card option-card">
        <div class="option-icon">✦</div>
        <h3>Brainstorm with INA</h3>
        <p style="color: var(--text-muted); margin-top: 0.5rem; font-size: 0.9rem;">
          Chat with INA about your story idea. She'll ask questions, help shape your concept, then automatically set up the novel with all characters, lore, and world-building.
        </p>
        <span class="option-tag">Recommended</span>
      </router-link>

      <!-- Option 2: Manual -->
      <router-link to="/create/manual" class="card option-card">
        <div class="option-icon" style="opacity: 0.6;">✎</div>
        <h3>Create Manually</h3>
        <p style="color: var(--text-muted); margin-top: 0.5rem; font-size: 0.9rem;">
          Set up your novel yourself — fill in the title, synopsis, genres, themes, tags, and format. You can always add lorebook entries later.
        </p>
        <span class="option-tag manual">Full Control</span>
      </router-link>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
.option-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 3rem 2rem;
  cursor: pointer;
  text-decoration: none;
  color: inherit;
}

.option-card:hover {
  border-color: var(--primary);
}

.option-icon {
  font-size: 2.5rem;
  color: var(--primary);
  margin-bottom: 1rem;
}

.option-tag {
  margin-top: 1rem;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  background: rgba(200, 165, 90, 0.12);
  color: var(--primary);
  border: 1px solid rgba(200, 165, 90, 0.2);
}

.option-tag.manual {
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-muted);
  border-color: var(--border);
}
</style>
