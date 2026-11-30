<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { api } from "../api";
import { message } from "../api/client";
import type { Appointment } from "../api/types";
import { useRequest } from "../composables/useRequest";
import { useConfirm } from "../composables/useConfirm";
import PageHeader from "../components/PageHeader.vue";
import RequestState from "../components/RequestState.vue";
import StepProgress from "../components/StepProgress.vue";
import {
  appointmentSteps,
  appointmentTone,
  dateTime,
  epoch,
  label,
  longDate,
  money,
  shortDate,
  sessionNames,
  time,
  visitNames,
  withinPaymentDeadline,
} from "../lib/presentation";
const paymentNames: Record<string, string> = {
  UNPAID: "未支付",
  PAID: "已支付",
  CLOSED: "已关闭",
};
const route = useRoute();
const confirm = useConfirm();
const { data, loading, error, run, invalidate } =
  useRequest<Appointment | null>(null);
const busy = ref(false),
  actionError = ref(""),
  notice = ref(""),
  fetchedAt = ref(Date.now()),
  now = ref(Date.now());
const paymentPage = computed(() => !!route.meta.payment);
const serverNow = computed(() =>
  data.value ? epoch(data.value.serverTime) + now.value - fetchedAt.value : 0,
);
const canPay = computed(
  () =>
    !!data.value?.canPay &&
    withinPaymentDeadline(serverNow.value, data.value.paymentExpiresAt),
);
const canCancel = computed(
  () =>
    !!data.value?.canCancel &&
    withinPaymentDeadline(serverNow.value, data.value.paymentExpiresAt),
);
const currentLabel = computed(() => {
  const appointment = data.value;
  if (!appointment) return "";
  if (appointment.canPay && !canPay.value) return "预约已过期";
  return label(appointment);
});
const canCheckIn = computed(
  () =>
    !!data.value?.visit?.canCheckIn &&
    serverNow.value < epoch(data.value.visit.checkInClosesAt),
);
const statusTone = computed(() =>
  data.value ? appointmentTone(data.value) : "neutral",
);
const showProgress = computed(
  () =>
    !!data.value &&
    data.value.status !== "CANCELLED" &&
    data.value.status !== "EXPIRED" &&
    !data.value.paymentExpired,
);
const progressStep = computed(() => {
  const appointment = data.value;
  if (!appointment || appointment.status !== "CONFIRMED") return 0;
  switch (appointment.visit?.status) {
    case "WAITING":
      return 2;
    case "IN_PROGRESS":
      return 3;
    case "COMPLETED":
      return 4;
    default:
      return 1;
  }
});
async function load() {
  if (loading.value) return false;
  const id = String(route.params.id);
  await run(() => api.appointment(id));
  if (data.value?.id === id && String(route.params.id) === id) {
    fetchedAt.value = Date.now();
    now.value = Date.now();
  }
  return !error.value;
}
async function act(action: "cancel" | "checkIn" | "pay") {
  if (busy.value || loading.value || !data.value) return;
  const a = data.value,
    id = a.id;
  if (action === "cancel") {
    const ok = await confirm({
      title: "取消预约",
      message: `取消${a.patient.name}在${shortDate(a.appointmentDate)}的预约？`,
      confirmText: "取消预约",
      tone: "danger",
    });
    if (!ok) return;
  }
  if (action === "checkIn") {
    const ok = await confirm({
      title: "到院签到",
      message: "请确认已经到院，签到后进入候诊。",
      confirmText: "确认签到",
    });
    if (!ok) return;
  }
  if (action === "pay") {
    const ok = await confirm({
      title: "确认支付",
      message: `确认支付 ¥${money(a.amount)}？演示环境使用模拟支付，不会产生真实扣款。`,
      confirmText: "确认支付",
    });
    if (!ok) return;
  }
  busy.value = true;
  actionError.value = "";
  notice.value = "";
  try {
    const updated = await api[action](id);
    if (String(route.params.id) === id) {
      data.value = updated;
      fetchedAt.value = Date.now();
      now.value = fetchedAt.value;
      notice.value = action === "pay" ? "支付成功，预约已确认。" : "操作成功。";
    }
  } catch (e) {
    if (String(route.params.id) === id) {
      actionError.value = message(e);
      await load();
    }
  } finally {
    busy.value = false;
  }
}
watch(
  () => route.params.id,
  () => {
    invalidate();
    data.value = null;
    actionError.value = "";
    notice.value = "";
    void load();
  },
  { immediate: true },
);
let clock: ReturnType<typeof setInterval>;
onMounted(() => {
  clock = setInterval(() => {
    now.value = Date.now();
  }, 1000);
});
onUnmounted(() => {
  clearInterval(clock);
  invalidate();
});
</script>
<template>
  <RouterLink to="/appointments">我的预约</RouterLink>
  <PageHeader
    :title="paymentPage ? '支付与预约结果' : '预约详情'"
    :description="
      paymentPage
        ? '完成模拟支付后，预约即确认并取得就诊序号。'
        : '查看预约状态、就诊凭证和就诊进度。'
    "
  />
  <p v-if="actionError" class="notice error" role="alert">{{ actionError }}</p>
  <p v-if="notice" class="notice success" role="status">{{ notice }}</p>
  <RequestState :loading="loading && !data" :error="error" @retry="load"
    ><template v-if="data"
      ><section class="status-panel" :class="`status-panel--${statusTone}`">
        <div>
          <span class="eyebrow">当前预约状态</span>
          <h2>{{ currentLabel }}</h2>
          <p v-if="canPay">最晚支付时间 {{ time(data.paymentExpiresAt) }}。</p>
          <p v-else-if="data.visit?.status === 'NOT_CHECKED_IN'">
            {{
              serverNow >= epoch(data.visit.checkInClosesAt)
                ? "签到时间已结束，预约仍为已确认，尚未签到。"
                : "请按预约日期到院，并在签到窗口内操作。"
            }}
          </p>
          <p v-else-if="data.visit?.status === 'WAITING'">
            就诊序号不代表预计等候时间。
          </p>
        </div>
        <div class="actions">
          <RouterLink
            v-if="canPay && !paymentPage"
            class="button primary"
            :to="`/appointments/${data.id}/payment`"
            >去支付</RouterLink
          ><button
            v-if="data.visit"
            class="primary"
            :disabled="!canCheckIn || busy"
            @click="act('checkIn')"
          >
            {{
              data.visit.status === "NOT_CHECKED_IN" ? "到院签到" : "已签到"
            }}</button
          ><button v-if="canCancel" :disabled="busy" @click="act('cancel')">
            取消预约</button
          ><button :disabled="loading || busy" @click="load">
            {{ loading ? "正在刷新…" : "刷新进度" }}
          </button>
        </div>
      </section>
      <StepProgress
        v-if="showProgress"
        :steps="appointmentSteps"
        :current="progressStep"
        label="就诊进度"
      />
      <section v-if="paymentPage && canPay" class="panel stack">
        <h2>模拟支付</h2>
        <p class="muted">演示环境使用模拟支付，不会产生真实扣款。</p>
        <button
          type="button"
          class="primary align-start"
          :disabled="busy"
          @click="act('pay')"
        >
          {{ busy ? "正在确认…" : `模拟支付 ¥${money(data.amount)}` }}
        </button>
      </section>
      <div class="detail-grid">
        <section class="panel stack">
          <h2>就诊凭证</h2>
          <p class="ticket-date">{{ longDate(data.appointmentDate) }}</p>
          <p>
            {{ data.startTime.slice(0, 5) }}–{{ data.endTime.slice(0, 5) }} ·
            {{ sessionNames[data.sessionType || ""] || "未知场次" }}
          </p>
          <p>
            {{ data.doctor.hospital.name }} · {{ data.doctor.department.name }}
          </p>
          <p>{{ data.doctor.name }} · {{ data.doctor.title }}</p>
          <p class="muted">{{ data.doctor.hospital.address }}</p>
          <dl class="facts">
            <dt>就诊人</dt>
            <dd>{{ data.patient.name }}</dd>
            <dt>身份证</dt>
            <dd>{{ data.patient.documentNoMasked }}</dd>
            <dt>就诊序号</dt>
            <dd>
              {{
                data.visitNumber == null
                  ? "—"
                  : String(data.visitNumber).padStart(3, "0")
              }}
            </dd>
            <dt>预约单号</dt>
            <dd>{{ data.appointmentNo }}</dd>
          </dl>
          <p v-if="data.visit" class="notice">
            首次签到：{{ shortDate(data.appointmentDate) }}
            {{ data.visit.checkInOpensAt.slice(11, 16) }}–{{
              data.visit.checkInClosesAt.slice(11, 16)
            }}，结束时刻截止。
          </p>
        </section>
        <section class="panel">
          <h2>支付信息</h2>
          <dl class="facts">
            <dt>挂号费</dt>
            <dd>¥{{ money(data.amount) }} {{ data.currency }}</dd>
            <dt>支付状态</dt>
            <dd>
              {{ paymentNames[data.paymentStatus] || data.paymentStatus }}
            </dd>
            <dt>最晚支付时间</dt>
            <dd>{{ time(data.paymentExpiresAt) }}</dd>
            <template v-if="data.paidAt">
              <dt>支付时间</dt>
              <dd>{{ dateTime(data.paidAt) }}</dd>
            </template>
          </dl>
        </section>
      </div>
      <section v-if="data.visit" class="panel">
        <h2>就诊进度 · {{ visitNames[data.visit.status] }}</h2>
        <dl class="facts">
          <dt>签到时间</dt>
          <dd>{{ dateTime(data.visit.checkedInAt) }}</dd>
          <dt>开始接诊</dt>
          <dd>{{ dateTime(data.visit.startedAt) }}</dd>
          <dt>完成接诊</dt>
          <dd>{{ dateTime(data.visit.completedAt) }}</dd>
        </dl>
      </section></template
    ></RequestState
  >
</template>
