<script setup lang="ts">
import { onMounted } from "vue";
import { api } from "../api";
import type { NotificationSummary } from "../api/types";
import PageHeader from "../components/PageHeader.vue";
import RequestState from "../components/RequestState.vue";
import { useRequest } from "../composables/useRequest";
import { dateTime } from "../lib/presentation";

const {
  data: items,
  loading,
  error,
  run,
} = useRequest<NotificationSummary[]>([]);
const load = () => run(() => api.notifications());
onMounted(load);
</script>
<template>
  <PageHeader
    title="消息中心"
    description="预约确认、签到和接诊进度会在这里更新。"
  >
    <template #actions>
      <button type="button" :disabled="loading" @click="load">
        {{ loading ? "正在刷新…" : "刷新" }}
      </button>
    </template>
  </PageHeader>
  <RequestState
    :loading="loading"
    :error="error"
    :empty="!items.length"
    empty-text="暂无消息"
    empty-description="预约、签到和接诊后，这里会出现对应消息。"
    @retry="load"
    ><div class="notification-list" aria-label="消息列表">
      <RouterLink
        v-for="item in items"
        :key="item.id"
        class="notification-item"
        :to="`/notifications/${item.id}`"
      >
        <span class="notification-copy">
          <strong>{{ item.title }}</strong>
          <span class="muted"
            >{{ item.patientName }} · {{ dateTime(item.occurredAt) }}</span
          >
        </span>
        <span class="notification-arrow" aria-hidden="true">查看详情 →</span>
      </RouterLink>
    </div>
    <template #empty>
      <RouterLink class="button" to="/booking">去预约</RouterLink>
    </template></RequestState
  >
</template>
