<template>
  <div
    class="iglesia-card"
    :class="{ 'iglesia-card--visitada': iglesia.visitada }"
    role="button"
    tabindex="0"
    @click="$emit('select', iglesia)"
    @keydown.enter="$emit('select', iglesia)"
    @keydown.space.prevent="$emit('select', iglesia)"
  >
    <div class="iglesia-card-accent"></div>

    <img
      v-if="imageUrl"
      :src="imageUrl"
      class="iglesia-thumb"
      loading="lazy"
      alt=""
    />
    <div v-else class="iglesia-thumb iglesia-thumb-placeholder">
      <span class="pi pi-map-marker"></span>
    </div>

    <div class="iglesia-info">
      <p class="iglesia-nombre">{{ iglesia.nombre }}</p>
      <p v-if="iglesia.direccion" class="iglesia-dir">
        <span class="pi pi-map-marker"></span>
        {{ iglesia.direccion }}
      </p>
    </div>

    <div class="iglesia-estado-col">
      <span class="estado-badge" :class="iglesia.visitada ? 'badge--ok' : 'badge--pend'">
        <span class="pi" :class="iglesia.visitada ? 'pi-check' : 'pi-clock'"></span>
      </span>
      <span class="pi pi-angle-right chevron"></span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useIglesiasStore } from '@/stores/iglesias'

const props = defineProps({
  iglesia: { type: Object, required: true },
})

defineEmits(['select'])

const iglesiaStore = useIglesiasStore()
const imageUrl = computed(() => iglesiaStore.getImageUrl(props.iglesia, true))
</script>

<style scoped>
.iglesia-card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-md);
  padding: 0.75rem;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: transform 0.15s, box-shadow 0.15s;
}

.iglesia-card:active {
  transform: scale(0.985);
  box-shadow: none;
}

.iglesia-card:focus-visible {
  outline: 2px solid var(--c-primary);
  outline-offset: 2px;
}

.iglesia-card-accent {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--c-border-strong);
  border-radius: 0 2px 2px 0;
}

.iglesia-card--visitada .iglesia-card-accent {
  background: var(--c-green);
}

.iglesia-thumb {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-sm);
  object-fit: cover;
  flex-shrink: 0;
}

.iglesia-thumb-placeholder {
  background: var(--c-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--c-border-strong);
  font-size: 1.3rem;
  border: 1px solid var(--c-border);
}

.iglesia-info {
  flex: 1;
  min-width: 0;
}

.iglesia-nombre {
  font-weight: 700;
  font-size: 0.9rem;
  color: var(--c-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.iglesia-dir {
  font-size: 0.72rem;
  color: var(--c-text-light);
  margin-top: 0.25rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.iglesia-dir .pi {
  font-size: 0.65rem;
  flex-shrink: 0;
}

.iglesia-estado-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.estado-badge {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.badge--ok {
  background: var(--c-green-alpha);
  color: var(--c-green);
}

.badge--pend {
  background: var(--c-border);
  color: var(--c-text-light);
}

.estado-badge .pi {
  font-size: 0.75rem;
}

.chevron {
  font-size: 0.8rem;
  color: var(--c-border-strong);
}
</style>
