import { useState, useEffect } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, XCircle, AlertTriangle, CalendarIcon } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { format, addDays } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ApproveRncModalProps {
  isOpen: boolean;
  onClose: () => void;
  rncId: string;
  rncTitle: string;
  currentSeverity?: string; // Gravidade atual da RNC
}

export function ApproveRncModal({ isOpen, onClose, rncId, rncTitle, currentSeverity }: ApproveRncModalProps) {
  const [action, setAction] = useState<"approve" | "reject" | null>(null);
  const [severity, setSeverity] = useState("");
  const [deadlineDate, setDeadlineDate] = useState<Date | undefined>(undefined);
  const [observacoes, setObservacoes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: severities = [] } = useQuery({
    queryKey: ['/api/config/severities?includeInactive=false'],
    enabled: isOpen,
  });

  // Pré-preencher gravidade quando modal abrir
  useEffect(() => {
    if (isOpen && currentSeverity && severities.length > 0) {
      setSeverity(currentSeverity);
      // Calcular data automaticamente baseada no SLA
      const selectedSeverity = severities.find((s: any) => s.id === currentSeverity);
      if (selectedSeverity?.deadlineDays) {
        const calculatedDate = addDays(new Date(), selectedSeverity.deadlineDays);
        setDeadlineDate(calculatedDate);
      }
    }
  }, [isOpen, currentSeverity, severities]);

  // Quando mudar gravidade, recalcular data automaticamente
  useEffect(() => {
    if (severity && severities.length > 0) {
      const selectedSeverity = severities.find((s: any) => s.id === severity);
      if (selectedSeverity && selectedSeverity.deadlineDays) {
        const calculatedDate = addDays(new Date(), selectedSeverity.deadlineDays);
        setDeadlineDate(calculatedDate);
      }
    }
  }, [severity, severities]);

  const handleSeverityChange = (newSeverity: string) => {
    setSeverity(newSeverity);
  };

  const approveMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest(`/api/rncs/${rncId}/approve`, {
        method: "POST",
        body: { 
          severity,
          deadlineDate: deadlineDate?.toISOString(),
          observacoes
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rncs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "RNC Aprovada",
        description: "A RNC foi aprovada e o usuário destino será notificado.",
      });
      handleClose();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao aprovar RNC",
        variant: "destructive"
      });
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest(`/api/rncs/${rncId}/reject`, {
        method: "POST",
        body: { reason: rejectionReason }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rncs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "RNC Rejeitada",
        description: "A RNC foi rejeitada.",
        variant: "destructive"
      });
      handleClose();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao rejeitar RNC",
        variant: "destructive"
      });
    }
  });

  const handleClose = () => {
    setAction(null);
    setSeverity("");
    setDeadlineDate(undefined);
    setObservacoes("");
    setRejectionReason("");
    onClose();
  };

  const handleSubmit = () => {
    if (action === "approve") {
      if (!severity || !deadlineDate) {
        toast({
          title: "Atenção",
          description: "Selecione a gravidade e defina a data limite",
          variant: "destructive"
        });
        return;
      }
      approveMutation.mutate();
    } else if (action === "reject") {
      if (!rejectionReason.trim()) {
        toast({
          title: "Atenção",
          description: "Informe o motivo da rejeição",
          variant: "destructive"
        });
        return;
      }
      rejectMutation.mutate();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-600" />
            Aprovar ou Rejeitar RNC
          </DialogTitle>
          <DialogDescription>
            {rncTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {!action && (
            <div className="grid grid-cols-2 gap-4">
              <Button
                onClick={() => setAction("approve")}
                className="h-24 flex flex-col items-center gap-2 bg-green-600 hover:bg-green-700"
                data-testid="button-approve"
              >
                <CheckCircle className="w-8 h-8" />
                <span>Aprovar</span>
              </Button>
              <Button
                onClick={() => setAction("reject")}
                variant="destructive"
                className="h-24 flex flex-col items-center gap-2"
                data-testid="button-reject"
              >
                <XCircle className="w-8 h-8" />
                <span>Rejeitar</span>
              </Button>
            </div>
          )}

          {action === "approve" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Gravidade da RNC *</Label>
                <Select value={severity} onValueChange={handleSeverityChange}>
                  <SelectTrigger data-testid="select-severity">
                    <SelectValue placeholder="Selecione a gravidade" />
                  </SelectTrigger>
                  <SelectContent>
                    {severities.map((sev: any) => (
                      <SelectItem key={sev.id} value={sev.id}>
                        {sev.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Data Limite para Resposta *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                      data-testid="button-deadline-picker"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {deadlineDate ? format(deadlineDate, "PPP", { locale: ptBR }) : "Selecione a data limite"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={deadlineDate}
                      onSelect={setDeadlineDate}
                      disabled={(date) => date < new Date()}
                      initialFocus
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
                <p className="text-xs text-muted-foreground">
                  Define a data limite para responder. Se não responder no prazo, fica "Vencida" no Dashboard.
                </p>
              </div>

              <div className="space-y-2">
                <Label>Observações</Label>
                <Textarea
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Observações sobre a aprovação..."
                  rows={3}
                  data-testid="textarea-observacoes"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleSubmit}
                  disabled={approveMutation.isPending}
                  className="flex-1"
                  data-testid="button-confirm-approve"
                >
                  {approveMutation.isPending ? "Aprovando..." : "Confirmar Aprovação"}
                </Button>
                <Button
                  onClick={() => setAction(null)}
                  variant="outline"
                  data-testid="button-cancel"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}

          {action === "reject" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Motivo da Rejeição *</Label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Descreva o motivo da rejeição..."
                  rows={4}
                  data-testid="textarea-rejection-reason"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleSubmit}
                  disabled={rejectMutation.isPending}
                  variant="destructive"
                  className="flex-1"
                  data-testid="button-confirm-reject"
                >
                  {rejectMutation.isPending ? "Rejeitando..." : "Confirmar Rejeição"}
                </Button>
                <Button
                  onClick={() => setAction(null)}
                  variant="outline"
                  data-testid="button-cancel-reject"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
