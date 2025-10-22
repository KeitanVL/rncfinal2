import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Header } from "@/components/layout/header";
import {
  Settings,
  Plus,
  Edit,
  Trash2,
  Building,
  AlertTriangle,
  Activity,
  X,
  Check,
  Save,
  Users,
  Mail,
  Send,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { usePermissions } from "@/hooks/use-permissions";
import { insertUserSchema } from "@shared/schema";

// Webhook Config Component
function WebhookConfigCard() {
  const [webhookUrl, setWebhookUrl] = useState("");
  const [testStatus, setTestStatus] = useState<"idle" | "success" | "error">("idle");
  const [testMessage, setTestMessage] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: webhookData } = useQuery({
    queryKey: ["/api/settings/webhook"],
  });

  // Update webhookUrl when data is loaded
  useEffect(() => {
    if (webhookData?.webhookUrl) {
      setWebhookUrl(webhookData.webhookUrl);
    }
  }, [webhookData]);

  const saveWebhookMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("/api/settings/webhook", {
        method: "POST",
        body: { webhookUrl }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings/webhook"] });
      toast({
        title: "Webhook Salvo",
        description: "URL do webhook configurada com sucesso!",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao salvar webhook",
        variant: "destructive"
      });
    }
  });

  const testWebhookMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("/api/settings/webhook/test", {
        method: "POST"
      });
      return response;
    },
    onSuccess: (data: any) => {
      setTestStatus("success");
      setTestMessage(data.message);
      toast({
        title: "Teste Enviado",
        description: data.message,
      });
    },
    onError: (error: any) => {
      setTestStatus("error");
      setTestMessage(error.message || "Falha ao enviar teste");
      toast({
        title: "Erro no Teste",
        description: error.message || "Falha ao enviar notificação de teste",
        variant: "destructive"
      });
    }
  });

  return (
    <Card className="border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-2xl">
      <div className="p-8 space-y-6">
        <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-4 rounded-r-lg">
          <p className="text-sm text-blue-800 dark:text-blue-300">
            <strong>Configure o webhook n8n</strong> para receber notificações automáticas por email quando RNCs forem atribuídas ou precisarem de avaliação.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <Label className="text-lg font-semibold mb-2 block">URL do Webhook n8n</Label>
            <div className="flex gap-3">
              <Input
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://seu-dominio.app.n8n.cloud/webhook/..."
                className="flex-1 rounded-xl"
              />
              <Button
                onClick={() => saveWebhookMutation.mutate()}
                disabled={!webhookUrl || saveWebhookMutation.isPending}
                className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl"
              >
                <Save className="h-4 w-4 mr-2" />
                {saveWebhookMutation.isPending ? "Salvando..." : "Salvar"}
              </Button>
            </div>
          </div>

          {webhookUrl && (
            <div>
              <Button
                onClick={() => testWebhookMutation.mutate()}
                disabled={testWebhookMutation.isPending}
                variant="outline"
                className="rounded-xl"
              >
                <Send className="h-4 w-4 mr-2" />
                {testWebhookMutation.isPending ? "Testando..." : "Enviar Teste"}
              </Button>
              
              {testStatus === "success" && (
                <div className="mt-3 bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 p-3 rounded-r-lg flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                  <p className="text-sm text-green-800 dark:text-green-300">{testMessage}</p>
                </div>
              )}

              {testStatus === "error" && (
                <div className="mt-3 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-3 rounded-r-lg flex items-start gap-2">
                  <XCircle className="h-5 w-5 text-red-600 mt-0.5" />
                  <p className="text-sm text-red-800 dark:text-red-300">{testMessage}</p>
                </div>
              )}
            </div>
          )}

          <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">Eventos de Notificação:</h4>
            <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
              <li>✉️ RNC aprovada e atribuída → Email para o responsável</li>
              <li>✉️ RNC respondida → Email para o solicitante avaliar</li>
            </ul>
          </div>

          <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 p-4 rounded-r-lg">
            <p className="text-sm text-amber-800 dark:text-amber-300">
              <strong>Campos do webhook:</strong> recipientEmail, recipientName, rncId, rncTitle, deadlineDate
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}

// SLA Config Component
function SLAConfigCard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: severities = [], isLoading } = useQuery({
    queryKey: ['/api/config/severities?includeInactive=true'],
    staleTime: 0,
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDays, setEditingDays] = useState<number>(7);

  const updateSLAMutation = useMutation({
    mutationFn: async ({ id, deadlineDays }: { id: string; deadlineDays: number }) => {
      const response = await apiRequest(`/api/config/severities/${id}`, {
        method: "PUT",
        body: { deadlineDays }
      });
      return response.json();
    },
    onSuccess: async (data, variables) => {
      setEditingId(null);
      
      // Atualizar cache imediatamente com os novos dados
      queryClient.setQueryData(['/api/config/severities?includeInactive=true'], (old: any) => {
        if (!old) return old;
        return old.map((sev: any) => 
          sev.id === variables.id ? { ...sev, deadlineDays: variables.deadlineDays } : sev
        );
      });
      
      // Forçar refetch para garantir sincronização
      await queryClient.invalidateQueries({ 
        queryKey: ['/api/config/severities?includeInactive=true'],
        refetchType: 'all'
      });
      await queryClient.invalidateQueries({ 
        queryKey: ['/api/config/severities?includeInactive=false'],
        refetchType: 'all'
      });
      
      toast({
        title: "SLA Atualizado",
        description: "Prazo de resposta atualizado com sucesso!",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao atualizar SLA",
        variant: "destructive"
      });
    }
  });

  const handleEdit = (severity: any) => {
    setEditingId(severity.id);
    setEditingDays(severity.deadlineDays || 7);
  };

  const handleSave = (id: string) => {
    updateSLAMutation.mutate({ id, deadlineDays: editingDays });
  };

  if (isLoading) {
    return (
      <div className="text-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 dark:border-slate-700 border-t-blue-600 mx-auto"></div>
        <p className="mt-4 text-slate-600 dark:text-slate-400">Carregando...</p>
      </div>
    );
  }

  return (
    <Card className="border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-2xl">
      <div className="p-8 space-y-6">
        <div className="bg-indigo-50 dark:bg-indigo-900/20 border-l-4 border-indigo-500 p-4 rounded-r-lg">
          <p className="text-sm text-indigo-800 dark:text-indigo-300">
            <strong>Configure os prazos de resposta</strong> em dias para cada gravidade. Quando uma RNC for aprovada, a data limite será calculada automaticamente somando esses dias à data atual.
          </p>
        </div>

        <div className="space-y-3">
          {severities.map((severity: any) => (
            <div
              key={severity.id}
              className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-700 dark:to-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-600"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center`} style={{ backgroundColor: severity.color + '20' }}>
                    <AlertTriangle className="w-6 h-6" style={{ color: severity.color }} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{severity.name}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{severity.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {editingId === severity.id ? (
                    <>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={editingDays}
                          onChange={(e) => setEditingDays(parseInt(e.target.value) || 0)}
                          className="w-24 text-center"
                          min="1"
                          max="365"
                        />
                        <span className="text-sm text-slate-600 dark:text-slate-400">dias</span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleSave(severity.id)}
                          disabled={updateSLAMutation.isPending}
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          onClick={() => setEditingId(null)}
                          variant="outline"
                          size="sm"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{severity.deadlineDays || 7}</div>
                        <div className="text-xs text-slate-500">dias de prazo</div>
                      </div>
                      <Button
                        onClick={() => handleEdit(severity)}
                        variant="outline"
                        size="sm"
                        className="ml-4"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Editar
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

type TabType = "departments" | "severities" | "statuses" | "reasons" | "users" | "sla" | "n8n";

// Schemas
const departmentSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().optional(),
  managerId: z.string().optional(),
  isActive: z.boolean().default(true),
});

const severitySchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().optional(),
  color: z.string().min(1, "Cor é obrigatória"),
  level: z.number().min(1).max(10),
  isActive: z.boolean().default(true),
});

const statusSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().optional(),
  color: z.string().min(1, "Cor é obrigatória"),
  isActive: z.boolean().default(true),
});

const reasonSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
});

const editUserSchema = insertUserSchema.extend({
  password: z.string().optional(),
}).omit({ password: true }).extend({
  newPassword: z.string().optional(),
});

export default function ConfiguracoesPage() {
  const [activeTab, setActiveTab] = useState<TabType>("departments");
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [webhookUrl, setWebhookUrl] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { canManageConfigs } = usePermissions();

  // Forms
  const departmentForm = useForm<z.infer<typeof departmentSchema>>({
    resolver: zodResolver(departmentSchema),
    defaultValues: { name: "", description: "", managerId: undefined, isActive: true },
  });

  const severityForm = useForm<z.infer<typeof severitySchema>>({
    resolver: zodResolver(severitySchema),
    defaultValues: { name: "", description: "", color: "#3b82f6", level: 1, isActive: true },
  });

  const statusForm = useForm<z.infer<typeof statusSchema>>({
    resolver: zodResolver(statusSchema),
    defaultValues: { name: "", description: "", color: "#3b82f6", isActive: true },
  });

  const reasonForm = useForm<z.infer<typeof reasonSchema>>({
    resolver: zodResolver(reasonSchema),
    defaultValues: { name: "", description: "", isActive: true },
  });

  const userForm = useForm<z.infer<typeof insertUserSchema>>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      name: "",
      email: "",
      username: "",
      password: "",
      department: "",
      role: "user",
      isActive: true,
    }
  });

  const editUserFormData = useForm<z.infer<typeof editUserSchema>>({
    resolver: zodResolver(editUserSchema),
    defaultValues: {
      name: "",
      email: "",
      username: "",
      department: "",
      role: "user",
      isActive: true,
      newPassword: "",
    }
  });

  // Queries
  const { data: departments = [], isLoading: departmentsLoading } = useQuery({
    queryKey: ['/api/config/departments?includeInactive=true'],
  });

  const { data: severities = [], isLoading: severitiesLoading } = useQuery({
    queryKey: ['/api/config/severities?includeInactive=true'],
  });

  const { data: statuses = [], isLoading: statusesLoading } = useQuery({
    queryKey: ['/api/config/statuses?includeInactive=true'],
  });

  const { data: reasons = [], isLoading: reasonsLoading } = useQuery({
    queryKey: ['/api/config/reasons?includeInactive=true'],
  });

  const { data: users = [], isLoading: usersLoading } = useQuery({
    queryKey: ['/api/users?includeInactive=true'],
  });

  const { data: allUsers = [] } = useQuery({
    queryKey: ['/api/users?includeInactive=true'],
  });

  // Mutations for configurations
  const createConfigMutation = useMutation({
    mutationFn: async ({ type, values }: { type: string; values: any }) => {
      const response = await apiRequest(`/api/config/${type}`, { method: "POST", body: values });
      return response.json();
    },
    onSuccess: (_, { type }) => {
      queryClient.invalidateQueries({ queryKey: [`/api/config/${type}?includeInactive=true`] });
      setShowForm(false);
      resetForms();
      toast({ title: "Sucesso!", description: "Item criado com sucesso!" });
    },
    onError: (error: any) => {
      toast({ title: "Erro ao criar", description: error.message, variant: "destructive" });
    }
  });

  const updateConfigMutation = useMutation({
    mutationFn: async ({ type, id, values }: { type: string; id: string; values: any }) => {
      const response = await apiRequest(`/api/config/${type}/${id}`, { method: "PUT", body: values });
      return response.json();
    },
    onSuccess: (_, { type }) => {
      queryClient.invalidateQueries({ queryKey: [`/api/config/${type}?includeInactive=true`] });
      setShowForm(false);
      resetForms();
      toast({ title: "Atualizado!", description: "Item atualizado com sucesso!" });
    },
    onError: (error: any) => {
      toast({ title: "Erro ao atualizar", description: error.message, variant: "destructive" });
    }
  });

  const deleteConfigMutation = useMutation({
    mutationFn: async ({ type, id }: { type: string; id: string }) => {
      const response = await apiRequest(`/api/config/${type}/${id}`, { method: "DELETE" });
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Item não encontrado. Pode ter sido deletado anteriormente.");
        }
        throw new Error("Falha ao deletar item");
      }
      return response.json();
    },
    onSuccess: (_, { type }) => {
      queryClient.invalidateQueries({ queryKey: [`/api/config/${type}?includeInactive=true`] });
      queryClient.invalidateQueries({ queryKey: [`/api/config/${type}?includeInactive=false`] });
      toast({ title: "Removido!", description: "Item removido com sucesso!" });
    },
    onError: (error: any) => {
      queryClient.invalidateQueries({ queryKey: [`/api/config/${activeTab}?includeInactive=true`] });
      queryClient.invalidateQueries({ queryKey: [`/api/config/${activeTab}?includeInactive=false`] });
      toast({ 
        title: "Erro ao remover", 
        description: error.message || "Este item não existe ou já foi removido", 
        variant: "destructive" 
      });
    }
  });

  const toggleActiveConfigMutation = useMutation({
    mutationFn: async ({ type, id, isActive }: { type: string; id: string; isActive: boolean }) => {
      const response = await apiRequest(`/api/config/${type}/${id}`, { method: "PUT", body: { isActive } });
      return response.json();
    },
    onSuccess: (_, { type }) => {
      queryClient.invalidateQueries({ queryKey: [`/api/config/${type}?includeInactive=true`] });
      queryClient.invalidateQueries({ queryKey: [`/api/config/${type}?includeInactive=false`] });
      toast({ title: "Status alterado", description: "Status alterado com sucesso!" });
    },
    onError: (error: any) => {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    }
  });

  // User mutations
  const createUserMutation = useMutation({
    mutationFn: async (values: any) => {
      const response = await fetch('/api/users', {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(values)
      });
      if (!response.ok) throw new Error('Failed to create user');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users?includeInactive=true"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users?includeInactive=false"] });
      setShowForm(false);
      userForm.reset();
      toast({ title: "Sucesso", description: "Usuário criado com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao criar usuário", variant: "destructive" });
    }
  });

  const updateUserMutation = useMutation({
    mutationFn: async (data: { id: string; values: any }) => {
      const response = await fetch(`/api/users/${data.id}`, {
        method: "PUT",
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(data.values)
      });
      if (!response.ok) throw new Error('Failed to update user');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users?includeInactive=true"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users?includeInactive=false"] });
      setShowForm(false);
      editUserFormData.reset();
      toast({ title: "Sucesso", description: "Usuário atualizado com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao atualizar usuário", variant: "destructive" });
    }
  });

  const toggleUserStatusMutation = useMutation({
    mutationFn: async (data: { id: string; isActive: boolean }) => {
      const response = await fetch(`/api/users/${data.id}`, {
        method: "PUT",
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ isActive: data.isActive })
      });
      if (!response.ok) throw new Error('Failed to toggle user status');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users?includeInactive=true"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users?includeInactive=false"] });
      toast({ title: "Sucesso", description: "Status do usuário alterado com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao alterar status", variant: "destructive" });
    }
  });

  const resetForms = () => {
    departmentForm.reset();
    severityForm.reset();
    statusForm.reset();
    reasonForm.reset();
    userForm.reset();
    editUserFormData.reset();
  };

  const handleCreate = () => {
    setEditingItem(null);
    setShowForm(true);
    resetForms();
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setShowForm(true);
    
    if (activeTab === "users") {
      editUserFormData.reset({
        name: item.name,
        email: item.email,
        username: item.username,
        department: item.department,
        role: item.role,
        isActive: item.isActive,
        newPassword: "",
      });
    } else {
      const formData = { ...item, managerId: item.managerId || undefined, isActive: Boolean(item.isActive) };
      if (activeTab === "departments") departmentForm.reset(formData);
      else if (activeTab === "severities") severityForm.reset(formData);
      else if (activeTab === "statuses") statusForm.reset(formData);
      else if (activeTab === "reasons") reasonForm.reset(formData);
    }
  };

  const handleToggleActive = (item: any) => {
    const newIsActive = !Boolean(item.isActive);
    if (activeTab === "users") {
      toggleUserStatusMutation.mutate({ id: item.id, isActive: newIsActive });
    } else {
      toggleActiveConfigMutation.mutate({ type: activeTab, id: item.id, isActive: newIsActive });
    }
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Tem certeza que deseja remover "${name}"?`)) {
      deleteConfigMutation.mutate({ type: activeTab, id });
    }
  };

  const onSubmit = (values: any) => {
    if (activeTab === "users") {
      if (editingItem) {
        const submitValues = { ...values };
        if (!values.newPassword) {
          delete submitValues.newPassword;
        } else {
          (submitValues as any).password = values.newPassword;
          delete submitValues.newPassword;
        }
        updateUserMutation.mutate({ id: editingItem.id, values: submitValues });
      } else {
        createUserMutation.mutate(values);
      }
    } else {
      if (editingItem) {
        updateConfigMutation.mutate({ type: activeTab, id: editingItem.id, values });
      } else {
        createConfigMutation.mutate({ type: activeTab, values });
      }
    }
  };

  const getCurrentData = (): any[] => {
    if (activeTab === "departments") return departments;
    if (activeTab === "severities") return severities;
    if (activeTab === "statuses") return statuses;
    if (activeTab === "reasons") return reasons;
    if (activeTab === "users") return users;
    if (activeTab === "sla") return [];
    if (activeTab === "n8n") return [];
    return [];
  };

  const getTabConfig = () => {
    if (activeTab === "departments") {
      return {
        title: "Departamentos",
        icon: Building,
        description: "Gerencie os departamentos da organização",
        addLabel: "Novo Departamento",
        gradient: "from-blue-500 to-indigo-500",
        form: departmentForm
      };
    }
    if (activeTab === "severities") {
      return {
        title: "Gravidades",
        icon: AlertTriangle,
        description: "Configure os níveis de gravidade das RNCs",
        addLabel: "Nova Gravidade",
        gradient: "from-amber-500 to-orange-500",
        form: severityForm
      };
    }
    if (activeTab === "statuses") {
      return {
        title: "Status",
        icon: Activity,
        description: "Defina os status possíveis para as RNCs",
        addLabel: "Novo Status",
        gradient: "from-green-500 to-emerald-500",
        form: statusForm
      };
    }
    if (activeTab === "reasons") {
      return {
        title: "Motivos",
        icon: AlertTriangle,
        description: "Configure os motivos de não conformidade",
        addLabel: "Novo Motivo",
        gradient: "from-red-500 to-rose-500",
        form: reasonForm
      };
    }
    if (activeTab === "sla") {
      return {
        title: "SLA - Prazos por Gravidade",
        icon: Activity,
        description: "Defina os prazos de resposta (em dias) para cada gravidade",
        addLabel: "",
        gradient: "from-indigo-500 to-purple-500",
        form: null
      };
    }
    if (activeTab === "n8n") {
      return {
        title: "Notificações por Email",
        icon: Mail,
        description: "Configure o webhook n8n para envio de notificações automáticas",
        addLabel: "",
        gradient: "from-cyan-500 to-blue-500",
        form: null
      };
    }
    return {
      title: "Usuários",
      icon: Users,
      description: "Gerencie usuários e permissões do sistema",
      addLabel: "Novo Usuário",
      gradient: "from-purple-500 to-violet-500",
      form: editingItem ? editUserFormData : userForm
    };
  };

  const isLoading = departmentsLoading || severitiesLoading || statusesLoading || reasonsLoading || usersLoading;
  const config = getTabConfig();
  const Icon = config.icon;
  const currentData = getCurrentData();

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  // Verificar permissões de admin
  if (!canManageConfigs()) {
    return (
      <div>
        <Header title="Configurações" />
        <main className="space-y-8">
          <Card className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                <X className="h-10 w-10 text-red-600 dark:text-red-400" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Acesso Negado</h2>
              <p className="text-slate-600 dark:text-slate-400">
                Você não tem permissão para acessar as configurações do sistema.
                <br />
                Apenas administradores podem gerenciar configurações.
              </p>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div>
      <Header title="Configurações" />

      <main className="space-y-8">
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
          <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as TabType)} className="p-8">
            <TabsList className="grid w-full grid-cols-7 h-14 bg-slate-100 dark:bg-slate-700/50 p-1.5 rounded-2xl gap-2">
              <TabsTrigger 
                value="departments" 
                className="flex items-center gap-2 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md rounded-xl transition-all"
                data-testid="tab-departments"
              >
                <Building className="h-4 w-4" />
                <span className="hidden sm:inline">Departamentos</span>
              </TabsTrigger>
              <TabsTrigger 
                value="severities" 
                className="flex items-center gap-2 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md rounded-xl transition-all"
                data-testid="tab-severities"
              >
                <AlertTriangle className="h-4 w-4" />
                <span className="hidden sm:inline">Gravidades</span>
              </TabsTrigger>
              <TabsTrigger 
                value="statuses" 
                className="flex items-center gap-2 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md rounded-xl transition-all"
                data-testid="tab-statuses"
              >
                <Activity className="h-4 w-4" />
                <span className="hidden sm:inline">Status</span>
              </TabsTrigger>
              <TabsTrigger 
                value="reasons" 
                className="flex items-center gap-2 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md rounded-xl transition-all"
                data-testid="tab-reasons"
              >
                <AlertTriangle className="h-4 w-4" />
                <span className="hidden sm:inline">Motivos</span>
              </TabsTrigger>
              <TabsTrigger 
                value="users" 
                className="flex items-center gap-2 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md rounded-xl transition-all"
                data-testid="tab-users"
              >
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">Usuários</span>
              </TabsTrigger>
              <TabsTrigger 
                value="sla" 
                className="flex items-center gap-2 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md rounded-xl transition-all"
                data-testid="tab-sla"
              >
                <Activity className="h-4 w-4" />
                <span className="hidden sm:inline">SLA</span>
              </TabsTrigger>
              <TabsTrigger 
                value="n8n" 
                className="flex items-center gap-2 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-md rounded-xl transition-all"
                data-testid="tab-n8n"
              >
                <Mail className="h-4 w-4" />
                <span className="hidden sm:inline">Notificações</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="mt-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 bg-gradient-to-br ${config.gradient} rounded-2xl flex items-center justify-center shadow-lg`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{config.title}</h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{config.description}</p>
                  </div>
                </div>
                {canManageConfigs() && activeTab !== "sla" && activeTab !== "n8n" && (
                  <Button 
                    onClick={handleCreate} 
                    className={`bg-gradient-to-r ${config.gradient} hover:opacity-90 shadow-lg rounded-xl px-6`}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    {config.addLabel}
                  </Button>
                )}
              </div>

              {activeTab === "sla" ? (
                <SLAConfigCard />
              ) : activeTab === "n8n" ? (
                <WebhookConfigCard />
              ) : isLoading ? (
                <div className="text-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 dark:border-slate-700 border-t-blue-600 mx-auto"></div>
                  <p className="mt-4 text-slate-600 dark:text-slate-400">Carregando...</p>
                </div>
              ) : currentData.length === 0 ? (
                <Card className="border-2 border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 rounded-2xl">
                  <div className="py-20 text-center">
                    <div className={`w-20 h-20 bg-gradient-to-br ${config.gradient} rounded-2xl flex items-center justify-center mx-auto mb-4 opacity-20`}>
                      <Icon className="h-10 w-10 text-white" />
                    </div>
                    <p className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Nenhum item cadastrado</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Clique em "{config.addLabel}" para criar o primeiro</p>
                  </div>
                </Card>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {currentData.map((item: any, index: number) => (
                    <Card 
                      key={`${item.id}-${item.isActive}`} 
                      className="group hover:shadow-2xl transition-smooth border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden"
                    >
                      <div className="p-6 space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              {activeTab === "users" ? (
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                                  ['bg-blue-100 text-blue-600', 'bg-purple-100 text-purple-600', 'bg-green-100 text-green-600'][index % 3]
                                }`}>
                                  {getInitials(item.name)}
                                </div>
                              ) : (activeTab === "severities" || activeTab === "statuses") && (
                                <div 
                                  className="w-5 h-5 rounded-full shadow-sm" 
                                  style={{ backgroundColor: item.color }}
                                />
                              )}
                              <h3 className="font-bold text-lg text-slate-900 dark:text-white">{item.name}</h3>
                            </div>
                            {item.description && (
                              <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{item.description}</p>
                            )}
                            {item.email && activeTab === "users" && (
                              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mt-2">
                                <Mail className="w-4 h-4" />
                                {item.email}
                              </div>
                            )}
                            {activeTab === "severities" && (
                              <Badge variant="outline" className="mt-2">Nível {item.level}</Badge>
                            )}
                          </div>
                          <button
                            onClick={() => handleToggleActive(item)}
                            className={`
                              relative inline-flex items-center h-8 rounded-full w-16 transition-all duration-300 ease-in-out
                              ${item.isActive 
                                ? 'bg-gradient-to-r from-green-500 to-green-600 shadow-lg shadow-green-500/50' 
                                : 'bg-gray-300 dark:bg-gray-600'
                              }
                              hover:scale-105 active:scale-95
                            `}
                          >
                            <span className={`
                              inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-all duration-300 ease-in-out
                              ${item.isActive ? 'translate-x-9' : 'translate-x-1'}
                            `}>
                              {item.isActive ? (
                                <Check className="h-4 w-4 m-1 text-green-600" />
                              ) : (
                                <X className="h-4 w-4 m-1 text-gray-400" />
                              )}
                            </span>
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700">
                          <Badge variant={item.isActive ? "default" : "secondary"}>
                            {item.isActive ? "Ativo" : "Inativo"}
                          </Badge>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleEdit(item)}
                              variant="outline"
                              size="sm"
                              className="h-8 px-3 rounded-xl"
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              Editar
                            </Button>
                            {activeTab !== "users" && (
                              <Button
                                onClick={() => handleDelete(item.id, item.name)}
                                variant="outline"
                                size="sm"
                                className="h-8 px-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 border-red-200 dark:border-red-800 rounded-xl"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Form Dialog - COMPLETE */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl bg-white dark:bg-slate-800 border-0 shadow-2xl p-0 rounded-3xl max-h-[90vh] overflow-hidden">
          <DialogHeader className={`bg-gradient-to-r ${config.gradient} p-6 text-white rounded-t-3xl`}>
            <DialogTitle className="text-2xl font-bold flex items-center gap-3">
              <Icon className="h-7 w-7" />
              {editingItem ? `Editar ${activeTab === "users" ? "Usuário" : config.title.slice(0, -1)}` : config.addLabel}
            </DialogTitle>
            <DialogDescription className="text-white/90 text-base mt-2">
              {editingItem ? `Modificar informações do item` : `Preencha os dados abaixo para criar`}
            </DialogDescription>
          </DialogHeader>

          <div className="overflow-y-auto max-h-[calc(90vh-180px)]">
            {config.form ? (
              <Form {...config.form}>
                <form onSubmit={config.form.handleSubmit(onSubmit)} className="p-6 space-y-5">
                {activeTab === "users" ? (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={config.form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nome Completo *</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Digite o nome completo" className="rounded-xl" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={config.form.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nome de Usuário *</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="usuario.nome" className="rounded-xl" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={config.form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email *</FormLabel>
                          <FormControl>
                            <Input {...field} type="email" placeholder="usuario@empresa.com" className="rounded-xl" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={config.form.control}
                        name="department"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Departamento *</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="rounded-xl">
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="rounded-xl">
                                {departments?.filter((d: any) => d.isActive).map((dept: any) => (
                                  <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={config.form.control}
                        name="role"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Função *</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="rounded-xl">
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="rounded-xl">
                                <SelectItem value="user">Usuário</SelectItem>
                                <SelectItem value="admin">Administrador</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={config.form.control}
                      name={editingItem ? "newPassword" : "password"}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{editingItem ? "Nova Senha (opcional)" : "Senha *"}</FormLabel>
                          <FormControl>
                            <Input {...field} type="password" placeholder={editingItem ? "Deixe em branco para manter" : "Senha segura"} className="rounded-xl" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={config.form.control}
                      name="isActive"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-xl border p-4">
                          <div>
                            <FormLabel>Usuário Ativo</FormLabel>
                            <p className="text-sm text-slate-600 dark:text-slate-400">Permitir acesso ao sistema</p>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </>
                ) : (
                  <>
                    <FormField
                      control={config.form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nome *</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Digite o nome" className="rounded-xl h-12" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={config.form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Descrição</FormLabel>
                          <FormControl>
                            <Textarea {...field} placeholder="Descrição opcional" rows={3} className="rounded-xl" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {activeTab === "departments" && (
                      <FormField
                        control={departmentForm.control}
                        name="managerId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Gestor Responsável</FormLabel>
                            <Select onValueChange={(value) => field.onChange(value === "none" ? "" : value)} value={field.value || "none"}>
                              <FormControl>
                                <SelectTrigger className="rounded-xl h-12">
                                  <SelectValue placeholder="Selecione um gestor" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="rounded-xl">
                                <SelectItem value="none">Nenhum gestor</SelectItem>
                                {allUsers.map((user: any) => (
                                  <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                    {(activeTab === "severities" || activeTab === "statuses") && (
                      <div className="space-y-3">
                        <label className="text-sm font-semibold">Cor *</label>
                        <div className="flex items-center gap-3">
                          <input 
                            type="color"
                            value={config.form.watch("color") as string}
                            onChange={(e) => config.form.setValue("color", e.target.value)}
                            className="w-20 h-12 p-1 border-2 border-slate-300 dark:border-slate-600 rounded-xl cursor-pointer" 
                          />
                          <Input 
                            value={config.form.watch("color") as string}
                            onChange={(e) => config.form.setValue("color", e.target.value)}
                            placeholder="#3b82f6" 
                            className="flex-1 h-12 rounded-xl" 
                          />
                        </div>
                      </div>
                    )}
                    {activeTab === "severities" && (
                      <FormField
                        control={severityForm.control}
                        name="level"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nível (1-10) *</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                type="number" 
                                min={1} 
                                max={10}
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                                className="rounded-xl h-12"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                    <FormField
                      control={config.form.control}
                      name="isActive"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-xl border p-4">
                          <div>
                            <FormLabel>Status Ativo</FormLabel>
                            <p className="text-sm text-slate-600 dark:text-slate-400">Item disponível para uso</p>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="rounded-xl">
                    <X className="h-4 w-4 mr-2" />
                    Cancelar
                  </Button>
                  <Button type="submit" className={`bg-gradient-to-r ${config.gradient} rounded-xl`}>
                    <Save className="h-4 w-4 mr-2" />
                    {editingItem ? "Atualizar" : "Criar"}
                  </Button>
                </div>
              </form>
            </Form>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
