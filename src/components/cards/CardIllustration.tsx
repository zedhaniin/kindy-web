import {
  Award,
  BatteryCharging,
  BookOpen,
  Cloud,
  CloudSun,
  Compass,
  Crown,
  Droplets,
  Feather,
  Flame,
  Flower2,
  Gem,
  Gift,
  Heart,
  HeartHandshake,
  Home,
  Lightbulb,
  Megaphone,
  Rocket,
  ShieldCheck,
  Smile,
  Sparkles,
  Sprout,
  Star,
  Sun,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  sun: Sun,
  droplets: Droplets,
  "heart-handshake": HeartHandshake,
  "battery-charging": BatteryCharging,
  feather: Feather,
  sparkles: Sparkles,
  wind: Wind,
  sprout: Sprout,
  star: Star,
  "cloud-sun": CloudSun,
  smile: Smile,
  compass: Compass,
  heart: Heart,
  "shield-check": ShieldCheck,
  "flower-2": Flower2,
  lightbulb: Lightbulb,
  gem: Gem,
  cloud: Cloud,
  "book-open": BookOpen,
  award: Award,
  zap: Zap,
  rocket: Rocket,
  megaphone: Megaphone,
  home: Home,
  crown: Crown,
  flame: Flame,
  gift: Gift,
};

export function CardIllustration({
  iconKey,
  className = "h-6 w-6",
}: {
  iconKey: string;
  className?: string;
}) {
  const Icon = ICON_MAP[iconKey] ?? Sparkles;
  return <Icon className={className} />;
}
