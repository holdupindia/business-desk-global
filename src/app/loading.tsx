export default function Loading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-neutral-200 overflow-hidden">
        <div className="h-full w-1/3 bg-gradient-to-r from-[#800974] via-[#a825b4] to-[#800974] animate-[pulse_1s_ease-in-out_infinite] rounded-r-full" />
      </div>
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-neutral-200 border-t-[#800974] animate-spin" />
        <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
          Loading...
        </p>
      </div>
    </div>
  );
}
