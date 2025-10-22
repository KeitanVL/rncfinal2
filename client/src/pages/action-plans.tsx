import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, AlertTriangle, Plus, Target, TrendingUp, ListChecks } from "lucide-react";
import type { Rnc } from "@shared/schema";

interface ActionPlan {
  id: string;
  what: string;
  why: string;
  who: string;
  when: string;
  where: string;
  how: string;
  howMuch: string;
  status: "pendente" | "em_andamento" | "concluido";
  priority: "baixa" | "media" | "alta";
  rncId: string;
  createdAt: string;
}

export default function ActionPlans() {
  const { data: rncs } = useQuery<Rnc[]>({
    queryKey: ["/api/rncs"],
  });

  const actionPlans: ActionPlan[] = [
    {
      id: "1",
      what: "Implementar Novo Processo de Controle de Qualidade",
      why: "Reduzir defeitos em 50% e melhorar a qualidade dos produtos entregues",
      who: "João Silva (Gerente de Qualidade) e equipe de QA",
      when: "Início: 08/01/2025 - Conclusão: 15/02/2025",
      where: "Setor de Produção - Linhas 1, 2 e 3",
      how: "Revisão de checklist, treinamento da equipe, implementação de ferramentas de medição",
      howMuch: "R$ 15.000,00 (equipamentos + treinamentos)",
      status: "em_andamento",
      priority: "alta",
      rncId: "rnc1",
      createdAt: "2025-01-08"
    },
    {
      id: "2",
      what: "Treinamento da Equipe de Produção em Segurança",
      why: "Garantir cumprimento das normas de segurança e reduzir acidentes",
      who: "Maria Santos (Coordenadora de Segurança)",
      when: "20/01/2025 a 25/01/2025 (5 dias úteis)",
      where: "Sala de Treinamento e Chão de Fábrica",
      how: "Palestras teóricas, simulações práticas, avaliação de conhecimento",
      howMuch: "R$ 8.500,00 (instrutor externo + materiais)",
      status: "pendente",
      priority: "media",
      rncId: "rnc2",
      createdAt: "2025-01-07"
    },
    {
      id: "3",
      what: "Calibração de Equipamentos de Laboratório",
      why: "Garantir precisão e confiabilidade das medições",
      who: "Pedro Costa (Técnico em Metrologia)",
      when: "05/01/2025 a 10/01/2025 (5 dias)",
      where: "Laboratório de Análises - Sala de Instrumentos",
      how: "Calibração com padrões certificados e documentação",
      howMuch: "R$ 12.000,00 (certificados + padrões)",
      status: "concluido",
      priority: "alta",
      rncId: "rnc3",
      createdAt: "2025-01-05"
    },
    {
      id: "4",
      what: "Revisão de Documentação Técnica ISO 9001:2015",
      why: "Atualizar documentos e manter certificação de qualidade",
      who: "Ana Lima (Analista de Qualidade)",
      when: "06/01/2025 a 01/02/2025 (4 semanas)",
      where: "Setor de Qualidade - Escritório e Sistemas Digitais",
      how: "Revisão de POP's, instruções de trabalho e registros",
      howMuch: "R$ 5.000,00 (consultoria externa + sistema)",
      status: "em_andamento",
      priority: "media",
      rncId: "rnc1",
      createdAt: "2025-01-06"
    }
  ];

  const pendentes = actionPlans.filter(p => p.status === "pendente").length;
  const emAndamento = actionPlans.filter(p => p.status === "em_andamento").length;
  const concluidos = actionPlans.filter(p => p.status === "concluido").length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "em_andamento":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200"><Clock className="w-3 h-3 mr-1" />Em Andamento</Badge>;
      case "pendente":
        return <Badge className="bg-amber-100 text-amber-800 border-amber-200"><AlertTriangle className="w-3 h-3 mr-1" />Pendente</Badge>;
      case "concluido":
        return <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200"><CheckCircle className="w-3 h-3 mr-1" />Concluído</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "alta": return "bg-red-100 text-red-800 border-red-200";
      case "media": return "bg-amber-100 text-amber-800 border-amber-200";
      case "baixa": return "bg-slate-100 text-slate-800 border-slate-200";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  return (
    <div>
      <Header title="Planos de Ação" />

      <main className="space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="group bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-smooth hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="text-white">
                <p className="text-sm font-medium opacity-90 mb-2">Total de Planos</p>
                <p className="text-4xl font-bold mb-1">{actionPlans.length}</p>
                <p className="text-xs opacity-80 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  Planos cadastrados
                </p>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center transition-smooth group-hover:scale-110 group-hover:rotate-6">
                <Target className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-smooth hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="text-white">
                <p className="text-sm font-medium opacity-90 mb-2">Pendentes</p>
                <p className="text-4xl font-bold mb-1">{pendentes}</p>
                <p className="text-xs opacity-80">Aguardando início</p>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center transition-smooth group-hover:scale-110 group-hover:rotate-6">
                <AlertTriangle className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-gradient-to-br from-blue-600 to-cyan-600 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-smooth hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="text-white">
                <p className="text-sm font-medium opacity-90 mb-2">Em Andamento</p>
                <p className="text-4xl font-bold mb-1">{emAndamento}</p>
                <p className="text-xs opacity-80">Em execução</p>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center transition-smooth group-hover:scale-110 group-hover:rotate-6">
                <Clock className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-smooth hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="text-white">
                <p className="text-sm font-medium opacity-90 mb-2">Concluídos</p>
                <p className="text-4xl font-bold mb-1">{concluidos}</p>
                <p className="text-xs opacity-80">{Math.round((concluidos / actionPlans.length) * 100)}% do total</p>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center transition-smooth group-hover:scale-110 group-hover:rotate-6">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Action Plans List */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-[#1e3a8a] to-[#2563eb] rounded-2xl flex items-center justify-center">
                <ListChecks className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Planos de Ação 5W2H</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">Metodologia estruturada aplicada</p>
              </div>
            </div>
            <Button className="bg-[#1e3a8a] hover:bg-[#1e40af] text-white rounded-xl">
              <Plus className="w-4 h-4 mr-2" />
              Novo Plano
            </Button>
          </div>

          <div className="space-y-4">
            {actionPlans.map((plan) => (
              <Card 
                key={plan.id}
                className="group hover:shadow-xl transition-smooth border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden"
              >
                <div className="p-6 space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{plan.what}</h3>
                        {getStatusBadge(plan.status)}
                        <Badge className={getPriorityColor(plan.priority)}>
                          {plan.priority === "alta" ? "Alta" : plan.priority === "media" ? "Média" : "Baixa"}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* 5W2H Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">❓ Por quê?</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{plan.why}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">👤 Quem?</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{plan.who}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">📅 Quando?</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{plan.when}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">📍 Onde?</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{plan.where}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">🔧 Como?</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{plan.how}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">💰 Quanto custa?</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300 font-semibold">{plan.howMuch}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-[#1e3a8a]"
                    >
                      Ver Detalhes
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-[#1e3a8a]"
                    >
                      Editar
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
