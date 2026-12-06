export function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M4 10v4h4l5 4V6L8 10H4Z" />
      {muted ? (
        <path d="m17 9 4 6m0-6-4 6" />
      ) : (
        <path d="M16 9.4a4 4 0 0 1 0 5.2M18.7 7a7 7 0 0 1 0 10" />
      )}
    </svg>
  );
}
