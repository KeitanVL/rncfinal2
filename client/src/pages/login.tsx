import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { ClipboardCheck } from "lucide-react";
import { FaMicrosoft } from "react-icons/fa";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginRequest } from "@shared/schema";
import logoOpusDark from "@assets/Logo Grupo OPUS - azul escuro.azul claro_1754611877927.png";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const { login, isLoggingIn, loginError } = useAuth();
  const { toast } = useToast();
  
  const form = useForm<LoginRequest>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  useEffect(() => {
    if (loginError) {
      toast({
        title: "Erro ao fazer login",
        description: loginError.message || "Credenciais inválidas. Por favor, verifique seu usuário e senha.",
        variant: "destructive",
      });
    }
  }, [loginError, toast]);

  const onSubmit = (data: LoginRequest) => {
    login(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-8">
      <div className="w-full max-w-sm sm:max-w-md">
        <Card className="shadow-lg border border-gray-200">
          <CardContent className="p-4 sm:p-6 md:p-8">
            <div className="text-center mb-6 sm:mb-8">
              <img 
                src={logoOpusDark} 
                alt="Grupo OPUS" 
                className="h-24 sm:h-32 md:h-40 w-auto object-contain mx-auto mb-6"
              />
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">RNC</h1>
              <p className="text-sm sm:text-base text-gray-600">Gestão de Registros de Não Conformidade</p>
            </div>
            
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
              <div>
                <Label className="block text-sm font-medium text-gray-700 mb-2">
                  Usuário
                </Label>
                <Input
                  {...form.register("username")}
                  placeholder="Digite seu usuário"
                  className="w-full"
                />
                {form.formState.errors.username && (
                  <p className="text-red-500 text-sm mt-1">
                    {form.formState.errors.username.message}
                  </p>
                )}
              </div>
              
              <div>
                <Label className="block text-sm font-medium text-gray-700 mb-2">
                  Senha
                </Label>
                <Input
                  {...form.register("password")}
                  type="password"
                  placeholder="Digite sua senha"
                  className="w-full"
                />
                {form.formState.errors.password && (
                  <p className="text-red-500 text-sm mt-1">
                    {form.formState.errors.password.message}
                  </p>
                )}
              </div>
              
              <Button
                type="submit"
                disabled={isLoggingIn}
                className="w-full bg-primary hover:bg-primary/90"
              >
                {isLoggingIn ? "Entrando..." : "Entrar"}
              </Button>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Ou</span>
                </div>
              </div>

              <div className="mt-6">
                <Button
                  type="button"
                  onClick={() => window.location.href = '/api/auth/microsoft'}
                  className="w-full bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 flex items-center justify-center space-x-2"
                >
                  <FaMicrosoft className="w-4 h-4" />
                  <span>Entrar com Microsoft</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
