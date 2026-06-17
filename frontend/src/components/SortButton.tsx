import { ArrowDown, ArrowUp } from "lucide-react";

type Props<T extends string> = {
  field: T;
  current: T;
  direction: "asc" | "desc";
  children: string;
  onSort: (field: T) => void;
};

export function SortButton<T extends string>({ field, current, direction, children, onSort }: Props<T>) {
  const active = field === current;

  return (
    <button className="sort-button" type="button" onClick={() => onSort(field)}>
      {children}
      {active ? direction === "asc" ? <ArrowUp size={14} /> : <ArrowDown size={14} /> : null}
    </button>
  );
}
