import { createRouter, createWebHistory } from "vue-router";
import { useAuth } from "../stores/auth";
import type { Role } from "../api/types";
import { ApiError } from "../api/client";

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: (_, __, saved) => saved || { top: 0 },
  routes: [
    { path: "/", redirect: "/booking" },
    {
      path: "/login",
      component: () => import("../views/AuthView.vue"),
      meta: { public: true, title: "登录" },
    },
    {
      path: "/register",
      component: () => import("../views/AuthView.vue"),
      meta: { public: true, title: "注册账号" },
    },
    {
      path: "/booking",
      component: () => import("../views/HospitalsView.vue"),
      meta: { title: "预约挂号" },
    },
    {
      path: "/booking/hospitals/:hospitalId",
      component: () => import("../views/DirectoryView.vue"),
      meta: { title: "选择医生" },
    },
    {
      path: "/booking/doctors/:doctorId",
      component: () => import("../views/SchedulesView.vue"),
      meta: { title: "选择场次" },
    },
    {
      path: "/booking/confirm",
      component: () => import("../views/ConfirmView.vue"),
      meta: { title: "核对预约" },
    },
    {
      path: "/appointments",
      component: () => import("../views/AppointmentsView.vue"),
      meta: { title: "我的预约" },
    },
    {
      path: "/appointments/:id",
      component: () => import("../views/AppointmentView.vue"),
      meta: { title: "预约详情" },
    },
    {
      path: "/appointments/:id/payment",
      component: () => import("../views/AppointmentView.vue"),
      meta: { payment: true, title: "支付与预约结果" },
    },
    {
      path: "/notifications",
      component: () => import("../views/NotificationsView.vue"),
      meta: { title: "消息中心" },
    },
    {
      path: "/notifications/:id",
      component: () => import("../views/NotificationDetailView.vue"),
      meta: { title: "消息详情" },
    },
    {
      path: "/patients",
      component: () => import("../views/PatientsView.vue"),
      meta: { title: "就诊人" },
    },
    {
      path: "/account",
      component: () => import("../views/AccountView.vue"),
      meta: { title: "个人信息" },
    },
    {
      path: "/doctor",
      component: () => import("../views/DoctorView.vue"),
      meta: { role: "DOCTOR", title: "医生工作台" },
    },
    { path: "/admin", redirect: "/admin/catalog" },
    {
      path: "/admin/catalog",
      component: () => import("../views/CatalogView.vue"),
      meta: { role: "ADMIN", title: "医院科室医生" },
    },
    {
      path: "/admin/booking-settings",
      component: () => import("../views/SettingsView.vue"),
      meta: { role: "ADMIN", title: "统一预约设置" },
    },
    {
      path: "/admin/doctor-accounts",
      component: () => import("../views/DoctorAccountsView.vue"),
      meta: { role: "ADMIN", title: "医生账号查询" },
    },
    {
      path: "/admin/doctor-accounts/bind",
      component: () => import("../views/BindingView.vue"),
      meta: { role: "ADMIN", title: "医生账号绑定" },
    },
    {
      path: "/forbidden",
      component: () => import("../views/FeedbackView.vue"),
      meta: { title: "无权访问" },
    },
    {
      path: "/:pathMatch(.*)*",
      component: () => import("../views/FeedbackView.vue"),
      meta: { public: true, title: "页面不存在" },
    },
  ],
});

router.afterEach((to) => {
  const title = typeof to.meta.title === "string" ? to.meta.title : "";
  document.title = title ? `${title} · 医院预约` : "医院预约";
});
router.beforeEach(async (to) => {
  if (to.meta.public) return true;
  const auth = useAuth();
  try {
    await auth.restore();
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401)
      return {
        path: "/login",
        query: { redirect: to.fullPath, unavailable: "1" },
      };
  }
  if (!auth.authenticated)
    return { path: "/login", query: { redirect: to.fullPath } };
  if (to.meta.role && !auth.hasRole(to.meta.role as Role)) return "/forbidden";
  return true;
});
