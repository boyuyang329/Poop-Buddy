<script setup>
import { ref } from 'vue'

const emit = defineEmits(['click'])
const isPressed = ref(false)
const isAnimating = ref(false)

function handleClick() {
  isPressed.value = true
  isAnimating.value = true

  setTimeout(() => {
    isPressed.value = false
  }, 150)

  setTimeout(() => {
    isAnimating.value = false
    emit('click')
  }, 300)
}
</script>

<template>
  <button
    class="poop-button"
    :class="{ pressed: isPressed, animating: isAnimating }"
    @click="handleClick"
  >
    <span class="poop-emoji">💩</span>
    <span class="poop-text">记录一下</span>
  </button>
</template>

<style scoped>
.poop-button {
  width: 200px;
  height: 200px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(145deg, #8B4513, #654321);
  box-shadow:
    0 10px 30px rgba(139, 69, 19, 0.4),
    inset 0 -5px 20px rgba(0, 0, 0, 0.2),
    inset 0 5px 20px rgba(255, 255, 255, 0.1);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.poop-button::before {
  content: '';
  position: absolute;
  top: 10%;
  left: 15%;
  width: 30%;
  height: 20%;
  background: radial-gradient(ellipse, rgba(255,255,255,0.3) 0%, transparent 70%);
  border-radius: 50%;
}

.poop-button:hover {
  transform: scale(1.05);
  box-shadow:
    0 15px 40px rgba(139, 69, 19, 0.5),
    inset 0 -5px 20px rgba(0, 0, 0, 0.2),
    inset 0 5px 20px rgba(255, 255, 255, 0.1);
}

.poop-button.pressed {
  transform: scale(0.95);
  box-shadow:
    0 5px 15px rgba(139, 69, 19, 0.3),
    inset 0 5px 20px rgba(0, 0, 0, 0.3);
}

.poop-button.animating .poop-emoji {
  animation: popUp 0.3s ease-out;
}

@keyframes popUp {
  0% { transform: scale(1); }
  50% { transform: scale(1.3); }
  100% { transform: scale(1); }
}

.poop-emoji {
  font-size: 64px;
  margin-bottom: 8px;
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
}

.poop-text {
  color: white;
  font-size: 18px;
  font-weight: 600;
  text-shadow: 0 2px 4px rgba(0,0,0,0.3);
}
</style>
