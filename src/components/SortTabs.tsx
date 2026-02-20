import type { SortOption } from "@/types/reddit";

const SORTS: { value: SortOption; label: string }[] = [
  { value: "hot", label: "Hot" },
  { value: "new", label: "New" },
  { value: "top", label: "Top" },
];

export default function SortTabs({
  active,
  onChange,
  disabled,
}: {
  active: SortOption;
  onChange: (sort: SortOption) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex gap-1">
      {SORTS.map((s) => (
        <button
          key={s.value}
          onClick={() => onChange(s.value)}
          disabled={disabled}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            active === s.value
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          } disabled:opacity-50`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
