import { reactive } from "vue";

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  tone?: "primary" | "danger";
}

interface ConfirmState extends ConfirmOptions {
  open: boolean;
  resolve?: (value: boolean) => void;
}

const state = reactive<ConfirmState>({
  open: false,
  title: "",
  message: "",
  confirmText: "确认",
  cancelText: "取消",
  tone: "primary",
});

export function useConfirm() {
  return (options: ConfirmOptions) =>
    new Promise<boolean>((resolve) => {
      state.resolve?.(false);
      state.title = options.title;
      state.message = options.message;
      state.confirmText = options.confirmText ?? "确认";
      state.cancelText = options.cancelText ?? "取消";
      state.tone = options.tone ?? "primary";
      state.resolve = resolve;
      state.open = false;
      state.open = true;
    });
}

export function confirmState() {
  return state;
}

export function settleConfirm(value: boolean) {
  const resolve = state.resolve;
  state.resolve = undefined;
  state.open = false;
  resolve?.(value);
}
