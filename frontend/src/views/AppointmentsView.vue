<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { api } from "../api";
import type { Appointment } from "../api/types";
import { useRequest } from "../composables/useRequest";
import PageHeader from "../components/PageHeader.vue";
import RequestState from "../components/RequestState.vue";
import StatusTag from "../components/StatusTag.vue";
import { appointmentTone, label, money, shortDate } from "../lib/presentation";
type FilterKey = "all" | "pending" | "active" | "finished";
const order = ref("DESC");
const filterKey = ref<FilterKey>("all");
const filterOptions: { key: FilterKey; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "pending", label: "待支付" },
  { key: "active", label: "已确认" },
  { key: "finished", label: "已结束" },
];
const { data, loading, error, run } = useRequest<Appointment[]>([]);
const load = () => {
  const sorting = order.value;
  return run(() => api.appointments(sorting));
};
watch(order, load, { immediate: true });

function category(a: Appointment): Exclude<FilterKey, "all"> {
  if (a.status === "CANCELLED" || a.status === "EXPIRED" || a.paymentExpired)
    return "finished";
  if (a.status === "CONFIRMED")
    return a.visit?.status === "COMPLETED" ? "finished" : "active";
  return "pending";
}
const counts = computed(() => {
  const result: Record<FilterKey, number> = {
    all: data.value.length,
    pending: 0,
    active: 0,
    finished: 0,
  };
  for (const a of data.value) result[category(a)] += 1;
  return result;
});
const shown = computed(() =>
  filterKey.value === "all"
    ? data.value
    : data.value.filter((a) => category(a) === filterKey.value),
);
const emptyText = computed(() =>
  data.value.length ? "当前筛选下没有预约" : "暂无预约记录",
);
const emptyDescription = computed(() =>
  data.value.length
    ? "切换筛选查看其他预约。"
    : "选择医院和医生，完成第一次预约。",
);
</script>
<template>
  <PageHeader title="我的预约" description="全部预约记录">
    <template #meta>
      <p v-if="!loading" class="muted">共 {{ data.length }} 条</p>
    </template>
    <template #actions>
      <label
        >就诊时间<select v-model="order">
          <option value="DESC">较晚日期在前（默认）</option>
          <option value="ASC">较早日期在前</option>
        </select></label
      >
    </template>
  </PageHeader>
  <div class="segmented filter-tabs" role="group" aria-label="预约状态筛选">
    <button
      v-for="f in filterOptions"
      :key="f.key"
      type="button"
      :aria-pressed="filterKey === f.key"
      @click="filterKey = f.key"
    >
      {{ f.label }}<small>{{ counts[f.key] }}</small>
    </button>
  </div>
  <RequestState
    :loading="loading"
    :error="error"
    :empty="!shown.length"
    :empty-text="emptyText"
    :empty-description="emptyDescription"
    @retry="load"
    ><div class="stack">
      <article v-for="a in shown" :key="a.id" class="panel stack">
        <div class="section-heading">
          <div>
            <StatusTag :tone="appointmentTone(a)">{{ label(a) }}</StatusTag>
            <h2>
              {{ shortDate(a.appointmentDate) }} ·
              {{ a.startTime.slice(0, 5) }}–{{ a.endTime.slice(0, 5) }}
            </h2>
            <p>
              {{ a.doctor.hospital.name }} · {{ a.doctor.department.name }} ·
              {{ a.doctor.name }}
            </p>
          </div>
          <RouterLink class="button primary" :to="`/appointments/${a.id}`"
            >查看详情</RouterLink
          >
        </div>
        <div class="actions muted">
          <span>就诊人 {{ a.patient.name }}</span
          ><span>挂号费 ¥{{ money(a.amount) }}</span
          ><span
            >就诊序号
            {{
              a.visitNumber == null
                ? "—"
                : String(a.visitNumber).padStart(3, "0")
            }}</span
          >
        </div>
      </article>
    </div>
    <template #empty>
      <RouterLink class="button primary" to="/booking">去预约</RouterLink>
    </template></RequestState
  >
</template>
