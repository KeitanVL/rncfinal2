import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Save, RotateCcw } from "lucide-react";

export default function Status() {
  const statusWorkflow = [
    { 
      id: 'aberta', 
      name: 'Aberta', 
      description: 'Status inicial',
      color: 'bg-red-100 text-red-800 border-red-200',
      position: { x: 200, y: 50 }
    },
    { 
      id: 'em-acao', 
      name: 'Em Ação', 
      description: 'Implementando correção',
      color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      position: { x: 400, y: 50 }
    },
    { 
      id: 'avaliacao', 
      name: 'Avaliação', 
      description: 'Verificando eficácia',
      color: 'bg-blue-100 text-blue-800 border-blue-200',
      position: { x: 350, y: 200 }
    },
    { 
      id: 'fechada', 
      name: 'Fechada', 
      description: 'RNC concluída',
      color: 'bg-green-100 text-green-800 border-green-200',
      position: { x: 500, y: 200 }
    }
  ];

  const statusLibrary = [
    { name: 'Em Análise', description: 'Para revisão detalhada' },
    { name: 'Aguardando', description: 'Esperando aprovação' },
    { name: 'Cancelada', description: 'RNC cancelada' }
  ];

  return (
    <div>
      <Header title="Configuração de Status" />
      
      <main className="p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header Actions */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Configuração de Status</h2>
              <p className="text-gray-600 mt-1">Gerencie fluxos de trabalho e status das RNCs</p>
            </div>
            <div className="flex items-center space-x-3">
              <select className="border border-gray-300 rounded-lg px-3 py-2">
                <option value="padrao">Fluxo Padrão</option>
              </select>
              <Button className="bg-primary hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" />
                Novo Status
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Workflow Designer */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Designer de Fluxo de Trabalho</CardTitle>
                    <p className="text-sm text-gray-600 mt-1">Arraste para mover • Clique para conectar • Clique no ícone para configurar</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-xs text-gray-600">Conectado</span>
                    </div>
                    <Button variant="outline" size="sm">
                      <RotateCcw className="w-4 h-4 mr-1" />
                      Resetar
                    </Button>
                    <Button size="sm" className="bg-primary hover:bg-primary/90">
                      <Save className="w-4 h-4 mr-1" />
                      Salvar
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="relative bg-gray-50 rounded-lg p-6 min-h-[400px]">
                    {/* Status Cards */}
                    {statusWorkflow.map((status, index) => (
                      <div
                        key={status.id}
                        className="absolute bg-white border-2 border-gray-200 rounded-lg p-4 w-40 shadow-sm cursor-move hover:shadow-md transition-shadow"
                        style={{ left: status.position.x, top: status.position.y }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                          <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">{status.name}</h4>
                        <p className="text-xs text-gray-600">{status.description}</p>
                        <div className="mt-2 flex justify-center">
                          <button className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                            <div className="w-1 h-1 bg-white rounded-full"></div>
                          </button>
                        </div>
                      </div>
                    ))}

                    {/* Connection Lines */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none">
                      <path
                        d="M 340 75 Q 370 75 370 110 Q 370 140 340 140"
                        stroke="#3B82F6"
                        strokeWidth="2"
                        fill="none"
                        strokeDasharray="5,5"
                      />
                      <path
                        d="M 430 225 L 480 225"
                        stroke="#3B82F6"
                        strokeWidth="2"
                        fill="none"
                      />
                    </svg>
                  </div>
                  
                  <div className="mt-4 text-xs text-gray-500 flex items-center justify-between">
                    <span>4 Status • 3 Transições</span>
                    <div className="flex items-center space-x-4">
                      <span>🔄 Arraste para mover</span>
                      <span>🔗 Clique para conectar</span>
                      <span>⚙️ Clique no ícone para configurar</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Status Library */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Biblioteca de Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {statusWorkflow.map((status) => (
                    <div key={status.id} className="flex items-center justify-between">
                      <div>
                        <Badge className={status.color}>{status.name}</Badge>
                        <p className="text-xs text-gray-600 mt-1">{status.description}</p>
                      </div>
                    </div>
                  ))}
                  
                  <div className="border-t pt-4">
                    <h4 className="font-medium text-gray-900 mb-2">Outros Status</h4>
                    {statusLibrary.map((status, index) => (
                      <div key={index} className="mb-2">
                        <Badge variant="outline">{status.name}</Badge>
                        <p className="text-xs text-gray-600">{status.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Analytics */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Análise de Fluxo</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Tempo Médio - Aberta</span>
                    <span className="text-sm font-medium text-red-600">2.3 dias</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1">
                    <div className="bg-red-500 h-1 rounded-full" style={{ width: '23%' }}></div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Tempo Médio - Em Ação</span>
                    <span className="text-sm font-medium text-yellow-600">5.7 dias</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1">
                    <div className="bg-yellow-500 h-1 rounded-full" style={{ width: '57%' }}></div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Tempo Médio - Avaliação</span>
                    <span className="text-sm font-medium text-blue-600">1.2 dias</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1">
                    <div className="bg-blue-500 h-1 rounded-full" style={{ width: '12%' }}></div>
                  </div>
                  
                  <div className="border-t pt-3 mt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Tempo Total Médio</span>
                      <span className="text-lg font-bold text-gray-900">9.2 dias</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Templates */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Templates</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <button className="w-full text-left p-2 hover:bg-gray-50 rounded flex items-center text-sm">
                    <span className="mr-2">🔍</span>
                    Ver RNCs Recentes
                  </button>
                  <button className="w-full text-left p-2 hover:bg-gray-50 rounded flex items-center text-sm">
                    <span className="mr-2">📋</span>
                    Manual de Preenchimento
                  </button>
                  <button className="w-full text-left p-2 hover:bg-gray-50 rounded flex items-center text-sm">
                    <span className="mr-2">📞</span>
                    Contatar Suporte
                  </button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}