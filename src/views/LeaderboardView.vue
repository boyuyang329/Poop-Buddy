<script setup>
import { ref, onMounted } from 'vue'
import { getCurrentUser, getProfile, getLeaderboard } from '../lib/supabase'

const leaderboard = ref([])
const loading = ref(true)
const period = ref('week')
const currentUserId = ref(null)

async function loadLeaderboard() {
  loading.value = true
  const user = await getCurrentUser()
  currentUserId.value = user?.id

  let groupId = null
  if (user) {
    const { data: profile } = await getProfile(user.id)
    groupId = profile?.group_id
  }

  const { data } = await getLeaderboard(groupId, period.value)
  leaderboard.value = data || []
  loading.value = false
}

onMounted(loadLeaderboard)

function changePeriod(newPeriod) {
  period.value = newPeriod
  loadLeaderboard()
}

function getRankEmoji(index) {
  if (index === 0) return '🥇'
  if (index === 1) return '🥈'
  if (index === 2) return '🥉'
  return `${index + 1}`
}

function getRankClass(index) {
  if (index === 0) return 'rank-gold'
  if (index === 1) return 'rank-silver'
  if (index === 2) return 'rank-bronze'
  return ''
}
</script>

<template>
  <div class="container page-content">
    <h1 class="page-title">🏆 排行榜</h1>

    <div class="period-tabs">
      <button
        class="period-tab"
        :class="{ active: period === 'week' }"
        @click="changePeriod('week')"
      >
        本周
      </button>
      <button
        class="period-tab"
        :class="{ active: period === 'month' }"
        @click="changePeriod('month')"
      >
        本月
      </button>
      <button
        class="period-tab"
        :class="{ active: period === 'all' }"
        @click="changePeriod('all')"
      >
        总榜
      </button>
    </div>

    <div v-if="loading" class="loading">💩</div>

    <template v-else>
      <div v-if="leaderboard.length === 0" class="empty-state">
        <div class="empty-emoji">🏜️</div>
        <p>还没有人上榜</p>
        <p class="empty-hint">快去打卡成为第一名！</p>
      </div>

      <div v-else class="leaderboard-list">
        <div
          v-for="(item, index) in leaderboard"
          :key="item.user_id"
          class="leaderboard-item card"
          :class="[getRankClass(index), { 'is-me': item.user_id === currentUserId }]"
        >
          <div class="rank">{{ getRankEmoji(index) }}</div>
          <div class="user-info">
            <span class="user-avatar">{{ item.avatar_emoji }}</span>
            <span class="user-name">
              {{ item.nickname }}
              <span v-if="item.user_id === currentUserId" class="me-tag">我</span>
            </span>
          </div>
          <div class="user-count">
            <span class="count-value">{{ item.count }}</span>
            <span class="count-label">次</span>
          </div>
        </div>
      </div>

      <div class="leaderboard-footer card">
        <h3>🎖️ 特别奖项</h3>
        <div class="awards">
          <div class="award-item">
            <span class="award-emoji">🌅</span>
            <span class="award-name">早起鸟</span>
            <span class="award-desc">5-8点打卡最多</span>
          </div>
          <div class="award-item">
            <span class="award-emoji">🌙</span>
            <span class="award-name">夜猫子</span>
            <span class="award-desc">23-5点打卡最多</span>
          </div>
          <div class="award-item">
            <span class="award-emoji">⚡</span>
            <span class="award-name">闪电侠</span>
            <span class="award-desc">闪电模式最多</span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.period-tabs {
  display: flex;
  background: white;
  border-radius: 12px;
  padding: 4px;
  margin-bottom: 20px;
}

.period-tab {
  flex: 1;
  padding: 10px;
  border: none;
  background: transparent;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #8d6e63;
  cursor: pointer;
  transition: all 0.2s;
}

.period-tab.active {
  background: #8B4513;
  color: white;
}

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

.leaderboard-list {
  margin-bottom: 20px;
}

.leaderboard-item {
  display: flex;
  align-items: center;
  padding: 16px;
  margin-bottom: 12px;
  transition: transform 0.2s;
}

.leaderboard-item.is-me {
  border: 2px solid #8B4513;
}

.leaderboard-item.rank-gold {
  background: linear-gradient(135deg, #fff9e6 0%, #fff3cc 100%);
}

.leaderboard-item.rank-silver {
  background: linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%);
}

.leaderboard-item.rank-bronze {
  background: linear-gradient(135deg, #fff5f0 0%, #ffe8dd 100%);
}

.rank {
  font-size: 24px;
  width: 40px;
  text-align: center;
}

.user-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  font-size: 32px;
}

.user-name {
  font-weight: 600;
  color: #5d4037;
}

.me-tag {
  background: #8B4513;
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
  margin-left: 8px;
}

.user-count {
  text-align: right;
}

.count-value {
  font-size: 24px;
  font-weight: 700;
  color: #8B4513;
}

.count-label {
  font-size: 12px;
  color: #8d6e63;
  margin-left: 4px;
}

.leaderboard-footer h3 {
  margin-bottom: 16px;
  color: #5d4037;
}

.awards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.award-item {
  text-align: center;
  padding: 12px 8px;
  background: #fff8f0;
  border-radius: 12px;
}

.award-emoji {
  display: block;
  font-size: 28px;
  margin-bottom: 8px;
}

.award-name {
  display: block;
  font-weight: 600;
  color: #5d4037;
  font-size: 14px;
  margin-bottom: 4px;
}

.award-desc {
  display: block;
  font-size: 10px;
  color: #8d6e63;
}
</style>
