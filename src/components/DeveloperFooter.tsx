export function DeveloperFooter({ className = '' }: { className?: string }) {
  return (
    <footer
      className={`text-center text-[11px] sm:text-xs leading-relaxed text-[#4A3F3D] ${className}`}
    >
      <div className="font-semibold">إعداد المطور سليمان محمودي</div>
      <div>Developed by Sulaiman Mahmoudi</div>
      <div dir="ltr" className="font-semibold text-[#1D6FD1]">
        sa4081@gmail.com
      </div>
    </footer>
  );
}
