<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  steps: string[];
  current: number;
  label?: string;
}>();

const safeCurrent = computed(() =>
  Math.min(Math.max(props.current, 0), Math.max(props.steps.length - 1, 0)),
);
</script>
<template>
  <ol class="steps" :aria-label="label || '步骤'">
    <li
      v-for="(step, index) in steps"
      :key="step"
      :class="{
        'is-current': index === safeCurrent,
        'is-done': index < safeCurrent,
      }"
      :aria-current="index === safeCurrent ? 'step' : undefined"
    >
      <span class="step-index" aria-hidden="true">{{ index + 1 }}</span>
      <span class="step-label">{{ step }}</span>
    </li>
  </ol>
</template>
