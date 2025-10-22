import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ActionPlan() {
  return (
    <div>
      <Header title="Plano de Ação" />
      
      <main className="p-6">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Plano de Ação</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Esta página será utilizada para gerenciar planos de ação das não conformidades.
                Funcionalidade em desenvolvimento.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}