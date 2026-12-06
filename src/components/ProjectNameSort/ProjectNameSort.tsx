import SelectField from "../SelectField/SelectField";

export type NameSort = "asc" | "desc";

interface Props {
  label: string;
  value?: NameSort;
  nameLabel: string;
  defaultLabel?: string;
  onChange: (value: NameSort | undefined) => void;
}

export default function ProjectNameSort({
  label,
  nameLabel,
  defaultLabel,
  value,
  onChange,
}: Props) {
  return (
    <SelectField
      compact
      ariaLabel={label}
      value={value ?? ""}
      onChange={event => {
        const next = event.target.value;
        onChange(next === "asc" || next === "desc" ? next : undefined);
      }}
      items={[
        ...(defaultLabel ? [{ value: "", label: defaultLabel }] : []),
        { value: "asc", label: `${nameLabel} (א–ת)` },
        { value: "desc", label: `${nameLabel} (ת–א)` },
      ]}
    />
  );
}
