<script setup lang="ts">
import { nextTick, ref, watch } from "vue";
import { confirmState, settleConfirm } from "../composables/useConfirm";

const state = confirmState();
const dialog = ref<HTMLDialogElement | null>(null);
const cancelButton = ref<HTMLButtonElement | null>(null);

watch(
  () => state.open,
  async (open) => {
    await nextTick();
    if (open) {
      if (!dialog.value?.open) {
        if (typeof dialog.value?.showModal === "function")
          dialog.value.showModal();
        else settleConfirm(window.confirm(state.message));
      }
      cancelButton.value?.focus();
    } else if (dialog.value?.open) {
      dialog.value.close();
    }
  },
);

function confirm() {
  settleConfirm(true);
}

function cancel() {
  settleConfirm(false);
}

function closeOnBackdrop(event: MouseEvent) {
  if (event.target === dialog.value) cancel();
}

function onCancel(event: Event) {
  event.preventDefault();
  cancel();
}

function onClose() {
  if (state.open) settleConfirm(false);
}
</script>
<template>
  <dialog
    ref="dialog"
    class="confirm-dialog"
    aria-labelledby="confirm-title"
    aria-describedby="confirm-message"
    @click="closeOnBackdrop"
    @cancel="onCancel"
    @close="onClose"
  >
    <div class="confirm-dialog-body">
      <h2 id="confirm-title">{{ state.title }}</h2>
      <p id="confirm-message">{{ state.message }}</p>
      <div class="actions confirm-actions">
        <button ref="cancelButton" type="button" @click="cancel">
          {{ state.cancelText }}
        </button>
        <button
          type="button"
          :class="state.tone === 'danger' ? 'primary danger-solid' : 'primary'"
          @click="confirm"
        >
          {{ state.confirmText }}
        </button>
      </div>
    </div>
  </dialog>
</template>
