<script setup>
import { ref, onMounted } from 'vue'
import PoopButton from '../components/PoopButton.vue'
import StatusPicker from '../components/StatusPicker.vue'
import {
  getCurrentUser,
  getProfile,
  recordPoop,
  getPoopStats,
  checkAndUnlockAchievements
} from '../lib/supabase'

const user = ref(null)
const profile = ref(null)
const stats = ref(null)
const showPicker = ref(false)
const showSuccess = ref(false)
const newAchievements = ref([])
const loading = ref(true)

onMounted(async () => {
  user.value = await getCurrentUser()
  if (user.value) {
    const { data } = await getProfile(user.value.id)
    profile.value = data

    const { data: statsData } = await getPoopStats(user.value.id)
    stats.value = statsData
  }
  loading.value = false
})

function handleButtonClick() {
  showPicker.value = true
}

async function handleSubmit(data) {
  showPicker.value = false

  const { error } = await recordPoop(
    user.value.id,
    data.shape,
    data.duration,
    data.satisfaction,
    data.note
  )

  if (!error) {
    showSuccess.value = true

    // Check for new achievements
    const achievements = await checkAndUnlockAchievements(user.value.id)
    if (achievements.length > 0) {
      newAchievements.value = achievements
    }

    // Refresh stats
    const { data: statsData } = await getPoopStats(user.value.id)
    stats.value = statsData

    setTimeout(() => {
      showSuccess.value = false
      newAchievements.value = []
    }, 3000)
  }
}

function handleCancel() {
  showPicker.value = false
}
</script>

<template>
  <div class="container page-content">
    <div v-if="loading" class="loading">💩</div>

    <template v-else>
      <div class="home-header">
        <h1>💩 便便追踪器</h1>
        <p v-if="profile">你好，{{ profile.nickname }} {{ profile.avatar_emoji }}</p>
      </div>

      <div class="button-container">
        <PoopButton @click="handleButtonClick" />
      </div>

      <div v-if="stats" class="stats-card card">
        <h3>📊 你的数据</h3>
        <div class="stats-grid">
          <div class="stat-item">
            <span class="stat-value">{{ stats.total }}</span>
            <span class="stat-label">总次数</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ stats.thisWeek }}</span>
            <span class="stat-label">本周</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ stats.avgSatisfaction }}</span>
            <span class="stat-label">平均满意度</span>
          </div>
        </div>
      </div>

      <div class="tips-card card">
        <h3>💡 今日提示</h3>
        <p>多喝水、多运动，保持肠道健康！</p>
      </div>
    </template>

    <!-- Status Picker Modal -->
    <Teleport to="body">
      <div v-if="showPicker" class="modal-overlay" @click="handleCancel">
        <StatusPicker
          @submit="handleSubmit"
          @cancel="handleCancel"
          @click.stop
        />
      </div>
    </Teleport>

    <!-- Success Toast -->
    <Teleport to="body">
      <div v-if="showSuccess" class="success-toast">
        <div class="success-emoji">🎉</div>
        <div class="success-text">记录成功！</div>
        <div v-if="newAchievements.length > 0" class="new-achievements">
          <div v-for="a in newAchievements" :key="a.id" class="achievement-unlock">
            🎖️ 解锁成就: {{ a.name }}
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.home-header {
  text-align: center;
  margin-bottom: 32px;
  padding-top: 20px;
}

.home-header h1 {
  font-size: 28px;
  color: #5d4037;
  margin-bottom: 8px;
}

.home-header p {
  color: #8d6e63;
  font-size: 16px;
}

.button-container {
  display: flex;
  justify-content: center;
  margin: 40px 0;
}

.stats-card h3,
.tips-card h3 {
  font-size: 18px;
  margin-bottom: 16px;
  color: #5d4037;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 28px;
  font-weight: 700;
  color: #8B4513;
}

.stat-label {
  font-size: 12px;
  color: #8d6e63;
}

.tips-card p {
  color: #666;
  line-height: 1.6;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 199;
}

.success-toast {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  padding: 32px 48px;
  border-radius: 20px;
  text-align: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  z-index: 300;
  animation: popIn 0.3s ease-out;
}

@keyframes popIn {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.8);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

.success-emoji {
  font-size: 64px;
  margin-bottom: 16px;
}

.success-text {
  font-size: 24px;
  font-weight: 600;
  color: #5d4037;
}

.new-achievements {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

.achievement-unlock {
  color: #8B4513;
  font-weight: 600;
  margin-top: 8px;
}
</style>
