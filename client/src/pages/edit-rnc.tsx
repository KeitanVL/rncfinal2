import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Rnc } from "@shared/schema";
import { ArrowLeft, Save } from "lucide-react";

const editRncSchema = z.object({
  title: z.string().min(1, "Título é obrigatório"),
  description: z.string().min(1, "Descrição é obrigatória"),
  department: z.string().min(1, "Departamento é obrigatório"),
  severity: z.string().min(1, "Severidade é obrigatória"),
  status: z.string().min(1, "Status é obrigatório"),
  detectionDate: z.string().min(1, "Data de detecção é obrigatória"),
  assignedTo: z.string().optional(),
  responsibleUser: z.string().optional(),
  correctiveAction: z.string().optional(),
  preventiveAction: z.string().optional(),
  verification: z.string().optional(),
});

type EditRncForm = z.infer<typeof editRncSchema>;

export default function EditRnc() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  // Extract id from current location
  const location = window.location.pathname;
  const rncId = location.split('/')[2]; // /rncs/[id]/edit

  const { data: rnc, isLoading } = useQuery<Rnc>({
    queryKey: ["/api/rncs", rncId],
  });

  const { data: users } = useQuery<any[]>({
    queryKey: ["/api/users"],
  });

  const form = useForm<EditRncForm>({
    resolver: zodResolver(editRncSchema),
    defaultValues: {
      title: "",
      description: "",
      department: "",
      severity: "",
      status: "",
      detectionDate: "",
      assignedTo: "",
      responsibleUser: "",
      correctiveAction: "",
      preventiveAction: "",
      verification: "",
    },
  });

  useEffect(() => {
    if (rnc) {
      form.reset({
        title: rnc.title,
        description: rnc.description,
        department: rnc.department,
        severity: rnc.severity,
        status: rnc.status,
        detectionDate: rnc.detectionDate ? new Date(rnc.detectionDate).toISOString().split('T')[0] : "",
        assignedTo: rnc.assignedTo || "",
        responsibleUser: rnc.responsibleUser || "",
        correctiveAction: rnc.correctiveAction || "",
        preventiveAction: rnc.preventiveAction || "",
        verification: rnc.verification || "",
      });
    }
  }, [rnc, form]);

  const updateMutation = useMutation({
    mutationFn: async (data: EditRncForm) => {
      const response = await apiRequest("PUT", `/api/rncs/${rncId}`, {
        ...data,
        detectionDate: new Date(data.detectionDate),
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "RNC atualizada com sucesso!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/rncs"] });
      navigate("/rncs");
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao atualizar RNC",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EditRncForm) => {
    updateMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div>
        <Header title="Carregando..." />
        <main className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-gray-500">Carregando dados da RNC...</div>
          </div>
        </main>
      </div>
    );
  }

  if (!rnc) {
    return (
      <div>
        <Header title="RNC não encontrada" />
        <main className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-gray-500">RNC não encontrada</div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div>
      <Header title={`Editar RNC - ${rnc.title}`} />
      
      <main className="p-6">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/rncs")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar para Lista
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Editar RNC - RNC-{rnc.id?.slice(-4)}</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Título *</FormLabel>
                        <FormControl>
                          <Input placeholder="Título da não conformidade" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="detectionDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data de Detecção *</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="department"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Departamento *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o departamento" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="producao">Produção</SelectItem>
                            <SelectItem value="qualidade">Qualidade</SelectItem>
                            <SelectItem value="manutencao">Manutenção</SelectItem>
                            <SelectItem value="logistica">Logística</SelectItem>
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
                        <FormLabel>Severidade *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione a severidade" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="baixa">Baixa</SelectItem>
                            <SelectItem value="media">Média</SelectItem>
                            <SelectItem value="alta">Alta</SelectItem>
                            <SelectItem value="critica">Crítica</SelectItem>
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
                        <FormLabel>Status *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="aberta">Aberta</SelectItem>
                            <SelectItem value="em_analise">Em Análise</SelectItem>
                            <SelectItem value="fechada">Fechada</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="assignedTo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Responsável pela Análise</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o responsável" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="none">Nenhum</SelectItem>
                            {users?.map((user) => (
                              <SelectItem key={user.id} value={user.id}>
                                {user.name}
                              </SelectItem>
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
                        <FormLabel>Responsável pela Ação</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o responsável" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="none">Nenhum</SelectItem>
                            {users?.map((user) => (
                              <SelectItem key={user.id} value={user.id}>
                                {user.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrição *</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Descreva detalhadamente a não conformidade"
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="correctiveAction"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ação Corretiva</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Descreva a ação corretiva"
                            className="min-h-[80px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="preventiveAction"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ação Preventiva</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Descreva a ação preventiva"
                            className="min-h-[80px]"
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
                  name="verification"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Verificação de Eficácia</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Descreva como foi verificada a eficácia das ações"
                          className="min-h-[80px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-4 pt-6">
                  <Button
                    type="submit"
                    disabled={updateMutation.isPending}
                    className="flex-1"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {updateMutation.isPending ? "Salvando..." : "Salvar Alterações"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/rncs")}
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}