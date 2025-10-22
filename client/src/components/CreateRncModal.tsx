import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { insertRncSchema, type InsertRnc, type User } from "@shared/schema";
import { Save, X, ArrowRight, ArrowLeft, AlertTriangle, CheckCircle, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CreateRncModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreateRncModal({ open, onClose }: CreateRncModalProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);

  const { data: users } = useQuery<Omit<User, 'password'>[]>({
    queryKey: ["/api/users?includeInactive=false"],
  });

  const { data: departments = [] } = useQuery<any[]>({
    queryKey: ["/api/config/departments?includeInactive=false"],
  });

  const { data: severities = [] } = useQuery<any[]>({
    queryKey: ['/api/config/severities?includeInactive=false'],
  });

  const { data: statuses = [] } = useQuery<any[]>({
    queryKey: ['/api/config/statuses?includeInactive=false'],
  });

  const form = useForm<InsertRnc>({
    resolver: zodResolver(insertRncSchema),
    defaultValues: {
      title: "",
      description: "",
      severity: "",
      detectionDate: new Date(),
      status: "",
      requester: "",
      requestingArea: "",
      destinationDepartment: "",
      methodAnalysis: "",
      machineAnalysis: "",
      materialAnalysis: "",
      manpowerAnalysis: "",
      measurementAnalysis: "",
      environmentAnalysis: "",
      why1: "",
      why2: "",
      why3: "",
      why4: "",
      why5: "",
      correctiveAction: "",
      preventiveAction: "",
      verification: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertRnc) => {
      const response = await apiRequest("/api/rncs", { method: "POST", body: data });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rncs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "RNC criada com sucesso",
        description: "O registro foi cadastrado no sistema.",
      });
      form.reset();
      setCurrentStep(1);
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Erro ao criar RNC",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertRnc) => {
    createMutation.mutate(data);
  };

  const handleNext = () => {
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleClose = () => {
    form.reset();
    setCurrentStep(1);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl h-[96vh] flex flex-col p-0 gap-0">
        {/* Header Moderno com gradiente */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-5 flex-shrink-0">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-white flex items-center gap-3">
              <div className="w-11 h-11 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              Nova Não Conformidade
            </DialogTitle>
            <p className="text-sm text-blue-50 mt-2">
              Etapa {currentStep} de 2 - {currentStep === 1 ? "Informações Básicas" : "Análise de Causa"}
            </p>
          </DialogHeader>
        </div>

        {/* Progress Bar Moderno */}
        <div className="relative bg-slate-200 h-2 flex-shrink-0">
          <div 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-500"
            style={{ width: `${(currentStep / 2) * 100}%` }}
          />
          <div className="absolute top-1/2 -translate-y-1/2 w-full flex justify-between px-6">
            <div className={`w-6 h-6 rounded-full border-2 ${currentStep >= 1 ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-300'} flex items-center justify-center transition-all shadow-md`}>
              {currentStep > 1 ? <CheckCircle className="w-4 h-4 text-white" /> : <span className="text-[10px] font-bold text-white">1</span>}
            </div>
            <div className={`w-6 h-6 rounded-full border-2 ${currentStep >= 2 ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-300'} flex items-center justify-center transition-all shadow-md`}>
              <span className="text-[10px] font-bold text-white">2</span>
            </div>
          </div>
        </div>

        {/* Content - com scroll independente */}
        <div className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50/20">
          <form onSubmit={form.handleSubmit(onSubmit)} className="p-6">
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <div className="space-y-5">
                <div className="bg-white rounded-2xl p-7 shadow-lg border border-slate-200/50 hover:shadow-xl transition-shadow">
                  <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    Dados Principais
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="md:col-span-2">
                      <Label htmlFor="title" className="text-sm font-semibold text-slate-700 mb-2 block">
                        Título <span className="text-red-600">*</span>
                      </Label>
                      <Input
                        id="title"
                        {...form.register("title")}
                        placeholder="Descreva resumidamente a não conformidade"
                        className="rounded-xl border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                        data-testid="input-title"
                      />
                    </div>

                    <div>
                      <Label htmlFor="detectionDate" className="text-sm font-semibold text-slate-700 mb-2 block">
                        Data de Detecção <span className="text-red-600">*</span>
                      </Label>
                      <Input
                        id="detectionDate"
                        type="date"
                        {...form.register("detectionDate")}
                        className="rounded-xl border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                        data-testid="input-detection-date"
                      />
                    </div>

                    <div>
                      <Label htmlFor="severity" className="text-sm font-semibold text-slate-700 mb-2 block">
                        Gravidade <span className="text-red-600">*</span>
                      </Label>
                      <Select
                        value={form.watch("severity")}
                        onValueChange={(value) => form.setValue("severity", value)}
                      >
                        <SelectTrigger className="rounded-xl border-slate-300" data-testid="select-severity">
                          <SelectValue placeholder="Selecione a gravidade" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {severities?.filter((sev: any) => sev.is_active !== false).map((severity: any) => (
                            <SelectItem key={severity.id} value={severity.id}>
                              {severity.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="requester" className="text-sm font-semibold text-slate-700 mb-2 block">
                        Solicitante <span className="text-red-600">*</span>
                      </Label>
                      <Select
                        value={form.watch("requester")}
                        onValueChange={(value) => form.setValue("requester", value)}
                      >
                        <SelectTrigger className="rounded-xl border-slate-300" data-testid="select-requester">
                          <SelectValue placeholder="Selecione o solicitante" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {users?.filter((u) => u.isActive).map((user) => (
                            <SelectItem key={user.id} value={user.id}>
                              {user.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="requestingArea" className="text-sm font-semibold text-slate-700 mb-2 block">
                        Área Solicitante <span className="text-red-600">*</span>
                      </Label>
                      <Select
                        value={form.watch("requestingArea")}
                        onValueChange={(value) => form.setValue("requestingArea", value)}
                      >
                        <SelectTrigger className="rounded-xl border-slate-300" data-testid="select-requesting-area">
                          <SelectValue placeholder="Selecione a área" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {departments?.filter((dept: any) => dept.is_active !== false).map((dept: any) => (
                            <SelectItem key={dept.id} value={dept.id}>
                              {dept.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="destinationDepartment" className="text-sm font-semibold text-slate-700 mb-2 block">
                        Departamento Destino <span className="text-red-600">*</span>
                      </Label>
                      <Select
                        value={form.watch("destinationDepartment")}
                        onValueChange={(value) => form.setValue("destinationDepartment", value)}
                      >
                        <SelectTrigger className="rounded-xl border-slate-300" data-testid="select-destination-dept">
                          <SelectValue placeholder="Selecione o destino" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {departments?.filter((dept: any) => dept.is_active !== false).map((dept: any) => (
                            <SelectItem key={dept.id} value={dept.id}>
                              {dept.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="assignedTo" className="text-sm font-semibold text-slate-700 mb-2 block">
                        Usuário Responsável
                      </Label>
                      <Select
                        value={form.watch("assignedTo") || ""}
                        onValueChange={(value) => form.setValue("assignedTo", value || undefined)}
                      >
                        <SelectTrigger className="rounded-xl border-slate-300" data-testid="select-assigned-to">
                          <SelectValue placeholder="Opcional" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {users?.filter((u) => u.isActive).map((user) => (
                            <SelectItem key={user.id} value={user.id}>
                              {user.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="md:col-span-2">
                      <Label htmlFor="description" className="text-sm font-semibold text-slate-700 mb-2 block">
                        Descrição Detalhada <span className="text-red-600">*</span>
                      </Label>
                      <Textarea
                        id="description"
                        {...form.register("description")}
                        placeholder="Descreva detalhadamente a não conformidade identificada"
                        className="min-h-[120px] rounded-xl border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                        data-testid="textarea-description"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Root Cause Analysis */}
            {currentStep === 2 && (
              <div className="space-y-5">
                {/* Ishikawa */}
                <div className="bg-white rounded-2xl p-7 shadow-lg border border-slate-200/50 hover:shadow-xl transition-shadow">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center shadow-md">
                      <AlertTriangle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">Análise de Ishikawa (6M)</h3>
                      <p className="text-sm text-slate-600">Método, Máquina, Material, Mão de Obra, Medição, Meio Ambiente</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { name: "methodAnalysis", label: "Método", icon: "📋" },
                      { name: "machineAnalysis", label: "Máquina", icon: "⚙️" },
                      { name: "materialAnalysis", label: "Material", icon: "📦" },
                      { name: "manpowerAnalysis", label: "Mão de Obra", icon: "👥" },
                      { name: "measurementAnalysis", label: "Medição", icon: "📏" },
                      { name: "environmentAnalysis", label: "Meio Ambiente", icon: "🌍" },
                    ].map((field) => (
                      <div key={field.name} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                        <Label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                          <span>{field.icon}</span>
                          {field.label}
                        </Label>
                        <Textarea
                          {...form.register(field.name as keyof InsertRnc)}
                          placeholder={`Análise de ${field.label.toLowerCase()}`}
                          className="min-h-[80px] rounded-xl border-slate-300 bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* 5 Whys */}
                <div className="bg-white rounded-2xl p-7 shadow-lg border border-slate-200/50 hover:shadow-xl transition-shadow">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-md">
                      <span className="text-2xl">❓</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">5 Porquês</h3>
                      <p className="text-sm text-slate-600">Identifique a causa raiz perguntando "por quê?" cinco vezes</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <div key={num} className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200/50 hover:border-purple-300/50 transition-colors">
                        <Label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                          <div className="w-7 h-7 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-md">
                            {num}
                          </div>
                          Por quê?
                        </Label>
                        <Textarea
                          {...form.register(`why${num}` as keyof InsertRnc)}
                          placeholder={`Responda o ${num}º porquê`}
                          className="min-h-[70px] rounded-xl border-slate-300 bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Footer Moderno - SEMPRE VISÍVEL */}
        <div className="border-t border-slate-200 px-6 py-4 bg-white/95 backdrop-blur-sm flex items-center justify-between flex-shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={currentStep === 1 ? handleClose : handleBack}
            className="border-slate-300 rounded-xl hover:bg-slate-50 px-6"
            data-testid="button-back-cancel"
          >
            {currentStep === 1 ? (
              <>
                <X className="w-4 h-4 mr-2" />
                Cancelar
              </>
            ) : (
              <>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </>
            )}
          </Button>

          {currentStep < 2 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl px-8 shadow-lg transition-all hover:shadow-xl"
              data-testid="button-next-step"
            >
              Próxima Etapa
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              type="submit"
              onClick={form.handleSubmit(onSubmit)}
              disabled={createMutation.isPending}
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl px-8 shadow-lg transition-all hover:shadow-xl"
              data-testid="button-save-rnc"
            >
              {createMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Salvar RNC
                </>
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
