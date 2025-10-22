import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Calendar, 
  User, 
  Building2, 
  AlertTriangle, 
  FileText, 
  CheckCircle2, 
  Clock,
  Sparkles,
  Package,
  Settings,
  Users,
  Ruler,
  TreePine,
  HelpCircle,
  ThumbsUp,
  ThumbsDown
} from "lucide-react";
import type { Rnc } from "@shared/schema";

interface ViewRncModalProps {
  rncId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ViewRncModal({ rncId, isOpen, onClose }: ViewRncModalProps) {
  const { data: rnc, isLoading } = useQuery<Rnc>({
    queryKey: ["/api/rncs", rncId],
    enabled: !!rncId && isOpen,
  });

  const { data: currentUser } = useQuery({
    queryKey: ["/api/auth/me"],
    enabled: isOpen,
  });

  const { data: departments } = useQuery({
    queryKey: ['/api/config/departments?includeInactive=true'],
    enabled: isOpen,
  });

  const { data: severities } = useQuery({
    queryKey: ['/api/config/severities?includeInactive=true'],
    enabled: isOpen,
  });

  const { data: users } = useQuery({
    queryKey: ['/api/users'],
    enabled: isOpen,
  });

  const getDepartmentName = (id: string) => {
    if (!departments) return id;
    return (departments as any[]).find((d: any) => d.id === id)?.name || id;
  };

  const getSeverityName = (id: string) => {
    if (!severities) return id;
    return (severities as any[]).find((s: any) => s.id === id)?.name || id;
  };

  const getUserName = (id: string) => {
    if (!users) return "Não atribuído";
    return (users as any[]).find((u: any) => u.id === id)?.name || "Não atribuído";
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { bg: string; text: string; label: string }> = {
      aberta: { bg: "bg-rose-500/10", text: "text-rose-700", label: "Aberta" },
      em_analise: { bg: "bg-amber-500/10", text: "text-amber-700", label: "Em Análise" },
      em_acao: { bg: "bg-blue-500/10", text: "text-blue-700", label: "Em Ação" },
      fechada: { bg: "bg-emerald-500/10", text: "text-emerald-700", label: "Fechada" },
    };
    return statusMap[status] || { bg: "bg-slate-500/10", text: "text-slate-700", label: status };
  };

  const getSeverityBadge = (severity: string) => {
    const severityMap: Record<string, { bg: string; text: string }> = {
      alta: { bg: "bg-red-500/10 border-red-200", text: "text-red-700" },
      media: { bg: "bg-yellow-500/10 border-yellow-200", text: "text-yellow-700" },
      baixa: { bg: "bg-green-500/10 border-green-200", text: "text-green-700" },
    };
    return severityMap[severity] || { bg: "bg-slate-500/10", text: "text-slate-700" };
  };

  const formatDate = (dateString: string | Date | null | undefined) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  if (!isOpen) return null;

  const statusInfo = getStatusBadge(rnc?.status || "");
  const severityInfo = getSeverityBadge(rnc?.severity || "");

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden p-0 bg-gradient-to-br from-slate-50 to-blue-50/30">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-20">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
              <Sparkles className="w-6 h-6 text-blue-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <p className="text-slate-600 mt-6 font-medium">Carregando RNC...</p>
          </div>
        ) : rnc ? (
          <div className="flex flex-col max-h-[90vh]">
            <div className="overflow-y-auto flex-1">
              {/* Modern Header with Gradient */}
              <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-8 py-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                      <FileText className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white">RNC #{rnc.id.slice(-8).toUpperCase()}</h2>
                      <p className="text-blue-100 mt-1">{rnc.title}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Badge className={`${statusInfo.bg} ${statusInfo.text} border-0 px-4 py-1.5 text-sm font-semibold`}>
                      {statusInfo.label}
                    </Badge>
                    <Badge className={`${severityInfo.bg} ${severityInfo.text} border px-4 py-1.5 text-sm font-semibold`}>
                      <AlertTriangle className="w-3.5 h-3.5 mr-1.5" />
                      {getSeverityName(rnc.severity)}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="p-8 space-y-6">
                {/* Info Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-blue-600" />
                    </div>
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Departamento</span>
                  </div>
                  <p className="text-slate-900 font-semibold text-lg">{getDepartmentName(rnc.destinationDepartment)}</p>
                </div>

                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                      <User className="w-5 h-5 text-purple-600" />
                    </div>
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Solicitante</span>
                  </div>
                  <p className="text-slate-900 font-semibold text-lg">{getUserName(rnc.requester)}</p>
                </div>

                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-green-600" />
                    </div>
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Data Detecção</span>
                  </div>
                  <p className="text-slate-900 font-semibold text-lg">{formatDate(rnc.detectionDate)}</p>
                </div>
              </div>

              {/* Description and Reason Section */}
              <div className="grid grid-cols-1 gap-4">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/60">
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    Descrição da Não Conformidade
                  </h3>
                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {rnc.description || "Nenhuma descrição fornecida."}
                  </p>
                </div>

                {rnc.reason && (
                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 shadow-sm border border-amber-200/60">
                    <h3 className="text-lg font-bold text-amber-900 mb-4 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-amber-600" />
                      Motivo da Não Conformidade
                    </h3>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {rnc.reason}
                    </p>
                  </div>
                )}
              </div>

              {/* Ishikawa 6M Analysis */}
              {(rnc.methodAnalysis || rnc.machineAnalysis || rnc.materialAnalysis || 
                rnc.manpowerAnalysis || rnc.measurementAnalysis || rnc.environmentAnalysis) && (
                <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl p-6 shadow-sm border border-slate-200/60">
                  <h3 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-600" />
                    Análise Ishikawa (6M)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {rnc.methodAnalysis && (
                      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200/50">
                        <div className="flex items-center gap-2 mb-2">
                          <Settings className="w-4 h-4 text-blue-600" />
                          <h4 className="font-bold text-blue-900">Método</h4>
                        </div>
                        <p className="text-slate-700 text-sm leading-relaxed">{rnc.methodAnalysis}</p>
                      </div>
                    )}
                    {rnc.machineAnalysis && (
                      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200/50">
                        <div className="flex items-center gap-2 mb-2">
                          <Settings className="w-4 h-4 text-purple-600" />
                          <h4 className="font-bold text-purple-900">Máquina</h4>
                        </div>
                        <p className="text-slate-700 text-sm leading-relaxed">{rnc.machineAnalysis}</p>
                      </div>
                    )}
                    {rnc.materialAnalysis && (
                      <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-4 border border-amber-200/50">
                        <div className="flex items-center gap-2 mb-2">
                          <Package className="w-4 h-4 text-amber-600" />
                          <h4 className="font-bold text-amber-900">Material</h4>
                        </div>
                        <p className="text-slate-700 text-sm leading-relaxed">{rnc.materialAnalysis}</p>
                      </div>
                    )}
                    {rnc.manpowerAnalysis && (
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200/50">
                        <div className="flex items-center gap-2 mb-2">
                          <Users className="w-4 h-4 text-green-600" />
                          <h4 className="font-bold text-green-900">Mão de Obra</h4>
                        </div>
                        <p className="text-slate-700 text-sm leading-relaxed">{rnc.manpowerAnalysis}</p>
                      </div>
                    )}
                    {rnc.measurementAnalysis && (
                      <div className="bg-gradient-to-br from-rose-50 to-red-50 rounded-xl p-4 border border-rose-200/50">
                        <div className="flex items-center gap-2 mb-2">
                          <Ruler className="w-4 h-4 text-rose-600" />
                          <h4 className="font-bold text-rose-900">Medição</h4>
                        </div>
                        <p className="text-slate-700 text-sm leading-relaxed">{rnc.measurementAnalysis}</p>
                      </div>
                    )}
                    {rnc.environmentAnalysis && (
                      <div className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-xl p-4 border border-teal-200/50">
                        <div className="flex items-center gap-2 mb-2">
                          <TreePine className="w-4 h-4 text-teal-600" />
                          <h4 className="font-bold text-teal-900">Meio Ambiente</h4>
                        </div>
                        <p className="text-slate-700 text-sm leading-relaxed">{rnc.environmentAnalysis}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 5 Whys Analysis */}
              {(rnc.why1 || rnc.why2 || rnc.why3 || rnc.why4 || rnc.why5) && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/60">
                  <h3 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-orange-600" />
                    Análise dos 5 Porquês
                  </h3>
                  <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map((num) => {
                      const whyValue = rnc[`why${num}` as keyof Rnc];
                      if (!whyValue) return null;
                      return (
                        <div key={num} className="flex gap-4 items-start">
                          <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-sm">{num}</span>
                          </div>
                          <div className="flex-1 bg-orange-50 rounded-xl p-4 border border-orange-200/50">
                            <p className="text-slate-700 leading-relaxed">{whyValue as string}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Completion Status */}
              {rnc.status === "fechada" && (
                <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-6 text-white shadow-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-8 h-8" />
                    <div>
                      <h3 className="text-xl font-bold">RNC Concluída</h3>
                      <p className="text-emerald-100 mt-1">
                        Esta não conformidade foi resolvida e fechada com sucesso.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-20">
            <AlertTriangle className="w-16 h-16 text-amber-500 mb-4" />
            <p className="text-slate-600 text-lg">RNC não encontrada.</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
