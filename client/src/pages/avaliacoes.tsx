import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { CheckCircle, XCircle, AlertCircle, Calendar, FileCheck, Sparkles, ThumbsUp, ThumbsDown } from "lucide-react";
import type { Rnc } from "@shared/schema";

export default function Avaliacoes() {
  const { toast } = useToast();
  const [selectedRnc, setSelectedRnc] = useState<Rnc | null>(null);
  const [eficacyResult, setEficacyResult] = useState<"eficaz" | "nao_eficaz" | "">("");
  const [observacoes, setObservacoes] = useState("");

  const { data: currentUser } = useQuery({
    queryKey: ["/api/auth/me"],
  });

  const { data: rncs = [], isLoading } = useQuery<Rnc[]>({
    queryKey: ["/api/rncs"],
  });

  const { data: departments = [] } = useQuery<any[]>({
    queryKey: ["/api/config/departments"],
  });

  // Filtrar apenas RNCs aguardando avaliação do usuário atual
  const userId = currentUser?.user?.id;
  const rncsAguardandoAvaliacao = rncs.filter(
    rnc => rnc.workflowStatus === "aguardando_avaliacao" && rnc.requester === userId
  );

  const evaluateMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest(`/api/rncs/${data.rncId}/evaluate`, {
        method: "POST",
        body: JSON.stringify({
          efficacyResult: data.efficacyResult,
          observacoes: data.observacoes
        })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rncs"] });
      toast({
        title: "Avaliação Registrada",
        description: "Sua avaliação foi registrada com sucesso.",
      });
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao avaliar",
        description: error.message || "Não foi possível registrar a avaliação",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setSelectedRnc(null);
    setEficacyResult("");
    setObservacoes("");
  };

  const handleSubmit = () => {
    if (!selectedRnc || !eficacyResult) {
      toast({
        title: "Campo obrigatório",
        description: "Selecione se a ação foi eficaz ou não",
        variant: "destructive",
      });
      return;
    }

    evaluateMutation.mutate({
      rncId: selectedRnc.id,
      efficacyResult: eficacyResult,
      observacoes
    });
  };

  const getDepartmentName = (deptId: string) => {
    const dept = departments.find((d: any) => d.id === deptId);
    return dept?.name || 'Desconhecido';
  };

  const formatDate = (dateString: string | Date | null | undefined) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  const renderActionPlan = (actionPlan: any) => {
    if (!actionPlan) return null;
    
    return (
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-200">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center text-white font-bold">
            5W
          </div>
          <h4 className="font-semibold text-blue-900">Ações 5W2H Implementadas</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          {actionPlan.what && (
            <div className="bg-white/60 p-3 rounded-lg">
              <span className="font-semibold text-blue-700 flex items-center gap-1 mb-1">
                <span className="bg-blue-100 w-5 h-5 rounded-full flex items-center justify-center text-xs">W</span>
                O quê
              </span>
              <p className="text-slate-700">{actionPlan.what}</p>
            </div>
          )}
          {actionPlan.why && (
            <div className="bg-white/60 p-3 rounded-lg">
              <span className="font-semibold text-purple-700 flex items-center gap-1 mb-1">
                <span className="bg-purple-100 w-5 h-5 rounded-full flex items-center justify-center text-xs">W</span>
                Por quê
              </span>
              <p className="text-slate-700">{actionPlan.why}</p>
            </div>
          )}
          {actionPlan.who && (
            <div className="bg-white/60 p-3 rounded-lg">
              <span className="font-semibold text-green-700 flex items-center gap-1 mb-1">
                <span className="bg-green-100 w-5 h-5 rounded-full flex items-center justify-center text-xs">W</span>
                Quem
              </span>
              <p className="text-slate-700">{actionPlan.who}</p>
            </div>
          )}
          {actionPlan.when && (
            <div className="bg-white/60 p-3 rounded-lg">
              <span className="font-semibold text-orange-700 flex items-center gap-1 mb-1">
                <span className="bg-orange-100 w-5 h-5 rounded-full flex items-center justify-center text-xs">W</span>
                Quando
              </span>
              <p className="text-slate-700">{actionPlan.when}</p>
            </div>
          )}
          {actionPlan.where && (
            <div className="bg-white/60 p-3 rounded-lg">
              <span className="font-semibold text-pink-700 flex items-center gap-1 mb-1">
                <span className="bg-pink-100 w-5 h-5 rounded-full flex items-center justify-center text-xs">W</span>
                Onde
              </span>
              <p className="text-slate-700">{actionPlan.where}</p>
            </div>
          )}
          {actionPlan.how && (
            <div className="bg-white/60 p-3 rounded-lg md:col-span-2">
              <span className="font-semibold text-cyan-700 flex items-center gap-1 mb-1">
                <span className="bg-cyan-100 w-5 h-5 rounded-full flex items-center justify-center text-xs">H</span>
                Como
              </span>
              <p className="text-slate-700">{actionPlan.how}</p>
            </div>
          )}
          {actionPlan.howMuch && (
            <div className="bg-white/60 p-3 rounded-lg">
              <span className="font-semibold text-red-700 flex items-center gap-1 mb-1">
                <span className="bg-red-100 w-5 h-5 rounded-full flex items-center justify-center text-xs">H</span>
                Quanto
              </span>
              <p className="text-slate-700">{actionPlan.howMuch}</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderRootCauseAnalysis = (analysis: any, analysisType: string) => {
    if (!analysis) return null;

    if (analysisType === "ishikawa") {
      return (
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-200">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white">
              🔍
            </div>
            <h4 className="font-semibold text-purple-900">Análise Ishikawa (6M)</h4>
          </div>
          <div className="space-y-3 text-sm">
            {analysis.maoDeObra && (
              <div className="bg-white/60 p-3 rounded-lg">
                <span className="font-semibold text-purple-700 flex items-center gap-2">
                  <span>👷</span> Mão de Obra
                </span>
                <p className="text-slate-700 mt-1">{analysis.maoDeObra}</p>
              </div>
            )}
            {analysis.metodo && (
              <div className="bg-white/60 p-3 rounded-lg">
                <span className="font-semibold text-purple-700 flex items-center gap-2">
                  <span>📚</span> Método
                </span>
                <p className="text-slate-700 mt-1">{analysis.metodo}</p>
              </div>
            )}
            {analysis.material && (
              <div className="bg-white/60 p-3 rounded-lg">
                <span className="font-semibold text-purple-700 flex items-center gap-2">
                  <span>📦</span> Material
                </span>
                <p className="text-slate-700 mt-1">{analysis.material}</p>
              </div>
            )}
            {analysis.maquina && (
              <div className="bg-white/60 p-3 rounded-lg">
                <span className="font-semibold text-purple-700 flex items-center gap-2">
                  <span>⚙️</span> Máquina
                </span>
                <p className="text-slate-700 mt-1">{analysis.maquina}</p>
              </div>
            )}
            {analysis.medida && (
              <div className="bg-white/60 p-3 rounded-lg">
                <span className="font-semibold text-purple-700 flex items-center gap-2">
                  <span>📏</span> Medida
                </span>
                <p className="text-slate-700 mt-1">{analysis.medida}</p>
              </div>
            )}
            {analysis.meioAmbiente && (
              <div className="bg-white/60 p-3 rounded-lg">
                <span className="font-semibold text-purple-700 flex items-center gap-2">
                  <span>🌍</span> Meio Ambiente
                </span>
                <p className="text-slate-700 mt-1">{analysis.meioAmbiente}</p>
              </div>
            )}
          </div>
        </div>
      );
    } else {
      return (
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-200">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white">
              🔍
            </div>
            <h4 className="font-semibold text-purple-900">Análise 5 Porquês</h4>
          </div>
          <div className="space-y-3 text-sm">
            {[1, 2, 3, 4, 5].map((num) => {
              const key = `porque${num}`;
              const value = analysis[key];
              if (!value) return null;
              
              return (
                <div key={num} className="bg-white/60 p-3 rounded-lg">
                  <span className="font-semibold text-purple-700 flex items-center gap-2">
                    <span className="bg-gradient-to-br from-orange-500 to-red-500 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs">
                      {num}
                    </span>
                    {num}º Por quê
                  </span>
                  <p className="text-slate-700 mt-1">{value}</p>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50">
      <Header 
        title="Avaliações de Eficácia" 
        subtitle="Avalie se as ações implementadas foram eficazes para resolver a não conformidade"
      />

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Lista de RNCs aguardando avaliação */}
        <Card className="xl:col-span-2 shadow-lg border-slate-200/60">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b">
            <CardTitle className="flex items-center gap-2">
              <div className="p-2 bg-white rounded-lg shadow-sm">
                <FileCheck className="w-5 h-5 text-purple-600" />
              </div>
              <span>Aguardando Avaliação ({rncsAguardandoAvaliacao.length})</span>
            </CardTitle>
            <CardDescription>
              RNCs que você solicitou e aguardam sua avaliação de eficácia
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              </div>
            ) : rncsAguardandoAvaliacao.length === 0 ? (
              <div className="text-center py-12">
                <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-slate-600 font-medium">Nenhuma avaliação pendente</p>
                <p className="text-sm text-slate-400 mt-1">Todas as RNCs foram avaliadas</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                {rncsAguardandoAvaliacao.map((rnc) => (
                  <div
                    key={rnc.id}
                    onClick={() => setSelectedRnc(rnc)}
                    className={`group p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedRnc?.id === rnc.id
                        ? 'border-purple-500 bg-gradient-to-br from-purple-50 to-pink-50 shadow-md scale-[1.02]'
                        : 'border-slate-200 hover:border-purple-300 hover:bg-slate-50 hover:shadow-sm'
                    }`}
                    data-testid={`card-rnc-${rnc.id}`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-semibold text-slate-900 flex-1 pr-2">{rnc.title}</h4>
                      <Badge className="bg-purple-100 text-purple-700 border-purple-300 hover:bg-purple-200">
                        Avaliar
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 mb-3 line-clamp-2">{rnc.description}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-md">
                        <Calendar className="w-3 h-3" />
                        Respondida: {formatDate(rnc.responseDate)}
                      </span>
                      <span className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-md">
                        {getDepartmentName(rnc.destinationDepartment)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Painel de avaliação */}
        <Card className="xl:col-span-3 shadow-lg border-slate-200/60">
          <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 border-b">
            <CardTitle className="flex items-center gap-2">
              <div className="p-2 bg-white rounded-lg shadow-sm">
                <Sparkles className="w-5 h-5 text-green-600" />
              </div>
              {selectedRnc ? "Avaliar Eficácia das Ações" : "Selecione uma RNC"}
            </CardTitle>
            <CardDescription>
              {selectedRnc ? "Revise as ações implementadas e avalie sua eficácia" : "Clique em uma RNC ao lado para começar"}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {!selectedRnc ? (
              <div className="text-center py-16">
                <div className="mx-auto w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                  <AlertCircle className="w-10 h-10 text-slate-400" />
                </div>
                <p className="text-slate-500 font-medium">Nenhuma RNC selecionada</p>
                <p className="text-sm text-slate-400 mt-1">Escolha uma RNC da lista ao lado</p>
              </div>
            ) : (
              <div className="space-y-6 max-h-[700px] overflow-y-auto pr-2">
                {/* Detalhes da RNC */}
                <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-5 border border-slate-200">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                      <AlertCircle className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900 mb-2">{selectedRnc.title}</h4>
                      <p className="text-sm text-slate-700 leading-relaxed">{selectedRnc.description}</p>
                    </div>
                  </div>
                </div>

                {/* Plano de Ação Implementado */}
                {selectedRnc.actionPlan && renderActionPlan(selectedRnc.actionPlan)}

                {/* Análise de Causa Raiz */}
                {selectedRnc.rootCauseAnalysis && renderRootCauseAnalysis(selectedRnc.rootCauseAnalysis, selectedRnc.analysisType || "ishikawa")}

                {/* Formulário de Avaliação */}
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center text-white">
                      ✓
                    </div>
                    <h4 className="font-semibold text-green-900">Sua Avaliação</h4>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-3">
                      <Label className="text-sm font-semibold text-slate-700">
                        As ações foram eficazes? *
                      </Label>
                      <RadioGroup value={eficacyResult} onValueChange={(value) => setEficacyResult(value as "eficaz" | "nao_eficaz")}>
                        <div className="flex gap-4">
                          <div className={`flex-1 border-2 rounded-xl p-4 cursor-pointer transition-all ${
                            eficacyResult === "eficaz" 
                              ? "border-green-500 bg-green-50" 
                              : "border-slate-200 hover:border-green-300 bg-white"
                          }`}>
                            <div className="flex items-center gap-3">
                              <RadioGroupItem value="eficaz" id="eficaz" data-testid="radio-eficaz" />
                              <label htmlFor="eficaz" className="flex-1 cursor-pointer">
                                <div className="flex items-center gap-2">
                                  <ThumbsUp className="w-5 h-5 text-green-600" />
                                  <span className="font-semibold text-green-700">Sim, foi eficaz</span>
                                </div>
                                <p className="text-xs text-slate-600 mt-1">A ação resolveu o problema</p>
                              </label>
                            </div>
                          </div>
                          <div className={`flex-1 border-2 rounded-xl p-4 cursor-pointer transition-all ${
                            eficacyResult === "nao_eficaz" 
                              ? "border-red-500 bg-red-50" 
                              : "border-slate-200 hover:border-red-300 bg-white"
                          }`}>
                            <div className="flex items-center gap-3">
                              <RadioGroupItem value="nao_eficaz" id="nao_eficaz" data-testid="radio-nao-eficaz" />
                              <label htmlFor="nao_eficaz" className="flex-1 cursor-pointer">
                                <div className="flex items-center gap-2">
                                  <ThumbsDown className="w-5 h-5 text-red-600" />
                                  <span className="font-semibold text-red-700">Não foi eficaz</span>
                                </div>
                                <p className="text-xs text-slate-600 mt-1">O problema persiste</p>
                              </label>
                            </div>
                          </div>
                        </div>
                      </RadioGroup>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-slate-700">
                        Observações (opcional)
                      </Label>
                      <Textarea
                        value={observacoes}
                        onChange={(e) => setObservacoes(e.target.value)}
                        placeholder="Adicione observações sobre a avaliação, como melhorias ou problemas identificados..."
                        rows={4}
                        className="border-slate-300 focus:border-green-500"
                        data-testid="textarea-observacoes"
                      />
                    </div>
                  </div>
                </div>

                {/* Botão de envio */}
                <div className="pt-4 border-t">
                  <Button
                    onClick={handleSubmit}
                    disabled={evaluateMutation.isPending || !eficacyResult}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-md h-12"
                    data-testid="button-submit"
                  >
                    <CheckCircle className="w-5 h-5 mr-2" />
                    {evaluateMutation.isPending ? "Enviando..." : "Confirmar Avaliação"}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
