import { useQuery } from "@tanstack/react-query";

export interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  role: string;
  department: string;
}

export function usePermissions() {
  const { data: user } = useQuery<User>({
    queryKey: ["/api/auth/me"],
  });

  const isAdmin = user?.role === "admin";
  const isUser = user?.role === "user";

  // Admin tem acesso total
  const canManageConfigs = () => isAdmin;
  const canApproveRncs = () => isAdmin;
  const canViewAllRncs = () => isAdmin;
  const canManageUsers = () => isAdmin;
  
  // Usuário comum tem acesso limitado
  const canCreateRnc = () => isUser || isAdmin;
  const canViewOwnRncs = () => true; // Todos podem ver suas próprias RNCs
  const canRespondToRnc = (rncAssignedUserId: string) => {
    return user?.id === rncAssignedUserId || isAdmin;
  };
  const canEvaluateEfficacy = (rncRequesterId: string) => {
    return user?.id === rncRequesterId || isAdmin;
  };

  return {
    user,
    isAdmin,
    isUser,
    canManageConfigs,
    canApproveRncs,
    canViewAllRncs,
    canManageUsers,
    canCreateRnc,
    canViewOwnRncs,
    canRespondToRnc,
    canEvaluateEfficacy,
  };
}
