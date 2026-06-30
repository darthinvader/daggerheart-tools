import type { LucideIcon, LucideProps } from 'lucide-react';
import type { ComponentType } from 'react';

type IconComponent = ComponentType<LucideProps> | LucideIcon;

/** Render a Lucide (or map lookup) without react-hooks/static-components violations. */
export function DynamicIcon({
  icon,
  ...props
}: LucideProps & { icon: IconComponent | null | undefined }) {
  if (!icon) return null;
  const Icon = icon;
  return <Icon {...props} />;
}
