import {
  LayoutDashboard,
  Wallet,
  PhoneCall,
  PackageSearch,
  CalendarDays,
  ActivitySquare,
  BarChart3,
  MessageSquare,
  type LucideIcon,
} from 'lucide-react';

export type AdminNavSection = 'Overview' | 'Operations' | 'Insights';

export interface AdminNavItem {
  text: string;
  /** One-word label used in the compact tab bar. */
  shortText: string;
  path: string;
  icon: LucideIcon;
  section: AdminNavSection;
  /** When true, only super-admins see this. */
  superAdminOnly?: boolean;
}

export const ADMIN_NAV_SECTIONS: AdminNavSection[] = ['Overview', 'Operations', 'Insights'];

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { text: 'Dashboard', shortText: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, section: 'Overview' },
  { text: 'Sales & Financials', shortText: 'Sales', path: '/sales', icon: Wallet, section: 'Operations' },
  { text: 'WhatsApp Approvals', shortText: 'Approvals', path: '/whatsapp-approvals', icon: MessageSquare, section: 'Operations' },
  { text: 'Appointments', shortText: 'Calendar', path: '/appointments', icon: CalendarDays, section: 'Operations' },
  { text: 'Call Management', shortText: 'Calls', path: '/calls', icon: PhoneCall, section: 'Operations' },
  { text: 'Inventory', shortText: 'Inventory', path: '/inventory', icon: PackageSearch, section: 'Operations' },
  { text: 'Activity Logs', shortText: 'Activity', path: '/activity', icon: ActivitySquare, section: 'Insights' },
  { text: 'CRM Reports', shortText: 'Reports', path: '/reports', icon: BarChart3, section: 'Insights' },
];

/** Sections shown as tabs on compact widths; the rest live under "More". */
export const TAB_BAR_PATHS = ['/dashboard', '/sales', '/whatsapp-approvals', '/appointments'];

export const APPROVALS_PATH = '/whatsapp-approvals';

export function isNavItemActive(pathname: string | null, path: string): boolean {
  return pathname === path || (pathname?.startsWith(path + '/') ?? false);
}
