export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[100] bg-white flex items-center justify-center"
    >
      <div className="flex items-baseline gap-1.5 select-none">
        <span className="font-anton text-5xl sm:text-6xl tracking-tight text-neutral-950 uppercase leading-none">
          B
        </span>
        <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-[#a825b4] animate-cursor-blink" />
      </div>
    </div>
  );
}
