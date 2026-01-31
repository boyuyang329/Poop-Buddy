<script setup>
import { ref, computed } from 'vue'

const emit = defineEmits(['submit', 'cancel'])

const shape = ref('')
const duration = ref('')
const satisfaction = ref(3)
const note = ref('')

const shapes = [
  { value: 'banana', emoji: '🍌', label: '香蕉型' },
  { value: 'grape', emoji: '🍇', label: '葡萄型' },
  { value: 'perfect', emoji: '🥖', label: '完美型' },
  { value: 'flood', emoji: '💧', label: '洪水型' },
  { value: 'peanut_butter', emoji: '🥜', label: '花生酱型' }
]

const durations = [
  { value: 'flash', emoji: '⚡', label: '闪电' },
  { value: 'normal', emoji: '🚶', label: '正常' },
  { value: 'marathon', emoji: '🏃', label: '马拉松' }
]

const satisfactionEmojis = ['😫', '😕', '😐', '😊', '🤩']

const canSubmit = computed(() => shape.value && duration.value)

function submit() {
  emit('submit', {
    shape: shape.value,
    duration: duration.value,
    satisfaction: satisfaction.value,
    note: note.value
  })
}

function cancel() {
  emit('cancel')
}
</script>

<template>
  <div class="status-picker">
    <div class="picker-header">
      <h3>记录详情</h3>
      <button class="close-btn" @click="cancel">✕</button>
    </div>

    <div class="picker-section">
      <label class="section-label">形状</label>
      <div class="option-grid">
        <button
          v-for="s in shapes"
          :key="s.value"
          class="option-btn"
          :class="{ selected: shape === s.value }"
          @click="shape = s.value"
        >
          <span class="option-emoji">{{ s.emoji }}</span>
          <span class="option-label">{{ s.label }}</span>
        </button>
      </div>
    </div>

    <div class="picker-section">
      <label class="section-label">时长</label>
      <div class="option-grid three-cols">
        <button
          v-for="d in durations"
          :key="d.value"
          class="option-btn"
          :class="{ selected: duration === d.value }"
          @click="duration = d.value"
        >
          <span class="option-emoji">{{ d.emoji }}</span>
          <span class="option-label">{{ d.label }}</span>
        </button>
      </div>
    </div>

    <div class="picker-section">
      <label class="section-label">满意度</label>
      <div class="satisfaction-picker">
        <button
          v-for="(emoji, index) in satisfactionEmojis"
          :key="index"
          class="satisfaction-btn"
          :class="{ selected: satisfaction === index + 1 }"
          @click="satisfaction = index + 1"
        >
          {{ emoji }}
        </button>
      </div>
      <div class="satisfaction-label">{{ satisfaction }} / 5 💩</div>
    </div>

    <div class="picker-section">
      <label class="section-label">备注（可选）</label>
      <textarea
        v-model="note"
        class="note-input"
        placeholder="今天感觉怎么样..."
        rows="2"
      ></textarea>
    </div>

    <div class="picker-actions">
      <button class="btn btn-secondary" @click="cancel">取消</button>
      <button
        class="btn btn-primary"
        :disabled="!canSubmit"
        @click="submit"
      >
        确认记录 💩
      </button>
    </div>
  </div>
</template>

<style scoped>
.status-picker {
  background: white;
  border-radius: 24px 24px 0 0;
  padding: 24px;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  max-height: 85vh;
  overflow-y: auto;
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.15);
  animation: slideUp 0.3s ease-out;
  z-index: 200;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.picker-header h3 {
  font-size: 20px;
  color: #5d4037;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: #f5f5f5;
  border-radius: 50%;
  font-size: 16px;
  cursor: pointer;
  color: #666;
}

.picker-section {
  margin-bottom: 20px;
}

.section-label {
  display: block;
  font-weight: 600;
  color: #5d4037;
  margin-bottom: 12px;
}

.option-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.option-grid.three-cols {
  grid-template-columns: repeat(3, 1fr);
}

.option-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 8px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.option-btn:hover {
  border-color: #8B4513;
}

.option-btn.selected {
  border-color: #8B4513;
  background: #fff8f0;
}

.option-emoji {
  font-size: 28px;
  margin-bottom: 4px;
}

.option-label {
  font-size: 12px;
  color: #666;
}

.satisfaction-picker {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.satisfaction-btn {
  flex: 1;
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  background: white;
  font-size: 28px;
  cursor: pointer;
  transition: all 0.2s;
}

.satisfaction-btn:hover {
  transform: scale(1.1);
}

.satisfaction-btn.selected {
  border-color: #8B4513;
  background: #fff8f0;
  transform: scale(1.1);
}

.satisfaction-label {
  text-align: center;
  margin-top: 8px;
  color: #8B4513;
  font-weight: 600;
}

.note-input {
  width: 100%;
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  font-size: 14px;
  resize: none;
  font-family: inherit;
}

.note-input:focus {
  outline: none;
  border-color: #8B4513;
}

.picker-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.picker-actions .btn {
  flex: 1;
}

.picker-actions .btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
