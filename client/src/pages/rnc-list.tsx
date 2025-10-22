import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Eye, Edit, Search, FileText, Download, PlusCircle, AlertCircle, CheckCircle, Clock, Filter, TrendingUp, ClipboardCheck, MessageSquare, UserCheck } from "lucide-react";
import type { Rnc } from "@shared/schema";
import { EditRncModal } from "@/components/EditRncModal";
import { ViewRncModal } from "@/components/ViewRncModal";
import { CreateRncModal } from "@/components/CreateRncModal";
import { ApproveRncModal } from "@/components/ApproveRncModal";
import { RespondRncModal } from "@/components/RespondRncModal";
import { EvaluateRncModal } from "@/components/EvaluateRncModal";
import { usePermissions } from "@/hooks/use-permissions";

export default function RncList() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [workflowFilter, setWorkflowFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [editingRncId, setEditingRncId] = useState<string | null>(null);
  const [viewingRncId, setViewingRncId] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [approvingRncId, setApprovingRncId] = useState<string | null>(null);
  const [respondingRncId, setRespondingRncId] = useState<string | null>(null);
  const [evaluatingRncId, setEvaluatingRncId] = useState<string | null>(null);
  
  const { isAdmin } = usePermissions();
  const { data: currentUser } = useQuery({
    queryKey: ["/api/auth/me"],
  });

  const { data: rncs, isLoading } = useQuery<Rnc[]>({
    queryKey: ["/api/rncs"],
  });

  const { data: departments = [] } = useQuery<any[]>({
    queryKey: ["/api/config/departments"],
  });

  const { data: statuses = [] } = useQuery<any[]>({
    queryKey: ['/api/config/statuses'],
  });

  const { data: severities = [] } = useQuery<any[]>({
    queryKey: ['/api/config/severities'],
  });

  const getStatusInfo = (statusId: string) => {
    const status = statuses.find((s: any) => s.id === statusId);
    return status || { name: 'Desconhecido', color: '#6b7280' };
  };

  const handleExport = () => {
    if (!filteredRncs || filteredRncs.length === 0) {
      return;
    }

    // Cabeçalhos CSV
    const headers = ["ID", "Título", "Departamento", "Gravidade", "Status", "Workflow", "Data de Criação", "Criado Por"];
    
    // Linhas de dados
    const rows = filteredRncs.map(rnc => [
      rnc.id,
      `"${rnc.title}"`,
      rnc.department,
      getSeverityInfo(rnc.severity).name,
      getStatusInfo(rnc.status).name,
      getWorkflowStatusLabel(rnc.workflowStatus),
      new Date(rnc.createdAt).toLocaleDateString('pt-BR'),
      rnc.createdBy
    ]);

    // Criar conteúdo CSV
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    // Criar blob e fazer download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `rncs_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getSeverityInfo = (severityId: string) => {
    const severity = severities.find((s: any) => s.id === severityId);
    return severity || { name: 'Desconhecida', color: '#6b7280' };
  };

  const getDepartmentName = (deptId: string) => {
    const dept = departments.find((d: any) => d.id === deptId);
    return dept?.name || 'Desconhecido';
  };

  const filteredRncs = rncs?.filter((rnc) => {
    const matchesSearch = rnc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rnc.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || rnc.status === statusFilter;
    const matchesDepartment = departmentFilter === "all" || rnc.destinationDepartment === departmentFilter;
    const matchesWorkflow = workflowFilter === "all" || rnc.workflowStatus === workflowFilter;
    
    return matchesSearch && matchesStatus && matchesDepartment && matchesWorkflow;
  }) || [];

  const formatDate = (dateString: string | Date | null | undefined) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  const getWorkflowActions = (rnc: Rnc) => {
    const userId = currentUser?.user?.id;
    const actions = [];

    // Botão de Aprovar - só admin, só se aguardando aprovação
    if (isAdmin && rnc.workflowStatus === "aguardando_aprovacao") {
      actions.push({
        label: "Aprovar",
        icon: ClipboardCheck,
        onClick: () => setApprovingRncId(rnc.id),
        variant: "default" as const,
        className: "bg-green-600 hover:bg-green-700 text-white",
        testId: `button-approve-${rnc.id}`
      });
    }

    // Botão de Responder - só usuário destino (assignedTo), só se em plano de ação
    if (userId && rnc.assignedTo === userId && rnc.workflowStatus === "em_plano_acao") {
      actions.push({
        label: "Responder",
        icon: MessageSquare,
        onClick: () => setRespondingRncId(rnc.id),
        variant: "default" as const,
        className: "bg-blue-600 hover:bg-blue-700 text-white",
        testId: `button-respond-${rnc.id}`
      });
    }

    // Botão de Avaliar - só solicitante (requester), só se aguardando avaliação
    if (userId && rnc.requester === userId && rnc.workflowStatus === "aguardando_avaliacao") {
      actions.push({
        label: "Avaliar",
        icon: UserCheck,
        onClick: () => setEvaluatingRncId(rnc.id),
        variant: "default" as const,
        className: "bg-purple-600 hover:bg-purple-700 text-white",
        testId: `button-evaluate-${rnc.id}`
      });
    }

    return actions;
  };

  const totalRncs = rncs?.length || 0;
  const aguardandoPlanoAcao = rncs?.filter(r => r.workflowStatus === 'em_plano_acao').length || 0;
  const aguardandoAvaliacao = rncs?.filter(r => r.workflowStatus === 'aguardando_avaliacao').length || 0;
  const concluidas = rncs?.filter(r => {
    const status = getStatusInfo(r.status);
    return status.name.toLowerCase().includes('conclu') || status.name.toLowerCase().includes('fecha');
  }).length || 0;

  return (
    <div>
      <Header title="Lista de RNCs" />
      
      <main className="space-y-8">
        {/* Cards de Métricas Modernos */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Total de RNCs */}
          <div className="group bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-smooth hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="text-white">
                <p className="text-sm font-medium opacity-90 mb-2">Total de RNCs</p>
                <p className="text-4xl font-bold mb-1">{totalRncs}</p>
                <p className="text-xs opacity-80 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  Registros no sistema
                </p>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center transition-smooth group-hover:scale-110 group-hover:rotate-6">
                <FileText className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          {/* Aguardando Plano de Ação */}
          <div className="group bg-gradient-to-br from-purple-500 to-violet-600 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-smooth hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="text-white">
                <p className="text-sm font-medium opacity-90 mb-2">Aguardando Plano de Ação</p>
                <p className="text-4xl font-bold mb-1">{aguardandoPlanoAcao}</p>
                <p className="text-xs opacity-80">Precisa responder 5W2H</p>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center transition-smooth group-hover:scale-110 group-hover:rotate-6">
                <Clock className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          {/* Aguardando Avaliação */}
          <div className="group bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-smooth hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="text-white">
                <p className="text-sm font-medium opacity-90 mb-2">Aguardando Avaliação</p>
                <p className="text-4xl font-bold mb-1">{aguardandoAvaliacao}</p>
                <p className="text-xs opacity-80">Solicitante deve avaliar</p>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center transition-smooth group-hover:scale-110 group-hover:rotate-6">
                <UserCheck className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          {/* RNCs Concluídas */}
          <div className="group bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-smooth hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="text-white">
                <p className="text-sm font-medium opacity-90 mb-2">Concluídas</p>
                <p className="text-4xl font-bold mb-1">{concluidas}</p>
                <p className="text-xs opacity-80">{totalRncs > 0 ? Math.round((concluidas / totalRncs) * 100) : 0}% do total</p>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center transition-smooth group-hover:scale-110 group-hover:rotate-6">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Filtros e Tabela */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
          {/* Barra de Filtros Moderna */}
          <div className="px-8 py-6 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-slate-50 to-blue-50 dark:from-slate-800/50 dark:to-blue-900/20">
            <div className="flex items-center gap-3 mb-4">
              <Filter className="w-5 h-5 text-[#1e3a8a]" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Filtrar RNCs</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Busca */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  placeholder="Buscar por título ou descrição..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 rounded-xl border-slate-300 dark:border-slate-600 focus:border-[#1e3a8a] focus:ring-[#1e3a8a]"
                  data-testid="input-search"
                />
              </div>

              {/* Filtro de Status */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="rounded-xl border-slate-300 dark:border-slate-600" data-testid="select-status-filter">
                  <SelectValue placeholder="Todos os Status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="all">Todos os Status</SelectItem>
                  {statuses.map((status: any) => (
                    <SelectItem key={status.id} value={status.id}>
                      {status.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Filtro de Departamento */}
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="rounded-xl border-slate-300 dark:border-slate-600" data-testid="select-department-filter">
                  <SelectValue placeholder="Todos os Departamentos" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="all">Todos os Departamentos</SelectItem>
                  {departments.map((dept: any) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Filtro de Workflow */}
              <Select value={workflowFilter} onValueChange={setWorkflowFilter}>
                <SelectTrigger className="rounded-xl border-slate-300 dark:border-slate-600" data-testid="select-workflow-filter">
                  <SelectValue placeholder="Todos os Workflows" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="all">Todos os Workflows</SelectItem>
                  <SelectItem value="aguardando_aprovacao">Aguardando Aprovação</SelectItem>
                  <SelectItem value="em_plano_acao">Em Plano de Ação</SelectItem>
                  <SelectItem value="aguardando_avaliacao">Aguardando Avaliação</SelectItem>
                  <SelectItem value="concluido">Concluído</SelectItem>
                  <SelectItem value="rejeitado">Rejeitado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Lista de RNCs */}
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Exibindo <span className="font-semibold text-[#1e3a8a]">{filteredRncs.length}</span> de {totalRncs} registros
              </p>
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="rounded-xl" 
                  onClick={handleExport}
                  data-testid="button-export"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Exportar
                </Button>
                <Button
                  onClick={() => setCreateModalOpen(true)}
                  className="bg-[#1e3a8a] hover:bg-[#1e40af] text-white rounded-xl"
                  data-testid="button-create-rnc"
                >
                  <PlusCircle className="w-4 h-4 mr-2" />
                  Nova RNC
                </Button>
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-slate-100 dark:bg-slate-700 rounded-2xl p-6 animate-pulse">
                    <div className="h-6 bg-slate-200 dark:bg-slate-600 rounded-full w-1/3 mb-4"></div>
                    <div className="h-4 bg-slate-200 dark:bg-slate-600 rounded-full w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : filteredRncs.length === 0 ? (
              <div className="text-center py-16">
                <FileText className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400 text-lg">Nenhum registro encontrado</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRncs.map((rnc) => {
                  const status = getStatusInfo(rnc.status);
                  const severity = getSeverityInfo(rnc.severity);
                  
                  return (
                    <div
                      key={rnc.id}
                      className="group bg-gradient-to-r from-white to-slate-50 dark:from-slate-800 dark:to-slate-700/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 hover:shadow-lg transition-smooth hover:border-[#1e3a8a]"
                      data-testid={`rnc-card-${rnc.id}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <h3 className="text-lg font-semibold text-slate-900 dark:text-white group-hover:text-[#1e3a8a] transition-colors">
                              {rnc.title}
                            </h3>
                            <span
                              className="px-3 py-1 rounded-full text-xs font-semibold"
                              style={{
                                backgroundColor: `${status.color}20`,
                                color: status.color,
                              }}
                            >
                              {status.name}
                            </span>
                            <span
                              className="px-3 py-1 rounded-full text-xs font-semibold"
                              style={{
                                backgroundColor: `${severity.color}20`,
                                color: severity.color,
                              }}
                            >
                              {severity.name}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">{rnc.description}</p>
                          <div className="flex items-center gap-6 text-xs text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1">
                              <FileText className="w-4 h-4" />
                              {getDepartmentName(rnc.destinationDepartment)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {formatDate(rnc.detectionDate)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          {/* Botões de Workflow */}
                          {getWorkflowActions(rnc).map((action) => {
                            const Icon = action.icon;
                            return (
                              <Button
                                key={action.label}
                                size="sm"
                                onClick={action.onClick}
                                className={`rounded-xl ${action.className}`}
                                data-testid={action.testId}
                              >
                                <Icon className="w-4 h-4 mr-1" />
                                {action.label}
                              </Button>
                            );
                          })}
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setViewingRncId(rnc.id)}
                            className="rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-[#1e3a8a]"
                            data-testid={`button-view-${rnc.id}`}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            Ver
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingRncId(rnc.id)}
                            className="rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-[#1e3a8a]"
                            data-testid={`button-edit-${rnc.id}`}
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Editar
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modals */}
      <CreateRncModal open={createModalOpen} onClose={() => setCreateModalOpen(false)} />
      {editingRncId && (
        <EditRncModal
          rncId={editingRncId}
          isOpen={!!editingRncId}
          onClose={() => setEditingRncId(null)}
        />
      )}
      {viewingRncId && (
        <ViewRncModal
          rncId={viewingRncId}
          isOpen={!!viewingRncId}
          onClose={() => setViewingRncId(null)}
        />
      )}
      
      {/* Workflow Modals */}
      {approvingRncId && (
        <ApproveRncModal
          isOpen={!!approvingRncId}
          onClose={() => setApprovingRncId(null)}
          rncId={approvingRncId}
          rncTitle={rncs?.find(r => r.id === approvingRncId)?.title || ""}
          currentSeverity={rncs?.find(r => r.id === approvingRncId)?.severity}
        />
      )}
      {respondingRncId && (
        <RespondRncModal
          isOpen={!!respondingRncId}
          onClose={() => setRespondingRncId(null)}
          rncId={respondingRncId}
          rncTitle={rncs?.find(r => r.id === respondingRncId)?.title || ""}
        />
      )}
      {evaluatingRncId && (
        <EvaluateRncModal
          isOpen={!!evaluatingRncId}
          onClose={() => setEvaluatingRncId(null)}
          rncId={evaluatingRncId}
          rncTitle={rncs?.find(r => r.id === evaluatingRncId)?.title || ""}
        />
      )}
    </div>
  );
}
