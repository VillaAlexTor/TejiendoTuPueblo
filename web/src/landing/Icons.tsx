export function Arrow({
  direction = "right",
}: {
  direction?: "right" | "down" | "up-right";
}) {
  const rotation =
    direction === "down" ? 90 : direction === "up-right" ? -45 : 0;
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 12h15m-6-6 6 6-6 6"
        transform={`rotate(${rotation} 12 12)`}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PlayIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d="M7 4.8c0-.8.9-1.3 1.6-.9l12 7.2c.7.4.7 1.4 0 1.8l-12 7.2c-.7.4-1.6-.1-1.6-.9z" />
    </svg>
  );
}
