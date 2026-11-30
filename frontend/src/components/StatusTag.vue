<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: "neutral" | "info" | "success" | "warning" | "danger";
  }>(),
  { tone: "info" },
);
</script>
<template>
  <span class="tag" :class="`tag--${tone}`"><slot /></span>
</template>
