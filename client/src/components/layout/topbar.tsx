import { useLocation, Link } from "wouter";
import { LayoutDashboard, FileText, BarChart3, Users, Settings, ChevronDown, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navigationItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "RNCs", href: "/rncs", icon: FileText },
  { name: "Ações", href: "/action-plan", icon: BarChart3 },
  { name: "Usuários", href: "/users", icon: Users },
  { name: "Configurações", href: "/configuracoes", icon: Settings },
];

export function Topbar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="bg-[#1e3a8a] border-b border-[#1e40af] px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Logo e Título */}
        <div>
          <h1 className="text-xl font-bold text-white">RNC</h1>
          <p className="text-xs text-blue-200">Sistema de Gestão de Não Conformidades</p>
        </div>

        {/* Navegação Central */}
        <nav className="flex items-center gap-2">
          {navigationItems.slice(0, 2).map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <Button
                  variant="ghost"
                  className={`text-white hover:bg-[#1e40af] rounded-none ${
                    isActive ? "bg-[#1e40af]" : ""
                  }`}
                  data-testid={`topbar-${item.name.toLowerCase()}`}
                >
                  <item.icon className="w-4 h-4 mr-2" />
                  {item.name}
                </Button>
              </Link>
            );
          })}
        </nav>

        {/* Informações do Usuário */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="text-white hover:bg-[#1e40af] rounded-none">
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-white">{user?.role === 'admin' ? 'Administrador' : 'Usuário'}</p>
                  <p className="text-xs text-blue-200">{user?.email || 'admin@grupoopus.com'}</p>
                </div>
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                  <span className="text-[#1e3a8a] font-bold text-sm">
                    {user?.name ? getInitials(user.name) : 'A'}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-blue-200" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem asChild>
              <Link href="/profile">
                <Users className="w-4 h-4 mr-2" />
                Meu Perfil
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/configuracoes">
                <Settings className="w-4 h-4 mr-2" />
                Configurações
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-red-600">
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
