<template>
  <div class="app-container">
    <header>
      <router-link to="/" class="nav-brand">
        <svg style="width:2rem;height:2rem;margin-right:0.5rem;color:var(--primary)" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
        InaStories
      </router-link>
      <nav style="display: flex; gap: 1rem; align-items: center;">
        <router-link to="/chats" class="btn btn-secondary" style="padding: 0.5rem 1rem;">
          💬 Chat History
        </router-link>
        <router-link to="/settings" class="btn btn-secondary" style="padding: 0.5rem 1rem;">
          ⚙ Settings
        </router-link>
        <router-link to="/create" class="btn btn-primary">
          + New Novel
        </router-link>
      </nav>
    </header>
    <main>
      <router-view />
    </main>
  </div>
</template>

<script setup>
</script>

<style scoped>
.nav-brand {
  text-decoration: none;
}
</style>
