import type { LucideIcon } from "lucide-react";

interface IconButtonProps {
  icon: LucideIcon;
  onClick: () => void;
  title: string;
  label?: string;
  variant?: "default" | "danger" | "ghost";
}

const variantStyles = {
  default: "p-2.5 rounded-lg hover:bg-ink-200/50 text-ink-600 hover:text-ink-900",
  danger:
    "flex items-center gap-1.5 px-3 py-1.5 text-sm text-ink-500 hover:text-coral-500 hover:bg-coral-50 rounded-lg",
  ghost: "p-2 text-ink-400 hover:text-coral-500",
};

export function IconButton({
  icon: Icon,
  onClick,
  title,
  label,
  variant = "default",
}: IconButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`transition-colors ${variantStyles[variant]}`}
      title={title}
      aria-label={title}
    >
      <Icon className={variant === "default" ? "w-4 h-4" : "w-4 h-4"} />
      {label && <span>{label}</span>}
    </button>
  );
}
