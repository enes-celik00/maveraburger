export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.95"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21.9 11.65a9.45 9.45 0 0 1-9.45 9.45 9.35 9.35 0 0 1-4.36-1.07L2.2 21.8l1.75-5.73A9.38 9.38 0 0 1 3 11.65a9.45 9.45 0 1 1 18.9 0Z" />
      <path d="M8.95 7.55c.2-.4.4-.4.6-.4h.5c.2 0 .4 0 .5.4.2.4.6 1.4.7 1.5.1.1.1.3 0 .4-.1.2-.2.3-.3.4-.1.1-.3.3-.4.4-.1.1-.2.2-.1.5.1.2.6 1 1.3 1.6.9.8 1.6 1.1 1.9 1.2.2.1.4.1.5-.1.2-.2.6-.7.8-.9.2-.2.3-.2.5-.1.2.1 1.4.7 1.6.8.2.1.4.2.4.3 0 .1 0 .8-.3 1.4-.3.6-1.1 1-1.7 1.1-.5.1-1.1.1-1.9-.2a10.2 10.2 0 0 1-4.1-2.5 9.2 9.2 0 0 1-2-3.5c-.2-.7 0-1.4.3-1.8z" />
    </svg>
  );
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}
