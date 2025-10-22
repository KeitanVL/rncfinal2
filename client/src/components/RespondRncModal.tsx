import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { FileText, Network, HelpCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface RespondRncModalProps {
  isOpen: boolean;
  onClose: () => void;
  rncId: string;
  rncTitle: string;
}

export function RespondRncModal({ isOpen, onClose, rncId, rncTitle }: RespondRncModalProps) {
  const [methodology, setMethodology] = useState<"ishikawa" | "5whys">("ishikawa");
  const [actionPlan, setActionPlan] = useState("");
  
  // Ishikawa fields
  const [methodAnalysis, setMethodAnalysis] = useState("");
  const [machineAnalysis, setMachineAnalysis] = useState("");
  const [materialAnalysis, setMaterialAnalysis] = useState("");
  const [manpowerAnalysis, setManpowerAnalysis] = useState("");
  const [measurementAnalysis, setMeasurementAnalysis] = useState("");
  const [environmentAnalysis, setEnvironmentAnalysis] = useState("");

  // 5 Whys fields
  const [why1, setWhy1] = useState("");
  const [why2, setWhy2] = useState("");
  const [why3, setWhy3] = useState("");
  const [why4, setWhy4] = useState("");
  const [why5, setWhy5] = useState("");
  const [rootCause, setRootCause] = useState("");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const respondMutation = useMutation({
    mutationFn: async () => {
      const data = methodology === "ishikawa" ? {
        actionPlan,
        methodAnalysis,
        machineAnalysis,
        materialAnalysis,
        manpowerAnalysis,
        measurementAnalysis,
        environmentAnalysis,
      } : {
        actionPlan,
        why1,
        why2,
        why3,
        why4,
        why5,
        rootCause,
      };

      return await apiRequest(`/api/rncs/${rncId}/respond`, {
        method: "POST",
        body: JSON.stringify(data)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rncs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Resposta Enviada",
        description: "Sua resposta foi enviada e o solicitante será notificado para avaliação.",
      });
      handleClose();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao enviar resposta",
        variant: "destructive"
      });
    }
  });

  const handleClose = () => {
    setActionPlan("");
    setMethodAnalysis("");
    setMachineAnalysis("");
    setMaterialAnalysis("");
    setManpowerAnalysis("");
    setMeasurementAnalysis("");
    setEnvironmentAnalysis("");
    setWhy1("");
    setWhy2("");
    setWhy3("");
    setWhy4("");
    setWhy5("");
    setRootCause("");
    onClose();
  };

  const handleSubmit = () => {
    if (!actionPlan.trim()) {
      toast({
        title: "Atenção",
        description: "Informe o plano de ação",
        variant: "destructive"
      });
      return;
    }

    if (methodology === "ishikawa") {
      if (!methodAnalysis && !machineAnalysis && !materialAnalysis && 
          !manpowerAnalysis && !measurementAnalysis && !environmentAnalysis) {
        toast({
          title: "Atenção",
          description: "Preencha pelo menos um campo da análise Ishikawa",
          variant: "destructive"
        });
        return;
      }
    } else {
      if (!why1 || !rootCause) {
        toast({
          title: "Atenção",
          description: "Preencha pelo menos o primeiro 'Por quê' e a causa raiz",
          variant: "destructive"
        });
        return;
      }
    }

    respondMutation.mutate();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            Responder RNC com Plano de Ação
          </DialogTitle>
          <DialogDescription>
            {rncTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label>Plano de Ação *</Label>
            <Textarea
              value={actionPlan}
              onChange={(e) => setActionPlan(e.target.value)}
              placeholder="Descreva o plano de ação para resolver esta não conformidade..."
              rows={4}
              data-testid="textarea-action-plan"
            />
          </div>

          <div className="space-y-4">
            <Label className="text-lg font-semibold">Análise de Causa Raiz *</Label>
            <Tabs value={methodology} onValueChange={(v) => setMethodology(v as "ishikawa" | "5whys")}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="ishikawa" className="flex items-center gap-2" data-testid="tab-ishikawa">
                  <Network className="w-4 h-4" />
                  Ishikawa (6M)
                </TabsTrigger>
                <TabsTrigger value="5whys" className="flex items-center gap-2" data-testid="tab-5whys">
                  <HelpCircle className="w-4 h-4" />
                  5 Porquês
                </TabsTrigger>
              </TabsList>

              <TabsContent value="ishikawa" className="space-y-4 mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { value: methodAnalysis, setter: setMethodAnalysis, label: "Método", icon: "🔧", placeholder: "Processos, procedimentos..." },
                    { value: machineAnalysis, setter: setMachineAnalysis, label: "Máquina", icon: "⚙️", placeholder: "Equipamentos, ferramentas..." },
                    { value: materialAnalysis, setter: setMaterialAnalysis, label: "Material", icon: "📦", placeholder: "Matéria-prima, insumos..." },
                    { value: manpowerAnalysis, setter: setManpowerAnalysis, label: "Mão de Obra", icon: "👥", placeholder: "Treinamento, capacitação..." },
                    { value: measurementAnalysis, setter: setMeasurementAnalysis, label: "Medição", icon: "📊", placeholder: "Instrumentos, calibração..." },
                    { value: environmentAnalysis, setter: setEnvironmentAnalysis, label: "Meio Ambiente", icon: "🌍", placeholder: "Condições, layout..." },
                  ].map(({ value, setter, label, icon, placeholder }) => (
                    <div key={label} className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <span>{icon}</span>
                        {label}
                      </Label>
                      <Textarea
                        value={value}
                        onChange={(e) => setter(e.target.value)}
                        placeholder={placeholder}
                        rows={3}
                        data-testid={`textarea-${label.toLowerCase().replace(/\s/g, '-')}`}
                      />
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="5whys" className="space-y-4 mt-4">
                {[
                  { value: why1, setter: setWhy1, label: "Por quê 1?", required: true },
                  { value: why2, setter: setWhy2, label: "Por quê 2?" },
                  { value: why3, setter: setWhy3, label: "Por quê 3?" },
                  { value: why4, setter: setWhy4, label: "Por quê 4?" },
                  { value: why5, setter: setWhy5, label: "Por quê 5?" },
                ].map(({ value, setter, label, required }) => (
                  <div key={label} className="space-y-2">
                    <Label>{label} {required && <span className="text-red-500">*</span>}</Label>
                    <Textarea
                      value={value}
                      onChange={(e) => setter(e.target.value)}
                      placeholder={`Digite o ${label.toLowerCase()}`}
                      rows={2}
                      data-testid={`textarea-${label.toLowerCase().replace(/[\s?]/g, '-')}`}
                    />
                  </div>
                ))}
                <div className="space-y-2">
                  <Label>Causa Raiz <span className="text-red-500">*</span></Label>
                  <Textarea
                    value={rootCause}
                    onChange={(e) => setRootCause(e.target.value)}
                    placeholder="Descreva a causa raiz identificada..."
                    rows={3}
                    data-testid="textarea-root-cause"
                  />
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="flex gap-2 pt-4 border-t">
            <Button
              onClick={handleSubmit}
              disabled={respondMutation.isPending}
              className="flex-1"
              data-testid="button-submit-response"
            >
              {respondMutation.isPending ? "Enviando..." : "Enviar Resposta"}
            </Button>
            <Button
              onClick={handleClose}
              variant="outline"
              data-testid="button-cancel-response"
            >
              Cancelar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
