import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  FileText, 
  PlusCircle, 
  Search, 
  Settings,
  ChevronLeft,
  ChevronRight,
  User,
  Users,
  BarChart3
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navigationItems = [
  { 
    name: "Dashboard", 
    href: "/dashboard", 
    icon: LayoutDashboard,
    description: "Visão geral do sistema"
  },
  { 
    name: "RNCs", 
    href: "/rncs", 
    icon: FileText,
    description: "Lista de não conformidades"
  },
  { 
    name: "Nova RNC", 
    href: "/create-rnc", 
    icon: PlusCircle,
    description: "Criar nova RNC"
  },
  { 
    name: "Análise", 
    href: "/analysis", 
    icon: Search,
    description: "Análise de dados"
  },
  { 
    name: "Ações", 
    href: "/actions", 
    icon: BarChart3,
    description: "Planos de ação"
  },
  { 
    name: "Usuários", 
    href: "/users", 
    icon: Users,
    description: "Gestão de usuários"
  },
  { 
    name: "Configurações", 
    href: "/config", 
    icon: Settings,
    description: "Configurações do sistema"
  },
];

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const [location] = useLocation();

  return (
    <div
      className={cn(
        "bg-white border-r border-gray-200 transition-all duration-300 ease-in-out flex flex-col h-full",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* Header com botão de toggle */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-gray-900">Menu</h2>
                <p className="text-xs text-gray-500">Navegação</p>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className="h-8 w-8 p-0"
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Lista de navegação */}
      <nav className="flex-1 p-3 space-y-1">
        {navigationItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <div
                className={cn(
                  "flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200 cursor-pointer group relative",
                  isActive
                    ? "bg-primary text-white shadow-sm"
                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                )}
              >
                <item.icon 
                  className={cn(
                    "h-5 w-5 flex-shrink-0",
                    isActive ? "text-white" : "text-gray-500 group-hover:text-gray-700"
                  )} 
                />
                {!isCollapsed && (
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium">{item.name}</span>
                    <p className={cn(
                      "text-xs truncate",
                      isActive ? "text-white/80" : "text-gray-500"
                    )}>
                      {item.description}
                    </p>
                  </div>
                )}
                
                {/* Tooltip para quando está recolhido */}
                {isCollapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                    {item.name}
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer da sidebar */}
      <div className="p-3 border-t border-gray-200">
        <div className={cn(
          "flex items-center space-x-3 px-3 py-2 text-gray-600",
          isCollapsed ? "justify-center" : ""
        )}>
          <User className="h-5 w-5 flex-shrink-0" />
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">Administrador</p>
              <p className="text-xs text-gray-500 truncate">Sistema ativo</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}