<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { api } from "../api";
import { message } from "../api/client";
import { useCatalog } from "../composables/useCatalog";
import { useConfirm } from "../composables/useConfirm";
import PageHeader from "../components/PageHeader.vue";
import RequestState from "../components/RequestState.vue";
const {
  hospitalId,
  departmentId,
  hospitals,
  departments,
  doctors,
  loading,
  error,
  load,
  refresh,
} = useCatalog();
const confirm = useConfirm();
const doctorId = ref(""),
  userId = ref(""),
  busy = ref(false),
  actionError = ref(""),
  result = ref<{ doctorId: string; userId: string } | null>(null);
watch([hospitalId, departmentId], () => {
  doctorId.value = "";
  result.value = null;
});
async function bind() {
  const doctor = doctors.value.find((d) => d.id === doctorId.value);
  if (busy.value || !doctor) return;
  const ok = await confirm({
    title: "绑定医生账号",
    message: `确认将${doctor.name}（${doctor.doctorNo}）绑定到账号 ID ${userId.value.trim()}？绑定后不可解绑或换绑。`,
    confirmText: "确认绑定",
  });
  if (!ok) return;
  busy.value = true;
  actionError.value = "";
  result.value = null;
  try {
    result.value = await api.bind(doctor.id, userId.value.trim());
  } catch (e) {
    actionError.value = message(e);
  } finally {
    busy.value = false;
  }
}
onMounted(load);
</script>
<template>
  <PageHeader
    title="医生账号首次绑定"
    description="选择医生档案，再填写已存在的登录账号 ID。"
  >
    <template #actions>
      <RouterLink class="button" to="/admin/doctor-accounts"
        >查看绑定关系</RouterLink
      >
    </template>
  </PageHeader>
  <RequestState :loading="loading" :error="error" @retry="refresh"
    ><section class="panel">
      <form class="form settings-form" @submit.prevent="bind">
        <div class="parent-fields">
          <label
            >所属医院<select v-model="hospitalId" :disabled="busy">
              <option v-for="h in hospitals" :key="h.id" :value="h.id">
                {{ h.name }}
              </option>
            </select></label
          ><label
            >所属科室<select v-model="departmentId" :disabled="busy">
              <option v-for="d in departments" :key="d.id" :value="d.id">
                {{ d.name }}
              </option>
            </select></label
          >
        </div>
        <label
          >医生档案<select v-model="doctorId" required :disabled="busy">
            <option value="">请选择医生</option>
            <option v-for="d in doctors" :key="d.id" :value="d.id">
              {{ d.name }} · {{ d.doctorNo }}
            </option>
          </select></label
        ><label
          >账号 ID<input
            v-model="userId"
            required
            inputmode="numeric"
            pattern="[1-9][0-9]*"
            maxlength="19"
            :disabled="busy"
          /><small>请让医生本人从「个人信息」提供账号 ID。</small></label
        >
        <p class="notice">仅支持首次绑定。绑定后请医生重新登录以启用工作台。</p>
        <p v-if="actionError" class="error" role="alert">{{ actionError }}</p>
        <button class="primary" :disabled="busy || !doctors.length">
          {{ busy ? "正在绑定…" : "确认绑定" }}
        </button>
      </form>
      <div v-if="result" class="notice success" role="status">
        <h2>本次绑定成功</h2>
        <p>医生 ID {{ result.doctorId }} · 账号 ID {{ result.userId }}</p>
        <p>请医生重新登录；可返回医生账号查询页面查看最新绑定关系。</p>
      </div>
    </section></RequestState
  >
</template>
