interface IconProps {
  className?: string;
  size?: number;
}

export function IkonSandi({ className = "", size = 20 }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="4.5" y="10" width="15" height="11" rx="2.5" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14.5v2" />
    </svg>
  );
}

export function IkonLihatSandi({
  className = "",
  size = 20,
  terlihat,
}: IconProps & { terlihat: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {terlihat ? (
        <path d="M3 3l18 18M9 5.5c5.5-1.6 10.3 1.9 13 6.5a17 17 0 0 1-3.6 4.4M15 18.5C9.5 20.1 4.7 16.6 2 12a17 17 0 0 1 3.6-4.4M10 10a3 3 0 0 0 4 4" />
      ) : (
        <>
          <path d="M2 12s3.9-7 10-7 10 7 10 7-3.9 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );
}
