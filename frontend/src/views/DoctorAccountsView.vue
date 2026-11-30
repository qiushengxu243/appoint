<script setup lang="ts">
import { onMounted } from "vue";
import { api } from "../api";
import { useRequest } from "../composables/useRequest";
import PageHeader from "../components/PageHeader.vue";
import RequestState from "../components/RequestState.vue";
import StatusTag from "../components/StatusTag.vue";
import { environmentNames } from "../lib/presentation";
import type { DoctorAccountList } from "../api/types";

const { data, loading, error, run } = useRequest<DoctorAccountList | null>(
  null,
);
const load = () => run(api.doctorAccounts);
onMounted(load);
</script>

<template>
  <PageHeader
    title="医生账号查询"
    description="查看各医院、科室的医生及其当前绑定的登录账号。"
  >
    <template #meta>
      <p v-if="data" class="muted">
        运行环境
        <StatusTag tone="info">{{
          environmentNames[data.environment] || data.environment
        }}</StatusTag>
        · 共 {{ data.items.length }} 位医生
      </p>
    </template>
    <template #actions>
      <button type="button" :disabled="loading" @click="load">刷新列表</button>
      <RouterLink class="button" to="/admin/doctor-accounts/bind"
        >首次绑定账号</RouterLink
      >
    </template>
  </PageHeader>
  <RequestState :loading="loading" :error="error" @retry="load">
    <section v-if="data" class="panel">
      <table v-if="data.items.length" class="data-table">
        <caption class="sr-only">
          医生账号与医院、科室的对应关系
        </caption>
        <thead>
          <tr>
            <th scope="col">医院</th>
            <th scope="col">科室</th>
            <th scope="col">医生 / 编号</th>
            <th scope="col">登录账号 / ID</th>
            <th scope="col">绑定状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in data.items" :key="row.doctorId">
            <td data-label="医院">{{ row.hospitalName }}</td>
            <td data-label="科室">{{ row.departmentName }}</td>
            <td data-label="医生 / 编号">
              {{ row.doctorName }} · {{ row.doctorNo }}
            </td>
            <td data-label="登录账号 / ID">
              <template v-if="row.userId"
                >{{ row.email }}<br />ID：{{ row.userId }}</template
              >
              <template v-else>—</template>
            </td>
            <td data-label="绑定状态">
              <StatusTag
                :tone="row.bindingStatus === 'BOUND' ? 'success' : 'warning'"
                >{{
                  row.bindingStatus === "BOUND" ? "已绑定" : "未绑定"
                }}</StatusTag
              >
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="state-panel">
        <span class="state-icon" aria-hidden="true">＋</span>
        <h2>暂无医生档案</h2>
        <p>先在目录中维护医院、科室和医生。</p>
        <RouterLink class="button" to="/admin/catalog">维护医生档案</RouterLink>
      </div>
    </section>
  </RequestState>
</template>
