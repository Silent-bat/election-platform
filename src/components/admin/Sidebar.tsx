'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Vote, 
  Users, 
  BarChart, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  FileText,
  LogOut
} from 'lucide-react';
import { signOut } from 'next-auth/react';
import { cn } from '@/lib/utils';

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
};

const navItems: NavItem[] = [
  {
    label: 'Tableau de bord',
    href: '/admin',
    icon: <LayoutDashboard className="h-5 w-5" />,
  },
  {
    label: 'Elections',
    href: '/admin/elections',
    icon: <Vote className="h-5 w-5" />,
  },
  {
    label: 'Utilisateurs',
    href: '/admin/users',
    icon: <Users className="h-5 w-5" />,
  },
  {
    label: 'Statistiques',
    href: '/admin/statistics',
    icon: <BarChart className="h-5 w-5" />,
  },
  {
    label: 'Rapports',
    href: '/admin/reports',
    icon: <FileText className="h-5 w-5" />,
  },
  {
    label: 'Paramètres',
    href: '/admin/settings',
    icon: <Settings className="h-5 w-5" />,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const handleSignOut = () => {
    signOut({ callbackUrl: '/login' });
  };

  return (
    <div 
      className={cn(
        "bg-white border-r border-gray-200 transition-all duration-300 flex flex-col",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="p-4 border-b flex items-center justify-between">
        {!collapsed && (
          <Link href="/admin" className="font-bold text-xl text-blue-600">
            Election Admin
          </Link>
        )}
        <button 
          onClick={toggleSidebar}
          className="p-1 rounded-md hover:bg-gray-100 text-gray-500"
        >
          {collapsed ? <ChevronRight /> : <ChevronLeft />}
        </button>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 pt-4">
        <ul className="space-y-1 px-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center py-2 px-3 rounded-md transition-colors",
                    isActive 
                      ? "bg-blue-50 text-blue-700" 
                      : "text-gray-700 hover:bg-gray-100",
                    collapsed ? "justify-center" : ""
                  )}
                >
                  <div className={cn("", collapsed ? "mx-auto" : "mr-3")}>
                    {item.icon}
                  </div>
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      
      {/* Logout button */}
      <div className="p-4 border-t mt-auto">
        <button
          onClick={handleSignOut}
          className={cn(
            "flex items-center py-3 px-3 bg-red-50 text-red-600 rounded-md transition-colors hover:bg-red-100 w-full",
            collapsed ? "justify-center" : ""
          )}
        >
          <LogOut className={cn("h-5 w-5", collapsed ? "mx-auto" : "mr-3")} />
          {!collapsed && <span className="font-medium">Déconnexion</span>}
        </button>
      </div>
    </div>
  );
} 