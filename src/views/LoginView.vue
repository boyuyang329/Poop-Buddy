<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { signIn, signUp } from '../lib/supabase'

const router = useRouter()

const isLogin = ref(true)
const email = ref('')
const password = ref('')
const nickname = ref('')
const loading = ref(false)
const error = ref('')

async function handleSubmit() {
  error.value = ''
  loading.value = true

  try {
    if (isLogin.value) {
      const { error: err } = await signIn(email.value, password.value)
      if (err) throw err
    } else {
      const { error: err } = await signUp(email.value, password.value, nickname.value)
      if (err) throw err
    }
    router.push('/')
  } catch (e) {
    console.error('Auth error:', e)
    error.value = e.message || '操作失败，请重试'
  } finally {
    loading.value = false
  }
}

function toggleMode() {
  isLogin.value = !isLogin.value
  error.value = ''
}
</script>

<template>
  <div class="container">
    <div class="login-page">
      <div class="login-header">
        <div class="login-logo">💩</div>
        <h1>便便追踪器</h1>
        <p>记录你的每一次</p>
      </div>

      <div class="card">
        <h2 class="text-center mb-4">{{ isLogin ? '登录' : '注册' }}</h2>

        <form @submit.prevent="handleSubmit">
          <div v-if="!isLogin" class="form-group">
            <label class="form-label">昵称</label>
            <input
              v-model="nickname"
              type="text"
              class="input"
              placeholder="给自己取个昵称"
            />
          </div>

          <div class="form-group">
            <label class="form-label">邮箱</label>
            <input
              v-model="email"
              type="email"
              class="input"
              placeholder="your@email.com"
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label">密码</label>
            <input
              v-model="password"
              type="password"
              class="input"
              placeholder="至少6位"
              minlength="6"
              required
            />
          </div>

          <div v-if="error" class="error-message">
            {{ error }}
          </div>

          <button
            type="submit"
            class="btn btn-primary btn-block"
            :disabled="loading"
          >
            {{ loading ? '处理中...' : (isLogin ? '登录' : '注册') }}
          </button>
        </form>

        <div class="toggle-mode">
          <span>{{ isLogin ? '没有账号？' : '已有账号？' }}</span>
          <button class="link-btn" @click="toggleMode">
            {{ isLogin ? '立即注册' : '去登录' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 40px 0;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-logo {
  font-size: 80px;
  margin-bottom: 16px;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.login-header h1 {
  font-size: 28px;
  color: #5d4037;
  margin-bottom: 8px;
}

.login-header p {
  color: #8d6e63;
  font-size: 16px;
}

.error-message {
  background: #ffebee;
  color: #c62828;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 16px;
  font-size: 14px;
}

.toggle-mode {
  text-align: center;
  margin-top: 20px;
  color: #666;
}

.link-btn {
  background: none;
  border: none;
  color: #8B4513;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  margin-left: 4px;
}

.link-btn:hover {
  text-decoration: underline;
}
</style>
