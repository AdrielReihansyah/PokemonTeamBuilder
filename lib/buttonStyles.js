// Shared button looks with a crisp tactile 3D bottom lip and subtle press travel.
const BUTTON_BASE =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 font-medium transition-[background-color,border-color,box-shadow,transform] duration-150 active:translate-y-[1px] disabled:pointer-events-none disabled:opacity-60";

export const PRIMARY_BUTTON = `${BUTTON_BASE} bg-dex-500 text-white shadow-[0_2px_0_#a52208,0_8px_18px_-6px_rgb(227_53_13/0.4)] hover:bg-dex-600 active:shadow-[0_1px_0_#a52208]`;

export const SECONDARY_BUTTON = `${BUTTON_BASE} border border-stone-900/12 bg-white text-stone-800 shadow-[0_2px_0_rgb(28_25_23/0.08)] hover:border-stone-900/20 hover:bg-stone-50 active:shadow-none`;
