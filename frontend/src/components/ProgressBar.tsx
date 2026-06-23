interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  size?: 'sm' | 'md';
  showLabel?: boolean;
}

export default function ProgressBar({
  value,
  max = 100,
  color = 'bg-cyan-accent',
  size = 'md',
  showLabel = false,
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div className="flex items-center gap-3 w-full">
      <div
        className={`flex-1 rounded-full bg-navy-700 ${size === 'sm' ? 'h-1.5' : 'h-2'}`}
      >
        <div
          className={`${size === 'sm' ? 'h-1.5' : 'h-2'} rounded-full ${color} transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-gray-400 font-medium tabular-nums min-w-[40px] text-right">
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  );
}