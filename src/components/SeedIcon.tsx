import { 
  Skull, Brain, Bone, Leaf, Sparkles, Eye, 
  Scissors, Gem, Sprout, CircleX, Droplets, Flower2,
  LucideIcon
} from 'lucide-react';
import type { LucideIconName } from '../seedLibrary';

const ICON_MAP: Record<LucideIconName, LucideIcon> = {
  Skull,
  Brain,
  Bone,
  Leaf,
  Sparkles,
  Eye,
  Scissors,
  Gem,
  Sprout,
  CircleX,
  Droplets,
  Flower2,
};

interface SeedIconProps {
  name: LucideIconName;
  size?: number;
  color?: string;
  className?: string;
}

export function SeedIcon({ name, size = 48, color = '#76b900', className }: SeedIconProps) {
  const Icon = ICON_MAP[name];
  if (!Icon) return null;
  return <Icon size={size} color={color} className={className} strokeWidth={1.5} />;
}
