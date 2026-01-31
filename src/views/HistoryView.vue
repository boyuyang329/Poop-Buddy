<script setup>
import { ref, onMounted, computed } from 'vue'
import { getCurrentUser, getPoopHistory } from '../lib/supabase'

const records = ref([])
const loading = ref(true)

const shapeEmojis = {
  banana: '🍌',
  grape: '🍇',
  perfect: '🥖',
  flood: '💧'
}

const durationLabels = {
  flash: '⚡ 闪电',
  normal: '🚶 正常',
  marathon: '🏃 马拉松'
}

onMounted(async () => {
  const user = await getCurrentUser()
  if (user) {
    const { data } = await getPoopHistory(user.id)
    records.value = data || []
  }
  loading.value = false
})

function formatDate(dateStr) {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now - date
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) {
    return `今天 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
  } else if (days === 1) {
    return `昨天 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
  } else if (days < 7) {
    return `${days}天前`
  } else {
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
  }
}

function getSatisfactionEmoji(level) {
  const emojis = ['😫', '😕', '😐', '😊', '🤩']
  return emojis[level - 1] || '😐'
}

const groupedRecords = computed(() => {
  const groups = {}
  records.value.forEach(record => {
    const date = new Date(record.created_at).toLocaleDateString('zh-CN')
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(record)
  })
  return groups
})
</script>

<template>
  <div class="container page-content">
    <h1 class="page-title">📋 历史记录</h1>

    <div v-if="loading" class="loading">💩</div>

    <template v-else>
      <div v-if="records.length === 0" class="empty-state">
        <div class="empty-emoji">📭</div>
        <p>还没有记录</p>
        <p class="empty-hint">去打卡页面记录你的第一次吧！</p>
      </div>

      <div v-else>
        <div v-for="(items, date) in groupedRecords" :key="date" class="date-group">
          <div class="date-header">{{ date }}</div>

          <div
            v-for="record in items"
            :key="record.id"
            class="record-card card"
          >
            <div class="record-header">
              <span class="record-shape">{{ shapeEmojis[record.shape] || '💩' }}</span>
              <span class="record-time">{{ formatDate(record.created_at) }}</span>
            </div>

            <div class="record-details">
              <span class="record-tag">{{ durationLabels[record.duration] }}</span>
              <span class="record-satisfaction">
                {{ getSatisfactionEmoji(record.satisfaction) }} {{ record.satisfaction }}/5
              </span>
            </div>

            <p v-if="record.note" class="record-note">{{ record.note }}</p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-emoji {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-state p {
  color: #8d6e63;
  font-size: 18px;
}

.empty-hint {
  font-size: 14px !important;
  margin-top: 8px;
}

.date-group {
  margin-bottom: 24px;
}

.date-header {
  font-size: 14px;
  font-weight: 600;
  color: #8d6e63;
  margin-bottom: 12px;
  padding-left: 4px;
}

.record-card {
  padding: 16px;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.record-shape {
  font-size: 32px;
}

.record-time {
  font-size: 14px;
  color: #9e9e9e;
}

.record-details {
  display: flex;
  gap: 12px;
  align-items: center;
}

.record-tag {
  background: #fff8f0;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 14px;
  color: #8B4513;
}

.record-satisfaction {
  font-size: 14px;
  color: #666;
}

.record-note {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}
</style>
