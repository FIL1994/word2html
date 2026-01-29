import type { LucideIcon } from "lucide-react";

interface SectionHeaderProps {
  icon: LucideIcon;
  iconBgColor: string;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}

export function SectionHeader({
  icon: Icon,
  iconBgColor,
  title,
  subtitle,
  action,
}: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${iconBgColor}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-950">{title}</h2>
          <p className="text-sm text-ink-500">{subtitle}</p>
        </div>
      </div>
      {action}
    </div>
  );
}
