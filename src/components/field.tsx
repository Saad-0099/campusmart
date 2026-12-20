type Props = { label: string } & React.ComponentProps<"input">;

// An input with its label. Everything except the label (name, type, required...) goes to the <input>.
export function Field({ label, ...input }: Props) {
  return (
    <label className="block">
      {label}
      <input {...input} className="input" />
    </label>
  );
}
