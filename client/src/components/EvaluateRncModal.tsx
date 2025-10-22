import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, XCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface EvaluateRncModalProps {
  isOpen: boolean;
  onClose: () => void;
  rncId: string;
  rncTitle: string;
}

export function EvaluateRncModal({ isOpen, onClose, rncId, rncTitle }: EvaluateRncModalProps) {
  const [result, setResult] = useState<"eficaz" | "nao_eficaz" | "">("");
  const [comments, setComments] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const evaluateMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest(`/api/rncs/${rncId}/evaluate`, {
        method: "POST",
        body: JSON.stringify({ result, comments })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rncs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Avaliação Registrada",
        description: "A avaliação de eficácia foi registrada com sucesso.",
      });
      handleClose();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao registrar avaliação",
        variant: "destructive"
      });
    }
  });

  const handleClose = () => {
    setResult("");
    setComments("");
    onClose();
  };

  const handleSubmit = () => {
    if (!result) {
      toast({
        title: "Atenção",
        description: "Selecione se a ação foi eficaz ou não",
        variant: "destructive"
      });
      return;
    }

    if (!comments.trim()) {
      toast({
        title: "Atenção",
        description: "Informe os comentários da avaliação",
        variant: "destructive"
      });
      return;
    }

    evaluateMutation.mutate();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            Avaliar Eficácia da Ação
          </DialogTitle>
          <DialogDescription>
            {rncTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="space-y-4">
            <Label className="text-base font-semibold">A ação tomada foi eficaz? *</Label>
            <RadioGroup value={result} onValueChange={(v) => setResult(v as "eficaz" | "nao_eficaz")}>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 border rounded-lg p-4 flex-1 cursor-pointer hover:bg-green-50 transition-colors">
                  <RadioGroupItem value="eficaz" id="eficaz" data-testid="radio-eficaz" />
                  <Label htmlFor="eficaz" className="flex items-center gap-2 cursor-pointer flex-1">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <div>
                      <div className="font-semibold">Eficaz</div>
                      <div className="text-sm text-muted-foreground">A ação resolveu o problema</div>
                    </div>
                  </Label>
                </div>

                <div className="flex items-center space-x-2 border rounded-lg p-4 flex-1 cursor-pointer hover:bg-red-50 transition-colors">
                  <RadioGroupItem value="nao_eficaz" id="nao_eficaz" data-testid="radio-nao-eficaz" />
                  <Label htmlFor="nao_eficaz" className="flex items-center gap-2 cursor-pointer flex-1">
                    <XCircle className="w-5 h-5 text-red-600" />
                    <div>
                      <div className="font-semibold">Não Eficaz</div>
                      <div className="text-sm text-muted-foreground">O problema persiste</div>
                    </div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label>Comentários da Avaliação *</Label>
            <Textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Descreva sua avaliação sobre a eficácia da ação tomada. Explique se o problema foi resolvido ou se ainda persiste..."
              rows={6}
              data-testid="textarea-evaluation-comments"
            />
          </div>

          <div className="flex gap-2 pt-4 border-t">
            <Button
              onClick={handleSubmit}
              disabled={evaluateMutation.isPending}
              className="flex-1"
              data-testid="button-submit-evaluation"
            >
              {evaluateMutation.isPending ? "Salvando..." : "Salvar Avaliação"}
            </Button>
            <Button
              onClick={handleClose}
              variant="outline"
              data-testid="button-cancel-evaluation"
            >
              Cancelar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
