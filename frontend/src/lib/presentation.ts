import type { Appointment, Money, Role, VisitStatus } from "../api/types";
export type Tone = "neutral" | "info" | "success" | "warning" | "danger";
export const roleNames: Record<Role, string> = {
  USER: "普通用户",
  DOCTOR: "医生",
  ADMIN: "管理员",
};
export const environmentNames: Record<string, string> = {
  dev: "开发环境",
  test: "测试环境",
  demo: "演示环境",
};
export const bookingSteps = ["选择医院", "选择医生", "选择场次", "核对预约"];
export const appointmentSteps = [
  "待支付",
  "已确认",
  "候诊中",
  "就诊中",
  "已就诊",
];
export const sessionNames: Record<string, string> = {
  MORNING_FIRST: "上午第一段",
  MORNING_SECOND: "上午第二段",
  AFTERNOON_FIRST: "下午第一段",
  AFTERNOON_SECOND: "下午第二段",
};
export const visitNames: Record<VisitStatus, string> = {
  NOT_CHECKED_IN: "待签到",
  WAITING: "候诊中",
  IN_PROGRESS: "就诊中",
  COMPLETED: "已就诊",
};
export const availabilityNames = {
  AVAILABLE: "可预约",
  FULL: "已约满",
  STARTED: "已开诊",
  CUTOFF_REACHED: "预约已截止",
};
export function money(value: Money) {
  return Number(value).toFixed(2);
}
export function time(value: string | null | undefined) {
  return value ? value.replace("T", " ").slice(0, 19) : "—";
}
export function dateTime(value: string | null | undefined) {
  return value ? value.replace("T", " ").slice(0, 16) : "—";
}
function weekday(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return "";
  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
  );
  return "日一二三四五六"[date.getUTCDay()];
}
export function shortDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;
  return `${Number(match[2])}月${Number(match[3])}日 周${weekday(value)}`;
}
export function longDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;
  return `${match[1]}年${Number(match[2])}月${Number(match[3])}日 周${weekday(value)}`;
}
export function appointmentTone(a: Appointment): Tone {
  if (a.status === "CANCELLED") return "neutral";
  if (a.paymentExpired || a.status === "EXPIRED") return "danger";
  if (a.status === "CONFIRMED") {
    switch (a.visit?.status) {
      case "COMPLETED":
        return "success";
      case "IN_PROGRESS":
        return "info";
      case "WAITING":
      case "NOT_CHECKED_IN":
        return "warning";
      default:
        return "success";
    }
  }
  if (a.workflowStatus === "WAITING_FOR_PAYMENT" || a.canPay) return "warning";
  return "neutral";
}
export function visitTone(status: VisitStatus): Tone {
  switch (status) {
    case "COMPLETED":
      return "success";
    case "IN_PROGRESS":
      return "info";
    case "WAITING":
      return "warning";
    default:
      return "neutral";
  }
}
export function epoch(value: string) {
  return Date.parse(
    /[Zz]|[+-]\d\d:\d\d$/.test(value) ? value : value + "+08:00",
  );
}
export function today() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai" }).format(
    new Date(),
  );
}
export function label(a: Appointment): string {
  if (a.status === "CANCELLED") return "预约已取消";
  if (a.paymentExpired || a.status === "EXPIRED") return "预约已过期";
  if (a.status === "CONFIRMED")
    return "预约已确认 · " + (a.visit ? visitNames[a.visit.status] : "待签到");
  if (a.workflowStatus === "WAITING_FOR_PAYMENT") return "待支付";
  return "请刷新确认状态";
}

export function withinPaymentDeadline(now: number, deadline: string | null) {
  return deadline != null && Math.floor(now / 1000) <= epoch(deadline) / 1000;
}
