import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { 
  Menu, 
  LayoutDashboard, 
  FileText, 
  PlusCircle, 
  BarChart3, 
  Users, 
  Settings,
  LogOut 
} from "lucide-react";
import { cn } from "@/lib/utils";
import logoOpus from "@assets/Logo Grupo OPUS - azul escuro.azul claro_1754612919536.png";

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
    name: "Ações", 
    href: "/action-plan", 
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
    href: "/configuracoes", 
    icon: Settings,
    description: "Configurações do sistema"
  },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-primary text-white border-b border-gray-200">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center space-x-3">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="p-6 border-b">
                  <div className="text-center">
                    <img 
                      src={logoOpus} 
                      alt="Grupo OPUS" 
                      className="h-24 w-auto object-contain mx-auto mb-3"
                    />
                    <p className="text-sm text-gray-500">Sistema RNC</p>
                  </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2">
                  {navigationItems.map((item) => {
                    const isActive = location === item.href;
                    return (
                      <Link key={item.name} href={item.href}>
                        <div
                          className={cn(
                            "flex items-center space-x-3 px-3 py-3 rounded-lg transition-all cursor-pointer",
                            isActive
                              ? "bg-primary text-white"
                              : "text-gray-700 hover:bg-gray-100"
                          )}
                          onClick={() => setOpen(false)}
                        >
                          <item.icon className="h-5 w-5 flex-shrink-0" />
                          <div className="flex-1">
                            <span className="text-sm font-medium">{item.name}</span>
                            <p className="text-xs text-gray-500">{item.description}</p>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </nav>

                {/* User section */}
                <div className="p-4 border-t">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-primary">{user?.name?.charAt(0)}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{user?.name}</p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={logout}
                    className="w-full"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sair
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          
          <div>
            <span className="font-semibold text-lg">RNC</span>
            <span className="text-xs opacity-80 block">Sistema de Gestão</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <div className="text-xs text-right">
            <div className="font-medium">{user?.name}</div>
          </div>
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
            <span className="text-sm font-medium">{user?.name?.charAt(0)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}