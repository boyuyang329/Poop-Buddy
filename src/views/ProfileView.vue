<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  getCurrentUser,
  getProfile,
  updateProfile,
  getPoopStats,
  getUserAchievements,
  getGroupInfo,
  createGroup,
  joinGroup,
  signOut
} from '../lib/supabase'

const router = useRouter()

const user = ref(null)
const profile = ref(null)
const stats = ref(null)
const achievements = ref([])
const group = ref(null)
const loading = ref(true)

const showEditProfile = ref(false)
const editNickname = ref('')
const editAvatar = ref('')

const showGroupModal = ref(false)
const groupMode = ref('join')
const newGroupName = ref('')
const inviteCode = ref('')
const groupError = ref('')

const avatarOptions = ['💩', '🦄', '🐻', '🐰', '🦊', '🐼', '🐨', '🐸', '🐱', '🐶', '🐵', '🦁']

onMounted(async () => {
  user.value = await getCurrentUser()
  if (user.value) {
    await loadProfileData()
  }
  loading.value = false
})

async function loadProfileData() {
  const { data: profileData } = await getProfile(user.value.id)
  profile.value = profileData
  editNickname.value = profileData?.nickname || ''
  editAvatar.value = profileData?.avatar_emoji || '💩'

  const { data: statsData } = await getPoopStats(user.value.id)
  stats.value = statsData

  const { data: achievementsData } = await getUserAchievements(user.value.id)
  achievements.value = achievementsData || []

  if (profileData?.group_id) {
    const { data: groupData } = await getGroupInfo(profileData.group_id)
    group.value = groupData
  }
}

async function saveProfile() {
  await updateProfile(user.value.id, {
    nickname: editNickname.value,
    avatar_emoji: editAvatar.value
  })
  profile.value.nickname = editNickname.value
  profile.value.avatar_emoji = editAvatar.value
  showEditProfile.value = false
}

async function handleCreateGroup() {
  if (!newGroupName.value.trim()) {
    groupError.value = '请输入小组名称'
    return
  }

  const { data, error } = await createGroup(newGroupName.value)
  if (error) {
    groupError.value = error.message
    return
  }

  await joinGroup(user.value.id, data.invite_code)
  group.value = data
  showGroupModal.value = false
  newGroupName.value = ''
}

async function handleJoinGroup() {
  if (!inviteCode.value.trim()) {
    groupError.value = '请输入邀请码'
    return
  }

  const { data, error } = await joinGroup(user.value.id, inviteCode.value)
  if (error) {
    groupError.value = error.message
    return
  }

  await loadProfileData()
  showGroupModal.value = false
  inviteCode.value = ''
}

async function handleSignOut() {
  await signOut()
  router.push('/login')
}

function openGroupModal(mode) {
  groupMode.value = mode
  groupError.value = ''
  showGroupModal.value = true
}
</script>

<template>
  <div class="container page-content">
    <h1 class="page-title">👤 我的</h1>

    <div v-if="loading" class="loading">💩</div>

    <template v-else>
      <!-- Profile Card -->
      <div class="profile-card card">
        <div class="profile-header">
          <div class="profile-avatar">{{ profile?.avatar_emoji || '💩' }}</div>
          <div class="profile-info">
            <h2>{{ profile?.nickname || '匿名用户' }}</h2>
            <p>{{ user?.email }}</p>
          </div>
          <button class="edit-btn" @click="showEditProfile = true">✏️</button>
        </div>
      </div>

      <!-- Stats Card -->
      <div v-if="stats" class="stats-card card">
        <h3>📊 统计数据</h3>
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

      <!-- Group Card -->
      <div class="group-card card">
        <h3>👥 小组</h3>
        <div v-if="group" class="group-info">
          <p class="group-name">{{ group.name }}</p>
          <p class="invite-code">邀请码: <strong>{{ group.invite_code }}</strong></p>
        </div>
        <div v-else class="group-actions">
          <button class="btn btn-primary" @click="openGroupModal('create')">
            创建小组
          </button>
          <button class="btn btn-secondary" @click="openGroupModal('join')">
            加入小组
          </button>
        </div>
      </div>

      <!-- Achievements Card -->
      <div class="achievements-card card">
        <h3>🎖️ 成就 ({{ achievements.length }})</h3>
        <div v-if="achievements.length === 0" class="empty-achievements">
          <p>还没有解锁任何成就</p>
          <p class="hint">继续打卡解锁更多成就！</p>
        </div>
        <div v-else class="achievements-grid">
          <div
            v-for="a in achievements"
            :key="a.id"
            class="achievement-item"
          >
            <span class="achievement-icon">🏆</span>
            <span class="achievement-name">{{ a.name }}</span>
          </div>
        </div>
      </div>

      <!-- Logout -->
      <button class="btn btn-secondary btn-block mt-4" @click="handleSignOut">
        退出登录
      </button>
    </template>

    <!-- Edit Profile Modal -->
    <Teleport to="body">
      <div v-if="showEditProfile" class="modal-overlay" @click="showEditProfile = false">
        <div class="modal-content card" @click.stop>
          <h3>编辑资料</h3>

          <div class="form-group">
            <label class="form-label">昵称</label>
            <input v-model="editNickname" class="input" placeholder="你的昵称" />
          </div>

          <div class="form-group">
            <label class="form-label">头像</label>
            <div class="avatar-picker">
              <button
                v-for="emoji in avatarOptions"
                :key="emoji"
                class="avatar-option"
                :class="{ selected: editAvatar === emoji }"
                @click="editAvatar = emoji"
              >
                {{ emoji }}
              </button>
            </div>
          </div>

          <div class="modal-actions">
            <button class="btn btn-secondary" @click="showEditProfile = false">取消</button>
            <button class="btn btn-primary" @click="saveProfile">保存</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Group Modal -->
    <Teleport to="body">
      <div v-if="showGroupModal" class="modal-overlay" @click="showGroupModal = false">
        <div class="modal-content card" @click.stop>
          <h3>{{ groupMode === 'create' ? '创建小组' : '加入小组' }}</h3>

          <div v-if="groupMode === 'create'" class="form-group">
            <label class="form-label">小组名称</label>
            <input v-model="newGroupName" class="input" placeholder="给小组起个名字" />
          </div>

          <div v-else class="form-group">
            <label class="form-label">邀请码</label>
            <input
              v-model="inviteCode"
              class="input"
              placeholder="输入6位邀请码"
              maxlength="6"
            />
          </div>

          <div v-if="groupError" class="error-message">{{ groupError }}</div>

          <div class="modal-actions">
            <button class="btn btn-secondary" @click="showGroupModal = false">取消</button>
            <button
              class="btn btn-primary"
              @click="groupMode === 'create' ? handleCreateGroup() : handleJoinGroup()"
            >
              {{ groupMode === 'create' ? '创建' : '加入' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.profile-card {
  margin-bottom: 16px;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.profile-avatar {
  font-size: 48px;
  width: 70px;
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff8f0;
  border-radius: 50%;
}

.profile-info {
  flex: 1;
}

.profile-info h2 {
  font-size: 20px;
  color: #5d4037;
  margin-bottom: 4px;
}

.profile-info p {
  font-size: 14px;
  color: #8d6e63;
}

.edit-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: #f5f5f5;
  border-radius: 50%;
  font-size: 18px;
  cursor: pointer;
}

.stats-card h3,
.group-card h3,
.achievements-card h3 {
  font-size: 16px;
  color: #5d4037;
  margin-bottom: 16px;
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
  font-size: 24px;
  font-weight: 700;
  color: #8B4513;
}

.stat-label {
  font-size: 12px;
  color: #8d6e63;
}

.group-info {
  text-align: center;
}

.group-name {
  font-size: 18px;
  font-weight: 600;
  color: #5d4037;
  margin-bottom: 8px;
}

.invite-code {
  color: #8d6e63;
}

.invite-code strong {
  color: #8B4513;
  font-family: monospace;
  font-size: 18px;
}

.group-actions {
  display: flex;
  gap: 12px;
}

.group-actions .btn {
  flex: 1;
}

.empty-achievements {
  text-align: center;
  padding: 20px;
  color: #8d6e63;
}

.empty-achievements .hint {
  font-size: 12px;
  margin-top: 8px;
}

.achievements-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.achievement-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: #fff8f0;
  border-radius: 12px;
}

.achievement-icon {
  font-size: 24px;
}

.achievement-name {
  font-size: 14px;
  font-weight: 600;
  color: #5d4037;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: 20px;
}

.modal-content {
  width: 100%;
  max-width: 400px;
  animation: fadeIn 0.2s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.modal-content h3 {
  font-size: 20px;
  color: #5d4037;
  margin-bottom: 20px;
}

.avatar-picker {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;
}

.avatar-option {
  width: 100%;
  aspect-ratio: 1;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  background: white;
  font-size: 24px;
  cursor: pointer;
  transition: all 0.2s;
}

.avatar-option:hover {
  border-color: #8B4513;
}

.avatar-option.selected {
  border-color: #8B4513;
  background: #fff8f0;
}

.modal-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.modal-actions .btn {
  flex: 1;
}

.error-message {
  background: #ffebee;
  color: #c62828;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 16px;
  font-size: 14px;
}
</style>
