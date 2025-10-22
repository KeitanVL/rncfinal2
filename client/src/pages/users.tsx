import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus, Pencil, UserCheck, UserX, Save, X, User as UserIcon } from "lucide-react";
import { insertUserSchema, type User } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const editUserSchema = insertUserSchema.extend({
  password: z.string().optional(),
}).omit({ password: true }).extend({
  newPassword: z.string().optional(),
});

export default function Users() {
  const [editingUser, setEditingUser] = useState<Omit<User, 'password'> | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: users, isLoading } = useQuery<Omit<User, 'password'>[]>({
    queryKey: ["/api/users?includeInactive=true"],
  });

  // Fetch departments for dropdowns
  const { data: departments } = useQuery({
    queryKey: ['/api/config/departments?includeInactive=true'],
  });

  // Forms
  const editForm = useForm<z.infer<typeof editUserSchema>>({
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

  const createForm = useForm<z.infer<typeof insertUserSchema>>({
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

  // Mutations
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
      setShowEditDialog(false);
      setEditingUser(null);
      editForm.reset();
      toast({ title: "Sucesso", description: "Usuário atualizado com sucesso!" });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao atualizar usuário",
        variant: "destructive"
      });
    }
  });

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
      setShowCreateDialog(false);
      createForm.reset();
      toast({ title: "Sucesso", description: "Usuário criado com sucesso!" });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao criar usuário",
        variant: "destructive"
      });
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
      toast({ 
        title: "Sucesso", 
        description: "Status do usuário alterado com sucesso!" 
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao alterar status do usuário",
        variant: "destructive"
      });
    }
  });

  const getStatusBadge = (isActive: boolean) => {
    return isActive
      ? "inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800"
      : "inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800";
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getDepartmentText = (department: string) => {
    switch (department) {
      case "producao":
        return "Produção";
      case "qualidade":
        return "Qualidade";
      case "manutencao":
        return "Manutenção";
      case "logistica":
        return "Logística";
      default:
        return department;
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Nunca";
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  const getInitialsColor = (index: number) => {
    const colors = [
      "bg-blue-100 text-blue-600",
      "bg-purple-100 text-purple-600",
      "bg-green-100 text-green-600",
      "bg-yellow-100 text-yellow-600",
      "bg-red-100 text-red-600",
      "bg-indigo-100 text-indigo-600",
    ];
    return colors[index % colors.length];
  };

  const handleEditUser = (user: Omit<User, 'password'>) => {
    setEditingUser(user);
    editForm.reset({
      name: user.name,
      email: user.email,
      username: user.username,
      department: user.department,
      role: user.role,
      isActive: user.isActive,
      newPassword: "",
    });
    setShowEditDialog(true);
  };

  const handleToggleUserStatus = (userId: string, currentStatus: boolean) => {
    toggleUserStatusMutation.mutate({
      id: userId,
      isActive: !currentStatus
    });
  };

  const onEditSubmit = (values: z.infer<typeof editUserSchema>) => {
    if (!editingUser) return;
    
    // Remove newPassword if it's empty
    const submitValues = { ...values };
    if (!values.newPassword) {
      delete submitValues.newPassword;
    } else {
      // Map newPassword to password for the API
      (submitValues as any).password = values.newPassword;
      delete submitValues.newPassword;
    }
    
    updateUserMutation.mutate({
      id: editingUser.id,
      values: submitValues
    });
  };

  const onCreateSubmit = (values: z.infer<typeof insertUserSchema>) => {
    createUserMutation.mutate(values);
  };

  return (
    <div>
      <Header title="Gestão de Usuários" />
      
      <main className="p-6">
        <div className="space-y-6">
          {/* Users Header */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Gestão de Usuários</h3>
              <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90 flex items-center space-x-2">
                    <UserPlus className="w-4 h-4" />
                    <span>Novo Usuário</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto bg-white shadow-2xl border-0 rounded-xl">
                  <DialogHeader className="bg-gradient-to-r from-primary to-primary/80 -m-6 mb-4 p-4 text-white">
                    <DialogTitle className="text-lg font-bold flex items-center gap-2">
                      <UserPlus className="h-5 w-5" />
                      Criar Usuário
                    </DialogTitle>
                    <DialogDescription className="text-white/80 text-sm">
                      Preencha os dados do novo usuário
                    </DialogDescription>
                  </DialogHeader>
                  
                  <Form {...createForm}>
                    <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="space-y-4 p-1">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <FormField
                          control={createForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-medium text-gray-700">Nome Completo</FormLabel>
                              <FormControl>
                                <Input 
                                  {...field} 
                                  className="h-9 text-sm border-gray-300 focus:border-primary focus:ring-1 focus:ring-primary/20"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={createForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-medium text-gray-700">Email</FormLabel>
                              <FormControl>
                                <Input 
                                  {...field} 
                                  type="email" 
                                  className="h-9 text-sm border-gray-300 focus:border-primary focus:ring-1 focus:ring-primary/20"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <FormField
                          control={createForm.control}
                          name="username"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-medium text-gray-700">Usuário</FormLabel>
                              <FormControl>
                                <Input 
                                  {...field} 
                                  className="h-9 text-sm border-gray-300 focus:border-primary focus:ring-1 focus:ring-primary/20"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={createForm.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-medium text-gray-700">Senha</FormLabel>
                              <FormControl>
                                <Input 
                                  {...field} 
                                  type="password" 
                                  className="h-9 text-sm border-gray-300 focus:border-primary focus:ring-1 focus:ring-primary/20"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <FormField
                          control={createForm.control}
                          name="department"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-medium text-gray-700">Departamento</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-9 text-sm border-gray-300 focus:border-primary focus:ring-1 focus:ring-primary/20">
                                    <SelectValue placeholder="Selecione" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {departments?.filter(dept => dept.isActive).map((dept) => (
                                    <SelectItem key={dept.id} value={dept.id}>
                                      {dept.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={createForm.control}
                          name="role"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-medium text-gray-700">Função</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-9 text-sm border-gray-300 focus:border-primary focus:ring-1 focus:ring-primary/20">
                                    <SelectValue placeholder="Selecione" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="user">Usuário</SelectItem>
                                  <SelectItem value="supervisor">Supervisor</SelectItem>
                                  <SelectItem value="admin">Administrador</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={createForm.control}
                        name="isActive"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border border-gray-300 bg-gray-50 p-3">
                            <div className="space-y-0">
                              <FormLabel className="text-sm font-medium text-gray-700">Usuário Ativo</FormLabel>
                              <div className="text-xs text-gray-600">
                                Usuário pode acessar o sistema
                              </div>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                className="data-[state=checked]:bg-primary"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <div className="flex justify-end gap-2 pt-4 border-t border-gray-200">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setShowCreateDialog(false)}
                          className="h-9 px-4 text-sm border-gray-300"
                        >
                          <X className="h-3 w-3 mr-1" />
                          Cancelar
                        </Button>
                        <Button 
                          type="submit" 
                          disabled={createUserMutation.isPending}
                          className="h-9 px-4 text-sm bg-primary hover:bg-primary/90"
                        >
                          <Save className="h-3 w-3 mr-1" />
                          {createUserMutation.isPending ? "Criando..." : "Criar Usuário"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nome
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Departamento
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Função
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Último Acesso
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {isLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <tr key={i}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
                            <div className="ml-3">
                              <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="h-4 bg-gray-200 rounded w-48 animate-pulse"></div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="h-6 bg-gray-200 rounded-full w-16 animate-pulse"></div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
                        </td>
                      </tr>
                    ))
                  ) : users && users.length > 0 ? (
                    users.map((user, index) => (
                      <tr key={`${user.id}-${user.isActive}`}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getInitialsColor(index)}`}>
                                <span className="text-sm font-medium">
                                  {getInitials(user.name)}
                                </span>
                              </div>
                              <div className="ml-3">
                                <div className="text-sm font-medium text-gray-900">{user.name}</div>
                              </div>
                            </div>
                            <Switch
                              checked={user.isActive}
                              onCheckedChange={() => handleToggleUserStatus(user.id, user.isActive)}
                              disabled={toggleUserStatusMutation.isPending}
                              className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-green-500 data-[state=checked]:to-green-600 ml-4"
                              data-testid={`toggle-user-${user.id}`}
                            />
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {user.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {getDepartmentText(user.department)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                          {user.role}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={getStatusBadge(user.isActive)}>
                            {user.isActive ? "Ativo" : "Inativo"}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(user.lastAccess ? user.lastAccess.toString() : null)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditUser(user)}
                            className="text-primary hover:text-primary/80 h-8 px-2"
                          >
                            <Pencil className="h-3 w-3 mr-1" />
                            Editar
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggleUserStatus(user.id, user.isActive)}
                            className={`h-8 px-2 ${
                              user.isActive 
                                ? "text-red-600 hover:text-red-900 hover:bg-red-50" 
                                : "text-green-600 hover:text-green-900 hover:bg-green-50"
                            }`}
                            disabled={toggleUserStatusMutation.isPending}
                          >
                            {user.isActive ? (
                              <>
                                <UserX className="h-3 w-3 mr-1" />
                                Desativar
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3 w-3 mr-1" />
                                Ativar
                              </>
                            )}
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                        Nenhum usuário encontrado
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Edit User Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-sm bg-white shadow-2xl border-0">
          <DialogHeader className="bg-gradient-to-r from-primary to-primary/80 -m-6 mb-4 p-4 text-white rounded-t-lg">
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <UserIcon className="h-5 w-5" />
              Editar Usuário
            </DialogTitle>
            <DialogDescription className="text-white/80 text-sm">
              {editingUser?.name}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-3">
              <FormField
                control={editForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Completo</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input {...field} type="email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Usuário</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nova Senha (opcional)</FormLabel>
                    <FormControl>
                      <Input {...field} type="password" placeholder="Deixe em branco para manter a senha atual" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="department"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Departamento</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o departamento" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {departments?.filter(dept => dept.isActive).map((dept) => (
                          <SelectItem key={dept.id} value={dept.id}>
                            {dept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Função</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a função" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="user">Usuário</SelectItem>
                        <SelectItem value="supervisor">Supervisor</SelectItem>
                        <SelectItem value="admin">Administrador</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-2">
                    <div className="space-y-0">
                      <FormLabel className="text-sm">Usuário Ativo</FormLabel>
                      <div className="text-xs text-muted-foreground">
                        Usuário pode acessar o sistema
                      </div>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowEditDialog(false);
                    setEditingUser(null);
                  }}
                >
                  <X className="h-3 w-3 mr-1" />
                  Cancelar
                </Button>
                <Button 
                  type="submit" 
                  size="sm"
                  disabled={updateUserMutation.isPending}
                >
                  <Save className="h-3 w-3 mr-1" />
                  Salvar
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
