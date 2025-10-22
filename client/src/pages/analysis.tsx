import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Analysis() {
  return (
    <div>
      <Header title="Análise de Causa" />
      
      <main className="p-6">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Análise de Causa Raiz</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Esta página será utilizada para análise de causa raiz das não conformidades.
                Funcionalidade em desenvolvimento.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}