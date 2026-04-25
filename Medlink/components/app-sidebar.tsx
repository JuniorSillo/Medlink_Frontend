"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Boxes,
  Brain,
  CalendarDays,
  FileText,
  LayoutDashboard,
  MessageSquare,
  MonitorSmartphone,
  Pill,
  ScrollText,
  ShieldCheck,
  Siren,
  Stethoscope,
  Users,
  Video,
} from "lucide-react";
import { MedLinkLogo } from "./medlink-logo";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/types";

type NavItem = {
  href: string;
  label: string;
  icon: any;
  roles: Role[];
  group?: string;
  badge?: string;
};

const NAV: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: ["receptionist", "nurse", "doctor", "admin"],
  },
  // Clinical
  {
    href: "/patients",
    label: "Patients",
    icon: Users,
    roles: ["receptionist", "nurse", "doctor", "admin"],
    group: "Clinical",
  },
  {
    href: "/triage",
    label: "Triage (SATS)",
    icon: Siren,
    roles: ["nurse", "doctor", "admin"],
    group: "Clinical",
  },
  {
    href: "/vitals",
    label: "Vital Signs",
    icon: Activity,
    roles: ["nurse", "doctor", "admin"],
    group: "Clinical",
  },
  {
    href: "/prescriptions",
    label: "Prescriptions",
    icon: Pill,
    roles: ["doctor", "admin"],
    group: "Clinical",
  },
  {
    href: "/medications",
    label: "Adherence",
    icon: ScrollText,
    roles: ["nurse", "doctor", "admin"],
    group: "Clinical",
  },
  {
    href: "/records",
    label: "Medical Records",
    icon: FileText,
    roles: ["doctor", "nurse", "admin"],
    group: "Clinical",
  },
  {
    href: "/appointments",
    label: "Appointments",
    icon: CalendarDays,
    roles: ["receptionist", "doctor", "nurse", "admin"],
    group: "Clinical",
  },
  {
    href: "/diagnostics",
    label: "AI Diagnostics",
    icon: Brain,
    roles: ["doctor", "nurse", "admin"],
    group: "Clinical",
  },
  {
    href: "/telemedicine",
    label: "Telemedicine",
    icon: Video,
    roles: ["doctor", "nurse", "admin"],
    group: "Clinical",
  },
  // Operations
  {
    href: "/analytics",
    label: "Analytics",
    icon: BarChart3,
    roles: ["doctor", "admin"],
    group: "Operations",
  },
  {
    href: "/inventory",
    label: "Inventory",
    icon: Boxes,
    roles: ["nurse", "admin"],
    group: "Operations",
  },
  {
    href: "/waiting-room",
    label: "Waiting Room Display",
    icon: MonitorSmartphone,
    roles: ["receptionist", "nurse", "admin"],
    group: "Operations",
  },
  {
    href: "/chat",
    label: "Chat",
    icon: MessageSquare,
    roles: ["receptionist", "nurse", "doctor", "admin"],
    group: "Operations",
  },
  {
    href: "/admin",
    label: "Admin & Audit",
    icon: ShieldCheck,
    roles: ["admin"],
    group: "Operations",
  },
];

export function AppSidebar({
  role,
  onNavigate,
}: {
  role: Role;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  const filtered = NAV.filter((n) => n.roles.includes(role));
  const main = filtered.filter((n) => !n.group);
  const groups = ["Clinical", "Operations"];

  return (
    <aside className="flex h-full w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center border-b border-sidebar-border px-4">
        <Link href="/dashboard" className="flex items-center">
          <MedLinkLogo />
        </Link>
      </div>
      <nav className="clinical-scroll flex-1 overflow-y-auto px-3 py-4">
        <div className="flex flex-col gap-1">
          {main.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              active={pathname === item.href}
              onClick={onNavigate}
            />
          ))}
        </div>
        {groups.map((g) => {
          const items = filtered.filter((n) => n.group === g);
          if (items.length === 0) return null;
          return (
            <div key={g} className="mt-6 flex flex-col gap-1">
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {g}
              </p>
              {items.map((item) => (
                <NavLink
                  key={item.href}
                  item={item}
                  active={pathname === item.href}
                  onClick={onNavigate}
                />
              ))}
            </div>
          );
        })}
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-start gap-2 rounded-md bg-sidebar-accent p-2 text-xs">
          <Stethoscope className="mt-0.5 h-4 w-4 text-primary" />
          <div className="leading-snug">
            <p className="font-medium text-sidebar-accent-foreground">
              SATS compliance 98%
            </p>
            <p className="text-muted-foreground">Last audit: today</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

function NavLink({
  item,
  active,
  onClick,
}: {
  item: NavItem;
  active: boolean;
  onClick?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
          : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
      )}
    >
      <Icon
        className={cn(
          "h-4 w-4",
          active ? "text-primary" : "text-muted-foreground"
        )}
      />
      <span className="flex-1">{item.label}</span>
      {item.badge && (
        <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] text-primary-foreground">
          {item.badge}
        </span>
      )}
    </Link>
  );
}
