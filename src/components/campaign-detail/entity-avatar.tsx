import { cn } from '@/lib/utils';

interface EntityAvatarProps {
  name: string;
  colorClass?: string;
  icon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const sizeClasses = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
};

export function EntityAvatar({
  name,
  colorClass = 'bg-primary/15 text-primary',
  icon,
  size = 'md',
}: EntityAvatarProps) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full font-semibold tracking-wide',
        sizeClasses[size],
        colorClass
      )}
      title={name}
    >
      {icon ?? getInitials(name)}
    </div>
  );
}
