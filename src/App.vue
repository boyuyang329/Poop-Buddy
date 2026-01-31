<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase, getCurrentUser } from './lib/supabase'

const route = useRoute()
const router = useRouter()
const user = ref(null)
const loading = ref(true)

onMounted(async () => {
  user.value = await getCurrentUser()
  loading.value = false

  // Listen for auth changes
  supabase.auth.onAuthStateChange((event, session) => {
    user.value = session?.user || null
    if (event === 'SIGNED_OUT') {
      router.push('/login')
    }
  })
})

const navItems = [
  { path: '/', icon: '🏠', label: '打卡' },
  { path: '/history', icon: '📋', label: '历史' },
  { path: '/leaderboard', icon: '🏆', label: '排行' },
  { path: '/profile', icon: '👤', label: '我的' }
]
</script>

<template>
  <div v-if="loading" class="loading">💩</div>
  <template v-else>
    <router-view />

    <nav v-if="user" class="nav-bar">
      <router-link
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="nav-item"
        :class="{ active: route.path === item.path }"
      >
        <span>{{ item.icon }}</span>
        {{ item.label }}
      </router-link>
    </nav>
  </template>
</template>
