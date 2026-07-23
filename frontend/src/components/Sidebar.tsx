"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Network, Stethoscope, BookOpen, Briefcase, FileText, Settings, Activity } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Dependency Intel", href: "/dependencies", icon: Network },
  { name: "AI Investigator", href: "/investigator", icon: Stethoscope },
  { name: "Business Impact", href: "/business", icon: Briefcase },
  { name: "Runbook", href: "/runbook", icon: BookOpen },
  { name: "Postmortem", href: "/postmortem", icon: FileText },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 flex-shrink-0 border-r border-white/5 bg-background/80 backdrop-blur-xl flex flex-col z-50">
      <div className="h-16 flex items-center px-6 border-b border-white/5">
        <Activity className="h-6 w-6 text-primary mr-3 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
        <span className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">ObserveAI</span>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group relative overflow-hidden",
                isActive
                  ? "bg-primary/10 text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}
            >
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-r-md shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
              )}
              <item.icon className={cn("mr-3 h-5 w-5 transition-colors", isActive ? "text-blue-400" : "text-gray-500 group-hover:text-gray-300")} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5">
        <button className="flex items-center w-full px-3 py-2 text-sm font-medium text-muted-foreground rounded-lg hover:bg-white/5 transition-colors">
          <Settings className="mr-3 h-5 w-5 text-gray-500" />
          Settings
        </button>
      </div>
    </aside>
  );
}
