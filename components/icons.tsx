/**
 * Hand-drawn-feeling line icons. Slightly irregular paths, round caps, no
 * icon-font geometry. All inherit currentColor; size via className.
 */
type IconProps = { className?: string; strokeWidth?: number };

function Base({
  children,
  className,
  strokeWidth = 1.7,
  viewBox = "0 0 24 24",
}: IconProps & { children: React.ReactNode; viewBox?: string }) {
  return (
    <svg
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function IconWoodSlice(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M12 2.3c5.2-.2 9.6 4.2 9.7 9.4.1 5.4-4.1 9.9-9.4 10-5.4.1-9.9-4.3-10-9.6C2.2 6.9 6.7 2.5 12 2.3Z" />
      <path d="M12 6.1c3.1-.1 5.8 2.5 5.9 5.7.1 3.2-2.5 5.9-5.6 6-3.2.1-5.9-2.6-6-5.8-.1-3.1 2.5-5.8 5.7-5.9Z" />
      <path d="M12 9.6c1.3 0 2.4 1 2.4 2.3 0 1.3-1 2.4-2.3 2.5" />
    </Base>
  );
}

export function IconBurnPen(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M4.2 19.8c.3-1.9.8-3.2 1.9-4.4L15.5 6c.9-.9 2.2-1 3-.2.9.8.8 2.2-.1 3.1l-9.3 9.5c-1.1 1.1-2.6 1.5-4.9 1.4Z" />
      <path d="M14.2 7.4l2.5 2.4" />
      <path d="M19.6 3.2c.4.5.7 1.2.6 1.9" />
    </Base>
  );
}

export function IconPalm(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M12.2 8.6c-.8 4-1 7.6-.6 12.6" />
      <path d="M12.1 8.5C10.8 6 8.7 5 5.8 5.4c1.5 1.7 3.4 2.7 6 3.1" />
      <path d="M12.2 8.6c-.4-2.9.6-5 3-6.4.5 2.3 0 4.4-1.9 6.2" />
      <path d="M12.3 8.5c2.5-1.5 4.9-1.4 7.2.4-2.1 1.1-4.4 1.2-7 .1" />
      <path d="M12.1 8.6C9.8 9 8 10.3 6.8 12.5c2.4-.2 4.2-1.4 5.5-3.4" />
    </Base>
  );
}

export function IconCart(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M4.3 7.7h15.5l-1.6 9.3c-.2 1-1 1.8-2 1.8H7.8c-1 0-1.8-.7-2-1.7L4.3 7.7Z" />
      <path d="M8.5 7.5c0-2.1 1.5-3.8 3.5-3.8s3.5 1.7 3.5 3.7" />
    </Base>
  );
}

export function IconSearch(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M10.8 3.9c3.8-.1 6.9 2.9 7 6.7.1 3.8-3 6.9-6.8 7-3.8.1-6.9-3-7-6.8-.1-3.7 3-6.8 6.8-6.9Z" />
      <path d="M16 16.2l4.2 4" />
    </Base>
  );
}

export function IconGlobe(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M12 2.5c5.2 0 9.5 4.3 9.5 9.5S17.2 21.5 12 21.5 2.5 17.2 2.5 12 6.8 2.5 12 2.5Z" />
      <path d="M3 12h18M12 2.7c-2.5 2.6-3.7 5.7-3.6 9.3.1 3.5 1.3 6.5 3.6 9.2 2.4-2.7 3.6-5.8 3.6-9.3S14.4 5.3 12 2.7Z" />
    </Base>
  );
}

export function IconWhatsApp(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M12.1 2.6c5.1 0 9.3 4.1 9.3 9.2 0 5.1-4.2 9.3-9.3 9.3-1.6 0-3.1-.4-4.4-1.1l-4.5 1.2 1.2-4.3c-.9-1.4-1.4-3.1-1.4-5C2.9 6.7 7 2.6 12.1 2.6Z" />
      <path d="M8.9 8.2c-.3.8-.3 1.7.2 2.7.9 2 2.4 3.4 4.5 4.2.9.3 1.7.2 2.4-.4l.5-.5-2-1.4-.9.7c-1.1-.6-1.9-1.4-2.5-2.5l.8-.8-1.5-2.2-1.5.2Z" />
    </Base>
  );
}

export function IconInstagram(p: IconProps) {
  return (
    <Base {...p}>
      <rect x="3.2" y="3.4" width="17.5" height="17.4" rx="4.6" />
      <path d="M12 8.2c2.1-.1 3.8 1.6 3.9 3.7.1 2.1-1.6 3.8-3.7 3.9-2.1.1-3.8-1.6-3.9-3.7-.1-2.1 1.6-3.8 3.7-3.9Z" />
      <path d="M17 6.9v.1" strokeWidth={2.4} />
    </Base>
  );
}

export function IconFacebook(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M14.8 21v-7h2.6l.5-3h-3V9.1c0-.9.3-1.6 1.7-1.6h1.5V4.8c-.6-.1-1.5-.2-2.4-.2-2.4 0-4.2 1.5-4.2 4.2V11H8.9v3h2.5v7" />
    </Base>
  );
}

export function IconPin(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M12 21.4c-3.6-3.7-6.4-7-6.5-10.3C5.4 7.4 8.3 4.4 12 4.3c3.7-.1 6.6 2.9 6.5 6.6-.1 3.4-2.9 6.8-6.5 10.5Z" />
      <path d="M12 8.5c1.3 0 2.3 1 2.3 2.3S13.3 13 12 13s-2.3-1-2.3-2.2c0-1.3 1-2.3 2.3-2.3Z" />
    </Base>
  );
}

export function IconClock(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M12 2.6c5.2-.1 9.4 4.1 9.4 9.3.1 5.2-4.2 9.5-9.4 9.5-5.2 0-9.4-4.2-9.4-9.4 0-5.1 4.2-9.3 9.4-9.4Z" />
      <path d="M12 6.8v5.4l3.4 2" />
    </Base>
  );
}

export function IconArrow({ className, strokeWidth }: IconProps) {
  // Points in the inline direction; parent should flip for RTL via rtl:-scale-x-100
  return (
    <Base className={className} strokeWidth={strokeWidth}>
      <path d="M3.5 12h16.3M14 5.8c2 2.5 3.9 4.5 5.9 6.1-2 1.7-4 3.8-5.9 6.2" />
    </Base>
  );
}

export function IconClose(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M5.4 5.6l13.1 12.9M18.6 5.5L5.5 18.6" />
    </Base>
  );
}

export function IconMenu(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M3.8 7h16.4M3.8 12.2h16.4M3.8 17.4h10.7" />
    </Base>
  );
}

export function IconPlus(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M12 5.2v13.6M5.2 12h13.6" />
    </Base>
  );
}

export function IconMinus(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M5.2 12h13.6" />
    </Base>
  );
}

export function IconTrash(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M4.6 6.4h14.8M9.8 3.6h4.3M6.4 6.6l.8 12.6c.1 1 .9 1.7 1.9 1.7h5.8c1 0 1.8-.8 1.9-1.7l.8-12.6" />
      <path d="M10 10.3v6.2M14 10.3v6.2" />
    </Base>
  );
}

export function IconPlay(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M8.2 5.3c3.7 2 7 4.2 9.9 6.7-3 2.5-6.3 4.7-9.9 6.6-.2-4.5-.2-8.9 0-13.3Z" />
    </Base>
  );
}

export function IconPause(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M8.3 5.5v13M15.7 5.5v13" strokeWidth={2.2} />
    </Base>
  );
}

export function IconMute(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M4.5 9.6v4.8h3.4l4.6 3.9V5.7L7.9 9.6H4.5Z" />
      <path d="M16.2 9.5l4.4 5M20.6 9.5l-4.4 5" />
    </Base>
  );
}

export function IconSound(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M4.5 9.6v4.8h3.4l4.6 3.9V5.7L7.9 9.6H4.5Z" />
      <path d="M16 9.2c1.5 1.8 1.5 3.8 0 5.6M18.6 7c2.5 3.1 2.5 6.9 0 10" />
    </Base>
  );
}

export function IconCheck(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M4.8 12.6c1.8 1.7 3.3 3.4 4.4 5 3-4.6 6.3-8.5 10-11.7" />
    </Base>
  );
}

export function IconUpload(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M12 15.6V4.8M8.2 8c1.3-1.4 2.5-2.6 3.8-3.5 1.3.9 2.6 2.1 3.8 3.4" />
      <path d="M4.5 15.5v2.6c0 1 .8 1.8 1.8 1.8h11.4c1 0 1.8-.8 1.8-1.8v-2.6" />
    </Base>
  );
}
