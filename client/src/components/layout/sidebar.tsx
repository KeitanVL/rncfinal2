import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  FileText, 
  Settings,
  BarChart3,
  LogOut,
  ChevronRight,
  MessageSquare,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import logoOpus from "@assets/Logo Grupo OPUS - azul escuro.azul claro_1754612919536.png";
import { Button } from "@/components/ui/button";

const navigationItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "RNCs", href: "/rncs", icon: FileText },
  { name: "Ações 5W2H", href: "/planos-acao", icon: MessageSquare },
  { name: "Avaliações", href: "/avaliacoes", icon: UserCheck },
  { name: "Configurações", href: "/configuracoes", icon: Settings },
];

export function Sidebar() {
  const [location] = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  return (
    <div className="w-72 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 border-r border-slate-200/60 dark:border-slate-700/60 h-screen flex flex-col shadow-xl">
      {/* Logo Section - Compacta */}
      <div className="p-6 flex items-center justify-center">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 shadow-soft">
          <img 
            src={logoOpus} 
            alt="Grupo OPUS" 
            className="w-28 h-auto"
          />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        {navigationItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <div
                data-testid={`link-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                className={cn(
                  "group relative flex items-center gap-4 px-4 py-3.5 rounded-xl cursor-pointer transition-smooth overflow-hidden",
                  isActive
                    ? "bg-white dark:bg-slate-800 shadow-soft"
                    : "hover:bg-white/50 dark:hover:bg-slate-800/50 hover:shadow-soft"
                )}
              >
                {/* Active bar - OPUS Blue */}
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 rounded-r-full bg-[#1e3a8a]" />
                )}
                
                {/* Icon with OPUS blue when active */}
                <div className={cn(
                  "flex items-center justify-center w-10 h-10 rounded-xl transition-smooth",
                  isActive
                    ? "bg-[#1e3a8a] shadow-md"
                    : "bg-slate-100 dark:bg-slate-700/50 group-hover:scale-110"
                )}>
                  <item.icon className={cn(
                    "w-5 h-5 transition-smooth",
                    isActive ? "text-white" : "text-slate-600 dark:text-slate-400"
                  )} />
                </div>
                
                {/* Text */}
                <span className={cn(
                  "text-sm font-medium transition-smooth flex-1",
                  isActive 
                    ? "text-slate-900 dark:text-white font-semibold" 
                    : "text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white"
                )}>
                  {item.name}
                </span>
                
                {/* Arrow indicator when active */}
                {isActive && (
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Section - Logout */}
      <div className="p-4 border-t border-slate-200/60 dark:border-slate-700/60">
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="w-full justify-start gap-3 px-4 py-3 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-smooth"
          data-testid="button-logout"
        >
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-red-50 dark:bg-red-900/20">
            <LogOut className="w-5 h-5 text-red-600 dark:text-red-400" />
          </div>
          <span className="text-sm font-medium">Sair</span>
        </Button>
      </div>
    </div>
  );
}
