export const dieuXeShell =
  "min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(254,240,138,0.55),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(251,191,36,0.22),_transparent_24%),linear-gradient(180deg,_#fffdf4_0%,_#f0fdf4_48%,_#ecfeff_100%)] p-2 md:p-4";

export const dieuXeCard =
  "rounded-[28px] border border-white/70 bg-white/80 shadow-[0_18px_60px_rgba(14,116,144,0.12)] backdrop-blur";

export const dieuXeInput =
  "w-full rounded-2xl border border-emerald-200 bg-white/90 px-4 py-3 text-sm text-slate-700 shadow-sm outline-none transition focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100";

export const dieuXeReadOnlyInput =
  "w-full rounded-2xl border border-amber-100 bg-amber-50/80 px-4 py-3 text-sm text-slate-700 shadow-sm outline-none";

export const dieuXePrimaryButton =
  "inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-500 via-sky-500 to-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(14,165,233,0.28)] transition hover:scale-[1.01] hover:shadow-[0_18px_38px_rgba(14,165,233,0.32)]";

export const dieuXeSecondaryButton =
  "inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white/85 px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-cyan-200 hover:bg-cyan-50";

export const dieuXeDangerButton =
  "inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-rose-500 to-orange-400 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(244,63,94,0.22)] transition hover:brightness-105";

export const dieuXeSuccessButton =
  "inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-500 to-lime-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(16,185,129,0.22)] transition hover:brightness-105";

export const dieuXeSelectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: 50,
    borderRadius: 16,
    borderColor: state.isFocused ? "#22d3ee" : "#a7f3d0",
    boxShadow: state.isFocused ? "0 0 0 4px rgba(34, 211, 238, 0.14)" : "none",
    backgroundColor: "rgba(255,255,255,0.92)",
    paddingLeft: 4,
    paddingRight: 4,
    "&:hover": {
      borderColor: "#22d3ee",
    },
  }),
  menu: (base) => ({
    ...base,
    borderRadius: 18,
    overflow: "hidden",
    boxShadow: "0 18px 40px rgba(15, 23, 42, 0.12)",
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "#06b6d4"
      : state.isFocused
      ? "#ecfeff"
      : "#ffffff",
    color: state.isSelected ? "#ffffff" : "#0f172a",
  }),
};

export const formatDateTimeDisplay = (value) =>
  value ? value.replace("T", " ").slice(0, 16) : "-";

export const getStatusBadgeClass = (status) => {
  switch (status) {
    case "Hoàn thành":
      return "inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700";
    case "Duyệt":
      return "inline-flex rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold text-cyan-700";
    case "Từ chối":
      return "inline-flex rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700";
    default:
      return "inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700";
  }
};
