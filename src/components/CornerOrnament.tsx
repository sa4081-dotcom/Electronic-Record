interface CornerOrnamentProps {
  position: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  className?: string;
}

export function CornerOrnament({ position, className = '' }: CornerOrnamentProps) {
  const positionClass =
    position === 'top-right'
      ? 'top-2 right-2 -scale-x-100'
      : position === 'top-left'
      ? 'top-2 left-2'
      : position === 'bottom-right'
      ? 'bottom-2 right-2 -scale-x-100 -scale-y-100'
      : 'bottom-2 left-2 -scale-y-100';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      fill="none"
      className={`pointer-events-none absolute h-11 w-11 sm:h-12 sm:w-12 opacity-90 ${positionClass} ${className}`}
    >
      <path
        d="M3 3C18 3 31 13 35 28M3 3C3 18 13 31 28 35"
        stroke="#C4A46A"
        strokeWidth="1"
        strokeOpacity="0.62"
        strokeLinecap="round"
      />
      <path
        d="M12.5 12.5C17.5 9.2 22.8 11 23.6 16.4C18.2 19.6 13.3 17.6 12.5 12.5Z"
        fill="#E4C2C7"
        fillOpacity="0.55"
      />
      <path
        d="M12.5 12.5C9.2 17.5 11 22.8 16.4 23.6C19.6 18.2 17.6 13.3 12.5 12.5Z"
        fill="#E4C2C7"
        fillOpacity="0.4"
      />
      <path
        d="M25 10C28 9.2 30.8 10.6 31.2 13.4C28.4 14.4 25.8 12.8 25 10Z"
        fill="#6B94BA"
        fillOpacity="0.3"
      />
      <circle cx="11.5" cy="11.5" r="2.2" fill="#C4A46A" fillOpacity="0.72" />
    </svg>
  );
}
