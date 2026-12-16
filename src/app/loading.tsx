export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[100] bg-white flex items-center justify-center"
    >
      <div className="flex items-baseline gap-1.5 select-none">
        <span className="font-anton font-bold text-5xl sm:text-6xl tracking-tight text-neutral-950 uppercase leading-none">
          B
        </span>
        <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#a825b4] animate-cursor-blink" />
      </div>
    </div>
  );
}
