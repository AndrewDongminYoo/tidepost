import {
  Camera,
  Map as MapIcon,
  NotebookTabs,
  Volume2,
  VolumeX,
  Settings2,
  X,
  Sun,
  Moon,
  Navigation,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  MapPin,
  ArrowRight,
  Mail,
  MailOpen,
  CircleHelp,
  Plus,
  Minus,
  Anchor,
  Ship,
  Compass,
  Download,
  Timer,
  Check,
  MoveRight,
  Wind,
  CloudRain,
  Sparkles,
  Fish,
  ChevronDown,
  Send,
  Pause,
  RotateCcw,
  Image,
  Pencil,
  Stamp,
  Star,
  Shell,
  CameraOff,
  Menu,
  Hand,
  Waves,
  MousePointerClick,
  CircleCheck,
  Snowflake,
  Music2,
  FolderOpen,
  ArrowLeft,
  Radio,
  Fullscreen,
  Minimize,
  Bell,
  Save,
  Trash2,
  Share2,
  Palette,
  LockKeyhole,
  Ellipsis,
  Undo2,
  Move,
  CircleArrowRight,
  Sailboat,
  Album,
  ScanLine,
  Aperture,
  ZoomIn,
  ZoomOut,
  CircleDot,
  Binoculars,
  Clock3,
  type IconNode,
} from 'lucide'
const glyphs = {
  Camera,
  Map: MapIcon,
  NotebookTabs,
  Volume2,
  VolumeX,
  Settings2,
  X,
  Sun,
  Moon,
  Navigation,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  MapPin,
  ArrowRight,
  Mail,
  MailOpen,
  CircleHelp,
  Plus,
  Minus,
  Anchor,
  Ship,
  Compass,
  Download,
  Timer,
  Check,
  MoveRight,
  Wind,
  CloudRain,
  Sparkles,
  Fish,
  ChevronDown,
  Send,
  Pause,
  RotateCcw,
  Image,
  Pencil,
  Stamp,
  Star,
  Shell,
  CameraOff,
  Menu,
  Hand,
  Waves,
  MousePointerClick,
  CircleCheck,
  Snowflake,
  Music2,
  FolderOpen,
  ArrowLeft,
  Radio,
  Fullscreen,
  Minimize,
  Bell,
  Save,
  Trash2,
  Share2,
  Palette,
  LockKeyhole,
  Ellipsis,
  Undo2,
  Move,
  CircleArrowRight,
  Sailboat,
  Album,
  ScanLine,
  Aperture,
  ZoomIn,
  ZoomOut,
  CircleDot,
  Binoculars,
  Clock3,
}
export type Icon = keyof typeof glyphs
export function icon(name: Icon, size = 21, weight = 2.1) {
  const glyph: IconNode = glyphs[name]
  const inner = glyph
    .map(([tag, attrs]) => {
      const props = Object.entries(attrs)
        .filter(([k]) => k !== 'key')
        .map(([k, v]) => k + '="' + v + '"')
        .join(' ')
      return '<' + tag + ' ' + props + ' />'
    })
    .join('')
  return (
    '<svg viewBox="0 0 24 24" width="' +
    size +
    '" height="' +
    size +
    '" stroke="currentColor" stroke-width="' +
    weight +
    '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="glyph" fill="none">' +
    inner +
    '</svg>'
  )
}
export function circle(action: string, label: string, glyph: Icon, extra = '', size = 22) {
  return (
    '<button class="circle ' +
    extra +
    '" type="button" data-do="' +
    action +
    '" aria-label="' +
    label +
    '" data-hint="' +
    label +
    '">' +
    icon(glyph, size) +
    '</button>'
  )
}
export function escapeHTML(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
export function pad(n: number) {
  return String(n).padStart(2, '0')
}
