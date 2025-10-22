import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { FileText, AlertCircle, Calendar, TrendingUp, Send, Sparkles } from "lucide-react";
import type { Rnc } from "@shared/schema";

export default function PlanosAcao() {
  const { toast } = useToast();
  const [selectedRnc, setSelectedRnc] = useState<Rnc | null>(null);
  const [analiseType, setAnaliseType] = useState<"ishikawa" | "5whys">("ishikawa");
  
  // Campos 5W2H
  const [what, setWhat] = useState("");
  const [why, setWhy] = useState("");
  const [who, setWho] = useState("");
  const [when, setWhen] = useState("");
  const [where, setWhere] = useState("");
  const [how, setHow] = useState("");
  const [howMuch, setHowMuch] = useState("");

  // Ishikawa (6M)
  const [maoDeObra, setMaoDeObra] = useState("");
  const [metodo, setMetodo] = useState("");
  const [material, setMaterial] = useState("");
  const [maquina, setMaquina] = useState("");
  const [medida, setMedida] = useState("");
  const [meioAmbiente, setMeioAmbiente] = useState("");

  // 5 Porquês
  const [porque1, setPorque1] = useState("");
  const [porque2, setPorque2] = useState("");
  const [porque3, setPorque3] = useState("");
  const [porque4, setPorque4] = useState("");
  const [porque5, setPorque5] = useState("");

  const { data: currentUser } = useQuery({
    queryKey: ["/api/auth/me"],
  });

  const { data: rncs = [], isLoading } = useQuery<Rnc[]>({
    queryKey: ["/api/rncs"],
  });

  const { data: departments = [] } = useQuery<any[]>({
    queryKey: ["/api/config/departments"],
  });

  // Filtrar apenas RNCs em plano de ação atribuídas ao usuário atual
  const userId = currentUser?.user?.id;
  const rncsEmPlanoAcao = rncs.filter(
    rnc => rnc.workflowStatus === "em_plano_acao" && rnc.assignedTo === userId
  );

  const respondMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest(`/api/rncs/${data.rncId}/respond`, {
        method: "POST",
        body: JSON.stringify({
          actionPlan: data.actionPlan,
          rootCauseAnalysis: data.rootCauseAnalysis,
          analysisType: data.analysisType
        })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rncs"] });
      toast({
        title: "Resposta Enviada",
        description: "Suas ações 5W2H foram enviadas e o solicitante foi notificado.",
      });
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao enviar",
        description: error.message || "Não foi possível enviar a resposta",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setSelectedRnc(null);
    setWhat("");
    setWhy("");
    setWho("");
    setWhen("");
    setWhere("");
    setHow("");
    setHowMuch("");
    setMaoDeObra("");
    setMetodo("");
    setMaterial("");
    setMaquina("");
    setMedida("");
    setMeioAmbiente("");
    setPorque1("");
    setPorque2("");
    setPorque3("");
    setPorque4("");
    setPorque5("");
  };

  const handleSubmit = () => {
    if (!selectedRnc || !what || !why || !who || !when) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos obrigatórios do 5W2H",
        variant: "destructive",
      });
      return;
    }

    const actionPlan = {
      what,
      why,
      who,
      when,
      where,
      how,
      howMuch
    };

    let rootCauseAnalysis: any = {};
    if (analiseType === "ishikawa") {
      if (!maoDeObra && !metodo && !material && !maquina && !medida && !meioAmbiente) {
        toast({
          title: "Análise incompleta",
          description: "Preencha pelo menos um campo da análise Ishikawa",
          variant: "destructive",
        });
        return;
      }
      rootCauseAnalysis = {
        maoDeObra,
        metodo,
        material,
        maquina,
        medida,
        meioAmbiente
      };
    } else {
      if (!porque1) {
        toast({
          title: "Análise incompleta",
          description: "Preencha pelo menos o primeiro 'Por quê?'",
          variant: "destructive",
        });
        return;
      }
      rootCauseAnalysis = {
        porque1,
        porque2,
        porque3,
        porque4,
        porque5
      };
    }

    respondMutation.mutate({
      rncId: selectedRnc.id,
      actionPlan,
      rootCauseAnalysis,
      analysisType: analiseType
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <Header 
        title="Ações 5W2H" 
        subtitle="Responda às RNCs com plano de ação estruturado e análise de causa raiz"
      />

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Lista de RNCs em plano de ação */}
        <Card className="xl:col-span-2 shadow-lg border-slate-200/60">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
            <CardTitle className="flex items-center gap-2">
              <div className="p-2 bg-white rounded-lg shadow-sm">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <span>Minhas RNCs ({rncsEmPlanoAcao.length})</span>
            </CardTitle>
            <CardDescription>
              RNCs atribuídas a você aguardando ações 5W2H
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : rncsEmPlanoAcao.length === 0 ? (
              <div className="text-center py-12">
                <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                  <FileText className="w-8 h-8 text-blue-600" />
                </div>
                <p className="text-slate-600 font-medium">Nenhuma RNC atribuída</p>
                <p className="text-sm text-slate-400 mt-1">Você não possui RNCs para responder</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                {rncsEmPlanoAcao.map((rnc) => (
                  <div
                    key={rnc.id}
                    onClick={() => setSelectedRnc(rnc)}
                    className={`group p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedRnc?.id === rnc.id
                        ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-md scale-[1.02]'
                        : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50 hover:shadow-sm'
                    }`}
                    data-testid={`card-rnc-${rnc.id}`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-semibold text-slate-900 flex-1 pr-2">{rnc.title}</h4>
                      <Badge className="bg-blue-100 text-blue-700 border-blue-300 hover:bg-blue-200">
                        Em Ação
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 mb-3 line-clamp-2">{rnc.description}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-md">
                        <Calendar className="w-3 h-3" />
                        Prazo: {formatDate(rnc.deadlineDate)}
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

        {/* Formulário de resposta */}
        <Card className="xl:col-span-3 shadow-lg border-slate-200/60">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b">
            <CardTitle className="flex items-center gap-2">
              <div className="p-2 bg-white rounded-lg shadow-sm">
                <Sparkles className="w-5 h-5 text-purple-600" />
              </div>
              {selectedRnc ? "Preencher Ações 5W2H" : "Selecione uma RNC"}
            </CardTitle>
            <CardDescription>
              {selectedRnc ? "Preencha o plano 5W2H e a análise de causa raiz" : "Clique em uma RNC ao lado para começar"}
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

                {/* Plano 5W2H */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center text-white font-bold">
                      5W
                    </div>
                    <h3 className="font-semibold text-slate-900 text-lg">Plano de Ação 5W2H</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-blue-600 flex items-center gap-1">
                        <span className="bg-blue-100 w-6 h-6 rounded-full flex items-center justify-center text-xs">W</span>
                        O quê? (What) *
                      </Label>
                      <Input
                        value={what}
                        onChange={(e) => setWhat(e.target.value)}
                        placeholder="O que será feito?"
                        className="border-slate-300 focus:border-blue-500"
                        data-testid="input-what"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-purple-600 flex items-center gap-1">
                        <span className="bg-purple-100 w-6 h-6 rounded-full flex items-center justify-center text-xs">W</span>
                        Por quê? (Why) *
                      </Label>
                      <Input
                        value={why}
                        onChange={(e) => setWhy(e.target.value)}
                        placeholder="Por que será feito?"
                        className="border-slate-300 focus:border-purple-500"
                        data-testid="input-why"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-green-600 flex items-center gap-1">
                        <span className="bg-green-100 w-6 h-6 rounded-full flex items-center justify-center text-xs">W</span>
                        Quem? (Who) *
                      </Label>
                      <Input
                        value={who}
                        onChange={(e) => setWho(e.target.value)}
                        placeholder="Quem fará?"
                        className="border-slate-300 focus:border-green-500"
                        data-testid="input-who"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-orange-600 flex items-center gap-1">
                        <span className="bg-orange-100 w-6 h-6 rounded-full flex items-center justify-center text-xs">W</span>
                        Quando? (When) *
                      </Label>
                      <Input
                        type="date"
                        value={when}
                        onChange={(e) => setWhen(e.target.value)}
                        className="border-slate-300 focus:border-orange-500"
                        data-testid="input-when"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-pink-600 flex items-center gap-1">
                        <span className="bg-pink-100 w-6 h-6 rounded-full flex items-center justify-center text-xs">W</span>
                        Onde? (Where)
                      </Label>
                      <Input
                        value={where}
                        onChange={(e) => setWhere(e.target.value)}
                        placeholder="Onde será feito?"
                        className="border-slate-300 focus:border-pink-500"
                        data-testid="input-where"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-red-600 flex items-center gap-1">
                        <span className="bg-red-100 w-6 h-6 rounded-full flex items-center justify-center text-xs">H</span>
                        Quanto? (How Much)
                      </Label>
                      <Input
                        value={howMuch}
                        onChange={(e) => setHowMuch(e.target.value)}
                        placeholder="Quanto custará?"
                        className="border-slate-300 focus:border-red-500"
                        data-testid="input-how-much"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-cyan-600 flex items-center gap-1">
                      <span className="bg-cyan-100 w-6 h-6 rounded-full flex items-center justify-center text-xs">H</span>
                      Como? (How)
                    </Label>
                    <Textarea
                      value={how}
                      onChange={(e) => setHow(e.target.value)}
                      placeholder="Como será feito? Descreva o processo..."
                      rows={3}
                      className="border-slate-300 focus:border-cyan-500"
                      data-testid="textarea-how"
                    />
                  </div>
                </div>

                {/* Análise de Causa Raiz */}
                <div className="space-y-4 pt-4 border-t">
                  <div className="flex items-center gap-2 pb-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-500 rounded-lg flex items-center justify-center text-white font-bold">
                      🔍
                    </div>
                    <h3 className="font-semibold text-slate-900 text-lg">Análise de Causa Raiz</h3>
                  </div>
                  
                  <Tabs value={analiseType} onValueChange={(v) => setAnaliseType(v as "ishikawa" | "5whys")}>
                    <TabsList className="grid w-full grid-cols-2 bg-slate-100">
                      <TabsTrigger value="ishikawa" className="data-[state=active]:bg-white" data-testid="tab-ishikawa">
                        Ishikawa (6M)
                      </TabsTrigger>
                      <TabsTrigger value="5whys" className="data-[state=active]:bg-white" data-testid="tab-5whys">
                        5 Porquês
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="ishikawa" className="space-y-3 mt-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-sm font-semibold flex items-center gap-2">
                            <span className="text-lg">👷</span>
                            Mão de Obra
                          </Label>
                          <Textarea
                            value={maoDeObra}
                            onChange={(e) => setMaoDeObra(e.target.value)}
                            placeholder="Causas relacionadas a pessoas..."
                            rows={2}
                            className="border-slate-300"
                            data-testid="textarea-mao-de-obra"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm font-semibold flex items-center gap-2">
                            <span className="text-lg">📚</span>
                            Método
                          </Label>
                          <Textarea
                            value={metodo}
                            onChange={(e) => setMetodo(e.target.value)}
                            placeholder="Causas relacionadas a processos..."
                            rows={2}
                            className="border-slate-300"
                            data-testid="textarea-metodo"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm font-semibold flex items-center gap-2">
                            <span className="text-lg">📦</span>
                            Material
                          </Label>
                          <Textarea
                            value={material}
                            onChange={(e) => setMaterial(e.target.value)}
                            placeholder="Causas relacionadas a matéria-prima..."
                            rows={2}
                            className="border-slate-300"
                            data-testid="textarea-material"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm font-semibold flex items-center gap-2">
                            <span className="text-lg">⚙️</span>
                            Máquina
                          </Label>
                          <Textarea
                            value={maquina}
                            onChange={(e) => setMaquina(e.target.value)}
                            placeholder="Causas relacionadas a equipamentos..."
                            rows={2}
                            className="border-slate-300"
                            data-testid="textarea-maquina"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm font-semibold flex items-center gap-2">
                            <span className="text-lg">📏</span>
                            Medida
                          </Label>
                          <Textarea
                            value={medida}
                            onChange={(e) => setMedida(e.target.value)}
                            placeholder="Causas relacionadas a medições..."
                            rows={2}
                            className="border-slate-300"
                            data-testid="textarea-medida"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm font-semibold flex items-center gap-2">
                            <span className="text-lg">🌍</span>
                            Meio Ambiente
                          </Label>
                          <Textarea
                            value={meioAmbiente}
                            onChange={(e) => setMeioAmbiente(e.target.value)}
                            placeholder="Causas relacionadas ao ambiente..."
                            rows={2}
                            className="border-slate-300"
                            data-testid="textarea-meio-ambiente"
                          />
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="5whys" className="space-y-3 mt-4">
                      {[1, 2, 3, 4, 5].map((num) => {
                        const value = [porque1, porque2, porque3, porque4, porque5][num - 1];
                        const setValue = [setPorque1, setPorque2, setPorque3, setPorque4, setPorque5][num - 1];
                        
                        return (
                          <div key={num} className="space-y-2">
                            <Label className="text-sm font-semibold flex items-center gap-2">
                              <span className="bg-gradient-to-br from-orange-500 to-red-500 w-7 h-7 rounded-full flex items-center justify-center text-white text-xs">
                                {num}
                              </span>
                              {num}º Por quê? {num === 1 && "*"}
                            </Label>
                            <Textarea
                              value={value}
                              onChange={(e) => setValue(e.target.value)}
                              placeholder={num === 1 ? "Por que o problema ocorreu?" : num === 5 ? "Causa raiz do problema" : "Por que isso aconteceu?"}
                              rows={2}
                              className="border-slate-300"
                              data-testid={`textarea-porque-${num}`}
                            />
                          </div>
                        );
                      })}
                    </TabsContent>
                  </Tabs>
                </div>

                {/* Botão de envio */}
                <div className="pt-4 border-t">
                  <Button
                    onClick={handleSubmit}
                    disabled={respondMutation.isPending}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md h-12"
                    data-testid="button-submit"
                  >
                    <Send className="w-5 h-5 mr-2" />
                    {respondMutation.isPending ? "Enviando..." : "Enviar Resposta Completa"}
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
