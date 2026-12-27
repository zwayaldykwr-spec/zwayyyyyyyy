import {
  Armchair,
  Award,
  Box,
  Briefcase,
  Building,
  Building2,
  CheckCircle2,
  Coffee,
  Compass,
  Cpu,
  Crown,
  Diamond,
  Flame,
  Gamepad2,
  Gem,
  Glasses,
  Globe,
  Hammer,
  Heart,
  Home,
  Hotel,
  KeyRound,
  Landmark,
  Layers,
  Lightbulb,
  Palette,
  PenTool,
  Ruler,
  Shield,
  Sofa,
  Sparkles,
  Star,
  Store,
  Trophy,
  Users,
  UtensilsCrossed,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export interface CuratedIconEntry {
  name: string;
  labelAr: string;
  Icon: LucideIcon;
}

export const CURATED_ICONS: readonly CuratedIconEntry[] = [
  { name: 'Building2', labelAr: 'شركة / مبنى', Icon: Building2 },
  { name: 'Building', labelAr: 'برج تجاري', Icon: Building },
  { name: 'Landmark', labelAr: 'مؤسسة / بنك', Icon: Landmark },
  { name: 'Hotel', labelAr: 'فندق وضيافة', Icon: Hotel },
  { name: 'Home', labelAr: 'منازل وفلل', Icon: Home },
  { name: 'Store', labelAr: 'متجر ومعرض', Icon: Store },
  { name: 'UtensilsCrossed', labelAr: 'مطاعم', Icon: UtensilsCrossed },
  { name: 'Coffee', labelAr: 'كافيه وقهوة', Icon: Coffee },
  { name: 'Armchair', labelAr: 'أثاث راقٍ', Icon: Armchair },
  { name: 'Sofa', labelAr: 'مجالس فاخرة', Icon: Sofa },
  { name: 'Crown', labelAr: 'فخامة / VIP', Icon: Crown },
  { name: 'Gem', labelAr: 'مجوهرات وذهب', Icon: Gem },
  { name: 'Diamond', labelAr: 'ماسة معمارية', Icon: Diamond },
  { name: 'Award', labelAr: 'شريك متميز', Icon: Award },
  { name: 'Trophy', labelAr: 'إنجاز وريادة', Icon: Trophy },
  { name: 'Briefcase', labelAr: 'أعمال وتجارة', Icon: Briefcase },
  { name: 'Shield', labelAr: 'تأمين وحماية', Icon: Shield },
  { name: 'Compass', labelAr: 'تصميم هندسي', Icon: Compass },
  { name: 'Ruler', labelAr: 'مقاييس ودقة', Icon: Ruler },
  { name: 'PenTool', labelAr: 'إبداع ورسم', Icon: PenTool },
  { name: 'Palette', labelAr: 'ألوان وديكور', Icon: Palette },
  { name: 'Layers', labelAr: 'خامات وطبقات', Icon: Layers },
  { name: 'Box', labelAr: 'مجسم 3D', Icon: Box },
  { name: 'Glasses', labelAr: 'واقع افتراضي', Icon: Glasses },
  { name: 'Gamepad2', labelAr: 'غرف الألعاب', Icon: Gamepad2 },
  { name: 'KeyRound', labelAr: 'تسليم مفتاح', Icon: KeyRound },
  { name: 'Hammer', labelAr: 'تنفيذ ومقاولات', Icon: Hammer },
  { name: 'Wrench', labelAr: 'صيانة وتجهيز', Icon: Wrench },
  { name: 'Zap', labelAr: 'كهرباء وطاقة', Icon: Zap },
  { name: 'Lightbulb', labelAr: 'إضاءة ذكية', Icon: Lightbulb },
  { name: 'Cpu', labelAr: 'تقنية حديثة', Icon: Cpu },
  { name: 'Globe', labelAr: 'سفر ودولي', Icon: Globe },
  { name: 'Sparkles', labelAr: 'لمسة إبداعية', Icon: Sparkles },
  { name: 'Star', labelAr: 'نجمة تميز', Icon: Star },
  { name: 'Flame', labelAr: 'طاقة وحضور', Icon: Flame },
  { name: 'Users', labelAr: 'فريق وعملاء', Icon: Users },
  { name: 'Heart', labelAr: 'ثقة وعناية', Icon: Heart },
  { name: 'CheckCircle2', labelAr: 'جودة معتمدة', Icon: CheckCircle2 },
] as const;

const ICON_MAP = new Map<string, LucideIcon>(
  CURATED_ICONS.map((entry) => [entry.name, entry.Icon])
);

export function getLucideIconByName(name?: string): LucideIcon | null {
  if (!name) return null;
  return ICON_MAP.get(name) ?? null;
}

export function DynamicLucideIcon({
  name,
  className = 'w-4 h-4',
  strokeWidth = 1.75,
  fallback = Sparkles,
}: {
  name?: string;
  className?: string;
  strokeWidth?: number;
  fallback?: LucideIcon;
}) {
  const Icon = (name ? ICON_MAP.get(name) : null) || fallback;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
