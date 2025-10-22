import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Mail, 
  Calendar, 
  Shield, 
  Activity,
  Upload,
  Edit3,
  Save,
  Moon,
  Sun,
  Monitor
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/hooks/use-theme";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function ProfilePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { theme, setTheme, actualTheme } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "(11) 99999-9999",
    department: "Qualidade",
    position: "Analista de Qualidade",
    bio: "Especialista em gestão de não conformidades com 5 anos de experiência em sistemas de qualidade corporativa.",
    location: "São Paulo, SP",
    employeeId: "EMP-001",
  });

  const handleSave = () => {
    toast({
      title: "Perfil atualizado",
      description: "Suas informações foram salvas com sucesso.",
    });
    setIsEditing(false);
  };

  const activities = [
    {
      id: 1,
      action: "Criou RNC #2025-005",
      date: new Date(2025, 0, 6),
      type: "create"
    },
    {
      id: 2,
      action: "Finalizou análise da RNC #2025-003",
      date: new Date(2025, 0, 5),
      type: "analysis"
    },
    {
      id: 3,
      action: "Atualizou plano de ação da RNC #2025-001",
      date: new Date(2025, 0, 4),
      type: "update"
    },
    {
      id: 4,
      action: "Aprovou correção da RNC #2024-095",
      date: new Date(2025, 0, 3),
      type: "approve"
    }
  ];

  const stats = [
    { label: "RNCs Criadas", value: "12", period: "Este mês" },
    { label: "Análises Concluídas", value: "8", period: "Este mês" },
    { label: "Taxa de Resolução", value: "95%", period: "Últimos 3 meses" },
    { label: "Tempo Médio", value: "3.2 dias", period: "Para análise" }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <User className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold text-gray-900">Meu Perfil</h1>
        </div>
        <Button 
          onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          variant={isEditing ? "default" : "outline"}
        >
          {isEditing ? (
            <>
              <Save className="w-4 h-4 mr-2" />
              Salvar
            </>
          ) : (
            <>
              <Edit3 className="w-4 h-4 mr-2" />
              Editar
            </>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Information */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações Pessoais</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start space-x-6 mb-6">
                <div className="relative">
                  <Avatar className="w-20 h-20">
                    <AvatarImage src="" />
                    <AvatarFallback className="text-lg font-semibold bg-primary/10 text-primary">
                      {profile.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  {isEditing && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0"
                    >
                      <Upload className="w-3 h-3" />
                    </Button>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h2 className="text-xl font-semibold">{profile.name}</h2>
                    <Badge variant="secondary">{user?.role === "admin" ? "Administrador" : "Usuário"}</Badge>
                  </div>
                  <p className="text-gray-600 mb-1">{profile.position}</p>
                  <p className="text-sm text-gray-500">{profile.department} • {profile.location}</p>
                  <p className="text-xs text-gray-400 mt-2">ID: {profile.employeeId}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Nome Completo</Label>
                  <Input
                    id="name"
                    value={profile.name}
                    onChange={(e) => setProfile({...profile, name: e.target.value})}
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({...profile, email: e.target.value})}
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Telefone</Label>
                  <Input
                    id="phone"
                    value={profile.phone}
                    onChange={(e) => setProfile({...profile, phone: e.target.value})}
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label htmlFor="position">Cargo</Label>
                  <Input
                    id="position"
                    value={profile.position}
                    onChange={(e) => setProfile({...profile, position: e.target.value})}
                    disabled={!isEditing}
                  />
                </div>
              </div>

              <div className="mt-4">
                <Label htmlFor="bio">Sobre</Label>
                <Textarea
                  id="bio"
                  value={profile.bio}
                  onChange={(e) => setProfile({...profile, bio: e.target.value})}
                  disabled={!isEditing}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="w-5 h-5" />
                <span>Atividade Recente</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div key={activity.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className={`w-2 h-2 rounded-full ${
                      activity.type === 'create' ? 'bg-green-500' :
                      activity.type === 'analysis' ? 'bg-blue-500' :
                      activity.type === 'update' ? 'bg-yellow-500' :
                      'bg-purple-500'
                    }`} />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.action}</p>
                      <p className="text-xs text-gray-500">
                        {format(activity.date, "d 'de' MMMM, HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Statistics and Quick Info */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Estatísticas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {stats.map((stat, index) => (
                <div key={index} className="bg-gray-50 p-3 rounded-lg">
                  <div className="text-2xl font-bold text-primary">{stat.value}</div>
                  <div className="text-sm font-medium text-gray-900">{stat.label}</div>
                  <div className="text-xs text-gray-500">{stat.period}</div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informações da Conta</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-sm font-medium">Email verificado</p>
                  <p className="text-xs text-gray-500">{profile.email}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Calendar className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-sm font-medium">Membro desde</p>
                  <p className="text-xs text-gray-500">Janeiro 2024</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Shield className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-sm font-medium">Nível de acesso</p>
                  <p className="text-xs text-gray-500">
                    {user?.role === "admin" ? "Administrador completo" : "Usuário padrão"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Preferências de Aparência</CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <Label className="text-base font-medium">Modo de Exibição</Label>
                <p className="text-sm text-gray-500 mb-4">Escolha como deseja visualizar o sistema</p>
                
                <div className="grid grid-cols-1 gap-3">
                  <button
                    onClick={() => setTheme("light")}
                    className={`flex items-center space-x-3 p-3 rounded-lg border transition-colors ${
                      theme === "light" 
                        ? "border-primary bg-primary/5 text-primary" 
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Sun className="w-5 h-5" />
                    <div className="flex-1 text-left">
                      <div className="font-medium">Modo Claro</div>
                      <div className="text-sm text-gray-500">Interface clara e tradicional</div>
                    </div>
                  </button>
                  
                  <button
                    onClick={() => setTheme("dark")}
                    className={`flex items-center space-x-3 p-3 rounded-lg border transition-colors ${
                      theme === "dark" 
                        ? "border-primary bg-primary/5 text-primary" 
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Moon className="w-5 h-5" />
                    <div className="flex-1 text-left">
                      <div className="font-medium">Modo Escuro</div>
                      <div className="text-sm text-gray-500">Interface escura para reduzir fadiga visual</div>
                    </div>
                  </button>
                  
                  <button
                    onClick={() => setTheme("system")}
                    className={`flex items-center space-x-3 p-3 rounded-lg border transition-colors ${
                      theme === "system" 
                        ? "border-primary bg-primary/5 text-primary" 
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Monitor className="w-5 h-5" />
                    <div className="flex-1 text-left">
                      <div className="font-medium">Sistema</div>
                      <div className="text-sm text-gray-500">
                        Segue a preferência do seu dispositivo ({actualTheme === "dark" ? "escuro" : "claro"})
                      </div>
                    </div>
                  </button>
                </div>
                
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-start space-x-2">
                    <div className="w-4 h-4 bg-blue-500 rounded-full mt-0.5 flex-shrink-0"></div>
                    <div className="text-sm">
                      <p className="font-medium text-blue-900">Tema atual: {
                        theme === "light" ? "Claro" : 
                        theme === "dark" ? "Escuro" : 
                        `Sistema (${actualTheme === "dark" ? "Escuro" : "Claro"})`
                      }</p>
                      <p className="text-blue-700">
                        As alterações são aplicadas imediatamente e salvas automaticamente.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}