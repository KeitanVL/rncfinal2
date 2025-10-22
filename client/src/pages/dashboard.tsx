import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { StatsCard } from "@/components/stats-card";
import { FileText, AlertCircle, Clock, CheckCircle, TrendingUp, BarChart3, Activity, Sparkles, ClipboardCheck, AlertTriangle, UserCheck, XCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, Area, AreaChart } from "recharts";

interface DashboardStats {
  total: number;
  open: number;
  inAnalysis: number;
  closed: number;
  awaitingApproval: number;
  inActionPlan: number;
  awaitingEvaluation: number;
  overdue: number;
  completed: number;
}

interface Rnc {
  id: string;
  title: string;
  department: string;
  status: string;
  severity: string;
  createdAt: string;
}

const DEPARTMENT_COLORS: { [key: string]: string } = {
  "producao": "#3b82f6",
  "qualidade": "#10b981", 
  "logistica": "#f59e0b",
  "manutencao": "#8b5cf6",
  "compras": "#ef4444",
  "administracao": "#06b6d4",
  "financeiro": "#ec4899",
  "rh": "#14b8a6",
  "ti": "#f97316"
};

const SEVERITY_COLORS = ["#ef4444", "#f59e0b", "#3b82f6", "#10b981"];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm p-4 rounded-xl shadow-float border border-slate-200 dark:border-slate-700">
        <p className="font-semibold text-slate-900 dark:text-white">{label}</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          RNCs: <span className="font-bold text-blue-600 dark:text-blue-400">{payload[0].value}</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: recentRncs, isLoading: rncsLoading } = useQuery<Rnc[]>({
    queryKey: ["/api/rncs"],
  });

  const departmentData = recentRncs?.reduce((acc, rnc) => {
    const existing = acc.find(item => item.name === rnc.department);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({
        name: rnc.department.charAt(0).toUpperCase() + rnc.department.slice(1),
        value: 1,
        color: DEPARTMENT_COLORS[rnc.department as keyof typeof DEPARTMENT_COLORS] || "#6b7280"
      });
    }
    return acc;
  }, [] as Array<{ name: string; value: number; color: string }>) || [];

  const severityData = recentRncs?.reduce((acc, rnc) => {
    const existing = acc.find(item => item.name === rnc.severity);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({
        name: rnc.severity.charAt(0).toUpperCase() + rnc.severity.slice(1),
        value: 1
      });
    }
    return acc;
  }, [] as Array<{ name: string; value: number }>) || [];

  const monthlyData = [
    { mes: "Jan", rncs: 12, fechadas: 8 },
    { mes: "Fev", rncs: 15, fechadas: 12 },
    { mes: "Mar", rncs: 10, fechadas: 9 },
    { mes: "Abr", rncs: 18, fechadas: 14 },
    { mes: "Mai", rncs: 14, fechadas: 11 },
    { mes: "Jun", rncs: 20, fechadas: 16 },
  ];

  const getStatusBadge = (status: string) => {
    const badges: { [key: string]: string } = {
      "Aberta": "bg-gradient-to-r from-red-50 to-rose-100 dark:from-red-900/20 dark:to-rose-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800",
      "Em Análise": "bg-gradient-to-r from-yellow-50 to-amber-100 dark:from-yellow-900/20 dark:to-amber-900/20 text-yellow-700 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800",
      "Em Tratamento": "bg-gradient-to-r from-purple-50 to-violet-100 dark:from-purple-900/20 dark:to-violet-900/20 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800",
      "Concluída": "bg-gradient-to-r from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800",
      "Cancelada": "bg-gradient-to-r from-slate-50 to-gray-100 dark:from-slate-800 dark:to-gray-800 text-slate-700 dark:text-slate-400 border border-slate-200 dark:border-slate-700",
    };
    return `inline-flex px-3 py-1 text-xs font-semibold rounded-full ${badges[status] || badges["Aberta"]}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950">
      <div className="hidden lg:block">
        <Header title="Dashboard" />
      </div>
      
      {/* Hero section with gradient */}
      <div className="lg:hidden mb-8 p-6 rounded-3xl bg-gradient-to-r from-teal-500 via-blue-500 to-indigo-600 shadow-float">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-white/20 backdrop-blur-sm rounded-2xl">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white drop-shadow-md">
              Dashboard
            </h1>
            <p className="text-white/90 mt-1">Visão geral do sistema</p>
          </div>
        </div>
      </div>
      
      <main className="space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6" data-testid="stats-grid">
          {statsLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl shadow-soft p-6 border border-slate-200/60 dark:border-slate-700/60">
                <div className="animate-pulse">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-full w-20 mb-3"></div>
                      <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded-full w-16 mb-2"></div>
                    </div>
                    <div className="w-14 h-14 bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <>
              <StatsCard
                title="Total de RNCs"
                value={stats?.total || 0}
                icon={FileText}
                iconColor="text-blue-600 dark:text-blue-400"
                iconBgColor="bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-900/30 dark:to-blue-800/20"
                change="+12%"
                changeColor="text-emerald-600 dark:text-emerald-400"
                changeLabel="vs. mês anterior"
              />
              <StatsCard
                title="Abertas"
                value={stats?.open || 0}
                icon={AlertCircle}
                iconColor="text-red-600 dark:text-red-400"
                iconBgColor="bg-gradient-to-br from-red-100 to-red-50 dark:from-red-900/30 dark:to-red-800/20"
                change="-3"
                changeColor="text-red-600 dark:text-red-400"
                changeLabel="desde ontem"
              />
              <StatsCard
                title="Em Ação"
                value={stats?.inAnalysis || 0}
                icon={Clock}
                iconColor="text-amber-600 dark:text-amber-400"
                iconBgColor="bg-gradient-to-br from-amber-100 to-amber-50 dark:from-amber-900/30 dark:to-amber-800/20"
                change="+5"
                changeColor="text-amber-600 dark:text-amber-400"
                changeLabel="esta semana"
              />
              <StatsCard
                title="Concluídas"
                value={stats?.closed || 0}
                icon={CheckCircle}
                iconColor="text-emerald-600 dark:text-emerald-400"
                iconBgColor="bg-gradient-to-br from-emerald-100 to-emerald-50 dark:from-emerald-900/30 dark:to-emerald-800/20"
                change="+8"
                changeColor="text-emerald-600 dark:text-emerald-400"
                changeLabel="esta semana"
              />
            </>
          )}
        </div>

        {/* Workflow Status Cards */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <Activity className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            Status do Workflow
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statsLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-4 border border-slate-200 dark:border-slate-700">
                  <div className="animate-pulse">
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-24 mb-2"></div>
                    <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-16"></div>
                  </div>
                </div>
              ))
            ) : (
              <>
                <div className="bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 rounded-2xl p-4 border border-yellow-200 dark:border-yellow-800" data-testid="card-awaiting-approval">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">Aguardando Aprovação</p>
                      <p className="text-3xl font-bold text-yellow-900 dark:text-yellow-200 mt-1">{stats?.awaitingApproval || 0}</p>
                    </div>
                    <ClipboardCheck className="w-10 h-10 text-yellow-600 dark:text-yellow-400 opacity-70" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-4 border border-blue-200 dark:border-blue-800" data-testid="card-in-action-plan">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-700 dark:text-blue-400">Em Plano de Ação</p>
                      <p className="text-3xl font-bold text-blue-900 dark:text-blue-200 mt-1">{stats?.inActionPlan || 0}</p>
                    </div>
                    <Activity className="w-10 h-10 text-blue-600 dark:text-blue-400 opacity-70" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 rounded-2xl p-4 border border-purple-200 dark:border-purple-800" data-testid="card-awaiting-evaluation">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-purple-700 dark:text-purple-400">Aguardando Avaliação</p>
                      <p className="text-3xl font-bold text-purple-900 dark:text-purple-200 mt-1">{stats?.awaitingEvaluation || 0}</p>
                    </div>
                    <UserCheck className="w-10 h-10 text-purple-600 dark:text-purple-400 opacity-70" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 rounded-2xl p-4 border border-red-200 dark:border-red-800" data-testid="card-overdue">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-red-700 dark:text-red-400">Em Atraso</p>
                      <p className="text-3xl font-bold text-red-900 dark:text-red-200 mt-1">{stats?.overdue || 0}</p>
                    </div>
                    <XCircle className="w-10 h-10 text-red-600 dark:text-red-400 opacity-70" />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Department Chart */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-soft border border-slate-200/60 dark:border-slate-700/60 overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
                  <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">RNCs por Departamento</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Distribuição por setor</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              {departmentData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={departmentData}>
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.9}/>
                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0.6}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" />
                    <XAxis 
                      dataKey="name" 
                      fontSize={12}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      stroke="#64748b"
                    />
                    <YAxis fontSize={12} stroke="#64748b" />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar 
                      dataKey="value" 
                      fill="url(#barGradient)" 
                      radius={[12, 12, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-slate-400 dark:text-slate-500">
                  <div className="text-center">
                    <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Nenhum dado disponível</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Severity Pie Chart */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-soft border border-slate-200/60 dark:border-slate-700/60 overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
                  <Activity className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Por Gravidade</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Distribuição</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              {severityData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={severityData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => entry.name}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {severityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={SEVERITY_COLORS[index % SEVERITY_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[250px] flex items-center justify-center text-slate-400 dark:text-slate-500">
                  <div className="text-center">
                    <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Nenhum dado disponível</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Monthly Trend Area Chart */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-soft border border-slate-200/60 dark:border-slate-700/60 overflow-hidden">
          <div className="p-6 bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
                <TrendingUp className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Tendência Mensal</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">RNCs abertas vs fechadas</p>
              </div>
            </div>
          </div>
          <div className="p-6">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorRncs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorFechadas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" />
                <XAxis dataKey="mes" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="rncs" 
                  stroke="#14b8a6" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorRncs)" 
                  name="Abertas"
                />
                <Area 
                  type="monotone" 
                  dataKey="fechadas" 
                  stroke="#6366f1" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorFechadas)" 
                  name="Fechadas"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent RNCs Table */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-soft border border-slate-200/60 dark:border-slate-700/60 overflow-hidden">
          <div className="p-6 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
                <FileText className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">RNCs Recentes</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">Últimas atualizações</p>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-900/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Título</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Departamento</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Gravidade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {rncsLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                      <td className="px-6 py-4"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-full w-40 animate-pulse"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-full w-24 animate-pulse"></div></td>
                      <td className="px-6 py-4"><div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-full w-20 animate-pulse"></div></td>
                      <td className="px-6 py-4"><div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-full w-16 animate-pulse"></div></td>
                    </tr>
                  ))
                ) : recentRncs && recentRncs.length > 0 ? (
                  recentRncs.slice(0, 5).map((rnc) => (
                    <tr 
                      key={rnc.id} 
                      className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors cursor-pointer"
                      data-testid={`rnc-row-${rnc.id}`}
                    >
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-slate-900 dark:text-white">{rnc.title}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-600 dark:text-slate-400 capitalize">{rnc.department}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={getStatusBadge(rnc.status)}>{rnc.status}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                          rnc.severity === 'critica' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                          rnc.severity === 'alta' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' :
                          rnc.severity === 'media' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' :
                          'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                        }`}>
                          {rnc.severity.charAt(0).toUpperCase() + rnc.severity.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                      <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>Nenhuma RNC encontrada</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
