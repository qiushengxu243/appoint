<script setup lang="ts">
defineProps<{
  loading?: boolean;
  error?: string;
  empty?: boolean;
  emptyText?: string;
  emptyDescription?: string;
}>();
defineEmits<{ retry: [] }>();
</script>
<template>
  <div v-if="loading" class="state-panel" role="status" aria-live="polite">
    <progress class="loading-spinner" aria-label="正在加载"></progress>
    <p class="muted">正在加载，请稍候…</p>
  </div>
  <div v-else-if="error" class="notice error" role="alert">
    <p>{{ error }}</p>
    <button type="button" @click="$emit('retry')">重试</button>
  </div>
  <div v-else-if="empty" class="state-panel" role="status">
    <span class="state-icon" aria-hidden="true">＋</span>
    <h2>{{ emptyText || "暂无记录" }}</h2>
    <p v-if="emptyDescription" class="muted">{{ emptyDescription }}</p>
    <div v-if="$slots.empty" class="actions"><slot name="empty" /></div>
  </div>
  <slot v-else />
</template>
