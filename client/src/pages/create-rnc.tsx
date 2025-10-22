import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { insertRncSchema, type InsertRnc, type User } from "@shared/schema";
import { Save, X, CheckCircle2, ArrowRight, ArrowLeft, FileText, AlertTriangle, Building2, Calendar, User as UserIcon, Tag, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

export default function CreateRnc() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);

  const { data: users } = useQuery<Omit<User, 'password'>[]>({
    queryKey: ["/api/users?includeInactive=false"],
  });

  const { data: departments = [] } = useQuery({
    queryKey: ["/api/config/departments?includeInactive=false"],
  });

  const { data: severities = [] } = useQuery({
    queryKey: ['/api/config/severities?includeInactive=false'],
  });

  const { data: statuses = [] } = useQuery({
    queryKey: ['/api/config/statuses?includeInactive=false'],
  });

  const { data: reasons = [] } = useQuery({
    queryKey: ['/api/config/reasons?includeInactive=false'],
  });

  const form = useForm<InsertRnc>({
    resolver: zodResolver(insertRncSchema),
    defaultValues: {
      title: "",
      description: "",
      severity: "",
      reason: "",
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
        title: "RNC criada com sucesso!",
        description: "A não conformidade foi registrada no sistema.",
      });
      setLocation("/rncs");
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

  const steps = [
    { id: 1, title: "Informações Básicas", icon: FileText },
    { id: 2, title: "Análise de Causa", icon: AlertTriangle },
  ];

  const progress = currentStep === 1 ? 50 : 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30">
      {/* Modern Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Nova RNC
                </h1>
                <p className="text-sm text-gray-600 mt-1">Registro de Não Conformidade</p>
              </div>
            </div>
            <Button 
              onClick={() => setLocation("/rncs")}
              variant="outline" 
              className="hover:bg-gray-50"
              data-testid="button-cancel"
            >
              <X className="w-4 h-4 mr-2" />
              Cancelar
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              
              return (
                <div key={step.id} className="flex items-center flex-1">
                  <div className={cn(
                    "flex items-center gap-3 flex-1",
                    index < steps.length - 1 && "relative"
                  )}>
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300",
                      isActive && "bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg shadow-blue-500/30",
                      isCompleted && "bg-gradient-to-br from-green-500 to-emerald-500 shadow-lg shadow-green-500/30",
                      !isActive && !isCompleted && "bg-gray-200"
                    )}>
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      ) : (
                        <Icon className={cn(
                          "w-5 h-5",
                          isActive ? "text-white" : "text-gray-500"
                        )} />
                      )}
                    </div>
                    <div className="hidden sm:block">
                      <p className={cn(
                        "text-sm font-semibold",
                        isActive && "text-blue-600",
                        isCompleted && "text-green-600",
                        !isActive && !isCompleted && "text-gray-500"
                      )}>
                        {step.title}
                      </p>
                      <p className="text-xs text-gray-500">Etapa {step.id} de {steps.length}</p>
                    </div>
                    {index < steps.length - 1 && (
                      <div className="hidden lg:block flex-1 h-0.5 mx-4 bg-gray-200">
                        <div 
                          className={cn(
                            "h-full transition-all duration-500",
                            currentStep > step.id ? "bg-gradient-to-r from-green-500 to-emerald-500 w-full" : "w-0"
                          )}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Form Card */}
        <Card className="overflow-hidden shadow-xl border-0">
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="p-6 lg:p-8 space-y-8">
              {currentStep === 1 && (
                <>
                  {/* Basic Info Section */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">Informações Básicas</h2>
                        <p className="text-sm text-gray-600">Preencha os dados essenciais da RNC</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                          <Calendar className="w-4 h-4 text-blue-600" />
                          Data da Ocorrência <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          type="date"
                          {...form.register("detectionDate")}
                          defaultValue={new Date().toISOString().split('T')[0]}
                          className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500/20"
                          data-testid="input-detection-date"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                          <Tag className="w-4 h-4 text-red-600" />
                          Gravidade <span className="text-red-500">*</span>
                        </Label>
                        <Select
                          value={form.watch("severity")}
                          onValueChange={(value) => form.setValue("severity", value)}
                        >
                          <SelectTrigger className="h-11 border-gray-300 focus:border-blue-500" data-testid="select-severity">
                            <SelectValue placeholder="Selecione a gravidade" />
                          </SelectTrigger>
                          <SelectContent>
                            {severities?.map((severity: any) => (
                              <SelectItem key={severity.id} value={severity.id}>
                                <div className="flex items-center gap-2">
                                  <div 
                                    className="w-2 h-2 rounded-full" 
                                    style={{ backgroundColor: severity.color }}
                                  />
                                  {severity.name}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                          Motivo
                        </Label>
                        <Select
                          value={form.watch("reason") || ""}
                          onValueChange={(value) => form.setValue("reason", value)}
                        >
                          <SelectTrigger className="h-11 border-gray-300 focus:border-blue-500" data-testid="select-reason">
                            <SelectValue placeholder="Selecione o motivo (opcional)" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">Nenhum motivo</SelectItem>
                            {reasons?.map((reason: any) => (
                              <SelectItem key={reason.id} value={reason.name}>
                                {reason.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                          <UserIcon className="w-4 h-4 text-purple-600" />
                          Solicitante <span className="text-red-500">*</span>
                        </Label>
                        <Select
                          value={form.watch("requester")}
                          onValueChange={(value) => form.setValue("requester", value)}
                        >
                          <SelectTrigger className="h-11 border-gray-300 focus:border-blue-500" data-testid="select-requester">
                            <SelectValue placeholder="Selecione o solicitante" />
                          </SelectTrigger>
                          <SelectContent>
                            {users?.map((user) => (
                              <SelectItem key={user.id} value={user.id}>
                                {user.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                          <Building2 className="w-4 h-4 text-green-600" />
                          Área Solicitante <span className="text-red-500">*</span>
                        </Label>
                        <Select
                          value={form.watch("requestingArea")}
                          onValueChange={(value) => form.setValue("requestingArea", value)}
                        >
                          <SelectTrigger className="h-11 border-gray-300 focus:border-blue-500" data-testid="select-requesting-area">
                            <SelectValue placeholder="Selecione a área" />
                          </SelectTrigger>
                          <SelectContent>
                            {departments?.map((dept: any) => (
                              <SelectItem key={dept.id} value={dept.id}>
                                {dept.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                          <Building2 className="w-4 h-4 text-orange-600" />
                          Departamento Destino <span className="text-red-500">*</span>
                        </Label>
                        <Select
                          value={form.watch("destinationDepartment")}
                          onValueChange={(value) => form.setValue("destinationDepartment", value)}
                        >
                          <SelectTrigger className="h-11 border-gray-300 focus:border-blue-500" data-testid="select-destination-dept">
                            <SelectValue placeholder="Departamento responsável pela tratativa" />
                          </SelectTrigger>
                          <SelectContent>
                            {departments?.map((dept: any) => (
                              <SelectItem key={dept.id} value={dept.id}>
                                {dept.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                          <UserIcon className="w-4 h-4 text-indigo-600" />
                          Usuário Destino
                        </Label>
                        <Select
                          value={form.watch("assignedTo") || ""}
                          onValueChange={(value) => form.setValue("assignedTo", value || undefined)}
                        >
                          <SelectTrigger className="h-11 border-gray-300 focus:border-blue-500" data-testid="select-assigned-to">
                            <SelectValue placeholder="Selecione o responsável (opcional)" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">Nenhum</SelectItem>
                            {users?.map((user) => (
                              <SelectItem key={user.id} value={user.id}>
                                {user.name} - {user.department}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Description Section */}
                  <div className="space-y-6 pt-6 border-t border-gray-200">
                    <div className="flex items-center gap-3 pb-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-green-50 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">Descrição da Não Conformidade</h2>
                        <p className="text-sm text-gray-600">Detalhe o problema identificado</p>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">
                          Título <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          {...form.register("title")}
                          placeholder="Resumo objetivo do problema"
                          className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500/20"
                          data-testid="input-title"
                        />
                        <p className="text-xs text-gray-500">Seja claro e específico</p>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">
                          Descrição Detalhada <span className="text-red-500">*</span>
                        </Label>
                        <Textarea
                          {...form.register("description")}
                          placeholder="Descreva em detalhes: O que aconteceu? Onde? Quando? Como foi detectado? Qual o impacto?"
                          rows={6}
                          className="resize-none border-gray-300 focus:border-blue-500 focus:ring-blue-500/20"
                          data-testid="textarea-description"
                        />
                        <p className="text-xs text-gray-500">
                          Inclua todas as informações relevantes para compreensão do problema
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {currentStep === 2 && (
                <>
                  {/* Cause Analysis Section */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
                      <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-amber-50 rounded-lg flex items-center justify-center">
                        <AlertTriangle className="w-5 h-5 text-amber-600" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">Análise de Causa Raiz</h2>
                        <p className="text-sm text-gray-600">Identifique as causas fundamentais</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {[
                        { field: "methodAnalysis", label: "Método", icon: "🔧", placeholder: "Processos, procedimentos, instruções..." },
                        { field: "machineAnalysis", label: "Máquina", icon: "⚙️", placeholder: "Equipamentos, ferramentas, tecnologia..." },
                        { field: "materialAnalysis", label: "Material", icon: "📦", placeholder: "Matéria-prima, insumos, componentes..." },
                        { field: "manpowerAnalysis", label: "Mão de Obra", icon: "👥", placeholder: "Treinamento, capacitação, experiência..." },
                        { field: "measurementAnalysis", label: "Medição", icon: "📊", placeholder: "Instrumentos, calibração, análises..." },
                        { field: "environmentAnalysis", label: "Meio Ambiente", icon: "🌍", placeholder: "Condições físicas, layout, iluminação..." },
                      ].map(({ field, label, icon, placeholder }) => (
                        <div key={field} className="space-y-2">
                          <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <span>{icon}</span>
                            {label}
                          </Label>
                          <Textarea
                            {...form.register(field as any)}
                            placeholder={placeholder}
                            rows={3}
                            className="resize-none border-gray-300 focus:border-blue-500 focus:ring-blue-500/20"
                            data-testid={`textarea-${field}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 5 Whys */}
                  <div className="space-y-6 pt-6 border-t border-gray-200">
                    <div className="flex items-center gap-3 pb-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-purple-50 rounded-lg flex items-center justify-center">
                        <span className="text-lg">❓</span>
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">5 Porquês</h2>
                        <p className="text-sm text-gray-600">Aprofunde na causa raiz</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <div key={num} className="space-y-2">
                          <Label className="text-sm font-semibold text-gray-700">
                            Por quê {num}?
                          </Label>
                          <Input
                            {...form.register(`why${num}` as any)}
                            placeholder={`Porque...`}
                            className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500/20"
                            data-testid={`input-why${num}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-6 pt-6 border-t border-gray-200">
                    <div className="flex items-center gap-3 pb-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">Ações e Verificação</h2>
                        <p className="text-sm text-gray-600">Defina as ações necessárias</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">
                          Ação Corretiva
                        </Label>
                        <Textarea
                          {...form.register("correctiveAction")}
                          placeholder="Ação imediata para corrigir o problema..."
                          rows={3}
                          className="resize-none border-gray-300 focus:border-blue-500 focus:ring-blue-500/20"
                          data-testid="textarea-corrective-action"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">
                          Ação Preventiva
                        </Label>
                        <Textarea
                          {...form.register("preventiveAction")}
                          placeholder="Ação para evitar recorrência do problema..."
                          rows={3}
                          className="resize-none border-gray-300 focus:border-blue-500 focus:ring-blue-500/20"
                          data-testid="textarea-preventive-action"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">
                          Verificação
                        </Label>
                        <Textarea
                          {...form.register("verification")}
                          placeholder="Como será verificada a eficácia das ações..."
                          rows={3}
                          className="resize-none border-gray-300 focus:border-blue-500 focus:ring-blue-500/20"
                          data-testid="textarea-verification"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Action Buttons */}
            <div className="bg-gray-50 px-6 lg:px-8 py-6 border-t border-gray-200 flex items-center justify-between gap-4">
              {currentStep > 1 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="flex items-center gap-2"
                  data-testid="button-previous"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Voltar
                </Button>
              ) : (
                <div />
              )}

              {currentStep < 2 ? (
                <Button
                  type="button"
                  onClick={() => setCurrentStep(currentStep + 1)}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  data-testid="button-next"
                >
                  Próximo
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                  data-testid="button-submit"
                >
                  {createMutation.isPending ? (
                    <>Salvando...</>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Criar RNC
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
