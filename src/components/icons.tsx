import {
  ArrowRight,
  Bell,
  Briefcase,
  Check,
  ChevronLeft,
  Clock,
  Compass,
  Flame,
  Heart,
  LayoutGrid,
  Pencil,
  Plus,
  Settings,
  Sparkles,
  Sun,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

type IconProps = { className?: string };

const base = "h-5 w-5";

export const IconDashboard = ({ className }: IconProps) => (
  <LayoutGrid className={cn(base, className)} aria-hidden="true" strokeWidth={1.75} />
);

export const IconCompass = ({ className }: IconProps) => (
  <Compass className={cn(base, className)} aria-hidden="true" strokeWidth={1.75} />
);

export const IconCareer = ({ className }: IconProps) => (
  <Briefcase className={cn(base, className)} aria-hidden="true" strokeWidth={1.75} />
);

export const IconHabits = ({ className }: IconProps) => (
  <Sparkles className={cn(base, className)} aria-hidden="true" strokeWidth={1.75} />
);

export const IconGoals = ({ className }: IconProps) => (
  <Heart className={cn(base, className)} aria-hidden="true" strokeWidth={1.75} />
);

export const IconSettings = ({ className }: IconProps) => (
  <Settings className={cn(base, className)} aria-hidden="true" strokeWidth={1.75} />
);

export const IconBell = ({ className }: IconProps) => (
  <Bell className={cn(base, className)} aria-hidden="true" strokeWidth={1.75} />
);

export const IconCheck = ({ className }: IconProps) => (
  <Check className={cn(base, className)} aria-hidden="true" strokeWidth={2} />
);

export const IconPlus = ({ className }: IconProps) => (
  <Plus className={cn(base, className)} aria-hidden="true" strokeWidth={1.9} />
);

export const IconArrowRight = ({ className }: IconProps) => (
  <ArrowRight className={cn(base, className)} aria-hidden="true" strokeWidth={1.75} />
);

export const IconChevronLeft = ({ className }: IconProps) => (
  <ChevronLeft className={cn(base, className)} aria-hidden="true" strokeWidth={1.75} />
);

export const IconSun = ({ className }: IconProps) => (
  <Sun className={cn(base, className)} aria-hidden="true" strokeWidth={1.75} />
);

export const IconFlame = ({ className }: IconProps) => (
  <Flame className={cn(base, className)} aria-hidden="true" strokeWidth={1.75} />
);

export const IconClock = ({ className }: IconProps) => (
  <Clock className={cn(base, className)} aria-hidden="true" strokeWidth={1.75} />
);

export const IconTrash = ({ className }: IconProps) => (
  <Trash2 className={cn(base, className)} aria-hidden="true" strokeWidth={1.75} />
);

export const IconPencil = ({ className }: IconProps) => (
  <Pencil className={cn(base, className)} aria-hidden="true" strokeWidth={1.75} />
);

export const IconSparkle = ({ className }: IconProps) => (
  <Sparkles className={cn(base, className)} aria-hidden="true" strokeWidth={1.75} />
);
