import "./BeastCollapse.css";

type Props = Readonly<{
  announcement: string;
}>;

export function BeastCollapse({ announcement }: Props) {
  return (
    <div className="beast-collapse" aria-live="assertive" role="status">
      <span className="sr-only">{announcement}</span>
      <span className="beast-collapse__veil" aria-hidden="true" />
    </div>
  );
}
