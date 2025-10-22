import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import { 
  LayoutDashboard, 
  FileText, 
  Settings,
  ChevronDown,
  User,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

const topNavigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "RNCs", href: "/rncs", icon: FileText },
];

export function Header({ title, subtitle }: HeaderProps) {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <div className="bg-white border-b border-gray-200">
      {/* Top Navigation Bar */}
      <div className="bg-primary text-white px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="flex items-center">
              <div>
                <span className="font-semibold text-lg">RNC</span>
                <span className="text-xs opacity-80 block">Sistema de Gestão de Não Conformidades</span>
              </div>
            </div>
            
            <nav className="hidden md:flex items-center space-x-1">
              {topNavigation.map((item) => {
                const isActive = location === item.href;
                return (
                  <Link key={item.name} href={item.href}>
                    <div
                      className={cn(
                        "flex items-center space-x-2 px-3 py-2 rounded transition-colors cursor-pointer text-sm",
                        isActive
                          ? "bg-white/20 text-white"
                          : "text-white/80 hover:text-white hover:bg-white/10"
                      )}
                    >
                      <item.icon className="w-4 h-4" />
                      <span>{item.name}</span>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-xs text-white/80">
              <span className="font-medium">Administrador</span>
              <br />
              <span>{user?.email}</span>
            </div>
            <div className="relative">
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center space-x-2 cursor-pointer hover:bg-white/10 rounded px-2 py-1 transition-colors"
              >
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium">{user?.name?.charAt(0)}</span>
                </div>
                <ChevronDown className={cn("w-4 h-4 text-white/60 transition-transform", isDropdownOpen && "rotate-180")} />
              </button>
              
              {/* Dropdown menu */}
              {isDropdownOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setIsDropdownOpen(false)}
                  ></div>
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 animate-in slide-in-from-top-2">
                    <div className="px-4 py-2 text-sm text-gray-700 border-b">
                      <div className="font-medium">{user?.name}</div>
                      <div className="text-xs text-gray-500">{user?.email}</div>
                    </div>
                    <button 
                      onClick={() => {
                        setLocation("/profile");
                        setIsDropdownOpen(false);
                      }}
                      className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <User className="w-4 h-4 mr-2" />
                      Perfil
                    </button>
                    <button 
                      onClick={() => {
                        setLocation("/users");
                        setIsDropdownOpen(false);
                      }}
                      className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Gestão de Usuários
                    </button>
                    <div className="border-t">
                      <button 
                        onClick={() => {
                          logout();
                          setIsDropdownOpen(false);
                        }}
                        className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Sair
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Page Header */}
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {subtitle || (
                <>
                  {title === "Dashboard" && "Visão geral do sistema de gestão de não conformidades"}
                  {title === "Lista de RNCs" && "Gerencie todas as não conformidades registradas"}
                  {title === "Nova RNC" && "Registre uma nova não conformidade no sistema"}
                  {title === "Gestão de Usuários" && "Administre usuários e permissões do sistema"}
                  {title === "Relatórios" && "Analise dados e gere relatórios personalizados"}
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
