import { useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { FileText, Save, X, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import type { Rnc, User } from "@shared/schema";
import { insertRncSchema } from "@shared/schema";

const editRncSchema = insertRncSchema.extend({
  detectionDate: z.string().optional(),
  correctiveAction: z.string().optional(),
  preventiveAction: z.string().optional(),
  effectivenessVerification: z.string().optional(),
}).partial().extend({
  title: z.string().min(1, "Título é obrigatório"),
  description: z.string().min(1, "Descrição é obrigatória"),
  destinationDepartment: z.string().min(1, "Departamento é obrigatório"),
  severity: z.string().min(1, "Severidade é obrigatória"),
  status: z.string().min(1, "Status é obrigatório"),
});

type EditRncForm = z.infer<typeof editRncSchema>;

interface EditRncModalProps {
  isOpen: boolean;
  onClose: () => void;
  rncId: string;
}

export function EditRncModal({ isOpen, onClose, rncId }: EditRncModalProps) {
  const { toast } = useToast();

  const { data: rnc, isLoading } = useQuery<Rnc>({
    queryKey: ['/api/rncs', rncId],
    enabled: isOpen && !!rncId,
  });

  const { data: users } = useQuery<User[]>({
    queryKey: ['/api/users'],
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

  const { data: statuses } = useQuery({
    queryKey: ['/api/config/statuses?includeInactive=true'],
    enabled: isOpen,
  });

  const form = useForm<EditRncForm>({
    resolver: zodResolver(editRncSchema),
    defaultValues: {
      title: "",
      description: "",
      destinationDepartment: "",
      severity: "",
      status: "",
      assignedTo: "none",
      responsibleUser: "none",
      detectionDate: "",
      correctiveAction: "",
      preventiveAction: "",
      effectivenessVerification: "",
    },
  });

  useEffect(() => {
    if (rnc) {
      form.reset({
        title: rnc.title || "",
        description: rnc.description || "",
        destinationDepartment: rnc.destinationDepartment || "",
        severity: rnc.severity || "",
        status: rnc.status || "",
        assignedTo: rnc.assignedTo || "none",
        responsibleUser: rnc.responsibleUser || "none",
        detectionDate: rnc.detectionDate ? new Date(rnc.detectionDate).toISOString().split('T')[0] : "",
        correctiveAction: rnc.correctiveAction || "",
        preventiveAction: rnc.preventiveAction || "",
        effectivenessVerification: rnc.efficacyResult || "",
      });
    }
  }, [rnc, form]);

  const updateMutation = useMutation({
    mutationFn: async (data: EditRncForm) => {
      const updateData = {
        ...data,
        assignedTo: data.assignedTo === "none" ? null : data.assignedTo,
        responsibleUser: data.responsibleUser === "none" ? null : data.responsibleUser,
        detectionDate: data.detectionDate ? new Date(data.detectionDate).toISOString() : null,
      };
      return await fetch(`/api/rncs/${rncId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(updateData),
      }).then(res => {
        if (!res.ok) throw new Error('Failed to update RNC');
        return res.json();
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rncs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/rncs', rncId] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "Sucesso",
        description: "RNC atualizada com sucesso!",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao atualizar RNC. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EditRncForm) => {
    updateMutation.mutate(data);
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  if (isLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="max-w-6xl max-h-[95vh] p-0 bg-gradient-to-br from-slate-50 to-blue-50/30">
          <div className="flex flex-col items-center justify-center p-20">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
              <Sparkles className="w-6 h-6 text-blue-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <p className="text-slate-600 mt-6 font-medium">Carregando dados...</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-6xl max-h-[95vh] overflow-hidden p-0 bg-gradient-to-br from-slate-50 to-slate-100/30">
        {/* Modern Header */}
        <div className="bg-gradient-to-r from-[#3d5a80] to-[#2c4460] px-8 py-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
              <FileText className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Editar RNC</h2>
              <p className="text-blue-100 mt-1">#{rnc?.id.slice(-8).toUpperCase()} - {rnc?.title}</p>
            </div>
          </div>
        </div>

        {/* Form Content */}
        <div className="overflow-y-auto max-h-[calc(95vh-180px)] p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Basic Info Card */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/60">
                <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-4 h-4 text-blue-600" />
                  </div>
                  Informações Básicas
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-semibold text-slate-700">Título *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Título da não conformidade" 
                              className="rounded-xl border-slate-300 focus:border-[#3d5a80] focus:ring-[#3d5a80]" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="destinationDepartment"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-slate-700">Departamento *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="rounded-xl border-slate-300">
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            {departments && (departments as any[]).filter((dept: any) => dept.isActive).map((dept: any) => (
                              <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="severity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-slate-700">Severidade *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="rounded-xl border-slate-300">
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            {severities && (severities as any[]).filter((sev: any) => sev.isActive).map((severity: any) => (
                              <SelectItem key={severity.id} value={severity.id}>{severity.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-slate-700">Status *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="rounded-xl border-slate-300">
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            {statuses && (statuses as any[]).filter((stat: any) => stat.isActive).map((status: any) => (
                              <SelectItem key={status.id} value={status.id}>{status.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="detectionDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-slate-700">Data de Detecção</FormLabel>
                        <FormControl>
                          <Input 
                            type="date" 
                            className="rounded-xl border-slate-300" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="mt-6">
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-slate-700">Descrição *</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Descreva detalhadamente a não conformidade"
                            className="min-h-[100px] rounded-xl border-slate-300 bg-white"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Assignment Card */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/60">
                <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-[#3d5a80]" />
                  </div>
                  Atribuições
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="assignedTo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-slate-700">Responsável pela Análise</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || undefined}>
                          <FormControl>
                            <SelectTrigger className="rounded-xl border-slate-300">
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            <SelectItem value="none">Nenhum</SelectItem>
                            {users && users.map((user) => (
                              <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="responsibleUser"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-slate-700">Responsável pela Ação</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || undefined}>
                          <FormControl>
                            <SelectTrigger className="rounded-xl border-slate-300">
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            <SelectItem value="none">Nenhum</SelectItem>
                            {users && users.map((user) => (
                              <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </form>
          </Form>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 px-8 py-5 bg-white/80 backdrop-blur-sm flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="rounded-xl border-slate-300 hover:bg-slate-50"
          >
            <X className="w-4 h-4 mr-2" />
            Cancelar
          </Button>
          <Button
            type="submit"
            onClick={form.handleSubmit(onSubmit)}
            disabled={updateMutation.isPending}
            className="bg-gradient-to-r from-[#3d5a80] to-[#2c4460] hover:from-[#2c4460] hover:to-[#1e2f45] text-white rounded-xl px-6 shadow-lg"
          >
            {updateMutation.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Salvar Alterações
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
