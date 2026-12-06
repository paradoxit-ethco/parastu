import {
  Activity, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown,
  ChevronRight, CircleHelp, Clock3, Compass, GraduationCap, Lightbulb,
  LogOut, MessageCircle, Moon, Plus, RotateCcw, Search, Send, Sparkles, Sun, Target, X, Zap
} from 'lucide-react';

const icons = {
  activity: Activity,
  arrowRight: ArrowRight,
  arrowUpRight: ArrowUpRight,
  book: BookOpen,
  check: Check,
  chevronDown: ChevronDown,
  chevronRight: ChevronRight,
  help: CircleHelp,
  clock: Clock3,
  compass: Compass,
  graduation: GraduationCap,
  idea: Lightbulb,
  message: MessageCircle,
  logout: LogOut,
  moon: Moon,
  plus: Plus,
  reset: RotateCcw,
  search: Search,
  send: Send,
  sparkles: Sparkles,
  sun: Sun,
  target: Target,
  close: X,
  zap: Zap
};

export default function Icon({ name, size = 18, strokeWidth = 1.8, className }) {
  const Glyph = icons[name] ?? Sparkles;
  return <Glyph aria-hidden="true" size={size} strokeWidth={strokeWidth} className={className} />;
}
