import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Lightbulb, GitBranch, HelpCircle } from "lucide-react";

export interface IshikawaData {
  problem: string;
  method: string;
  machine: string;
  material: string;
  manpower: string;
  measurement: string;
  environment: string;
}

export interface FiveWhysData {
  problem: string;
  why1: string;
  why2: string;
  why3: string;
  why4: string;
  why5: string;
  rootCause: string;
}

export interface CauseAnalysisData {
  methodology: "ishikawa" | "5whys" | null;
  ishikawa?: IshikawaData;
  fiveWhys?: FiveWhysData;
}

interface CauseAnalysisProps {
  onDataChange: (data: CauseAnalysisData) => void;
  initialData?: CauseAnalysisData;
}

export function CauseAnalysis({ onDataChange, initialData }: CauseAnalysisProps) {
  const [data, setData] = useState<CauseAnalysisData>(
    initialData || { methodology: null }
  );

  useEffect(() => {
    onDataChange(data);
  }, [data, onDataChange]);

  const handleMethodologyChange = (methodology: "ishikawa" | "5whys") => {
    setData(prevData => ({
      ...prevData,
      methodology,
      ishikawa: methodology === "ishikawa" ? (prevData.ishikawa || {
        problem: "",
        method: "",
        machine: "",
        material: "",
        manpower: "",
        measurement: "",
        environment: ""
      }) : undefined,
      fiveWhys: methodology === "5whys" ? (prevData.fiveWhys || {
        problem: "",
        why1: "",
        why2: "",
        why3: "",
        why4: "",
        why5: "",
        rootCause: ""
      }) : undefined
    }));
  };

  const updateIshikawa = (field: keyof IshikawaData, value: string) => {
    setData(prevData => ({
      ...prevData,
      ishikawa: {
        ...prevData.ishikawa!,
        [field]: value
      }
    }));
  };

  const updateFiveWhys = (field: keyof FiveWhysData, value: string) => {
    setData(prevData => ({
      ...prevData,
      fiveWhys: {
        ...prevData.fiveWhys!,
        [field]: value
      }
    }));
  };

  return (
    <div className="space-y-6">
      {/* Methodology Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            Escolha da Metodologia de Análise
          </CardTitle>
          <p className="text-sm text-gray-600">
            Selecione UM método de análise de causa raiz para esta RNC
          </p>
        </CardHeader>
        <CardContent>
          <RadioGroup 
            value={data.methodology || ""} 
            onValueChange={(value) => handleMethodologyChange(value as "ishikawa" | "5whys")}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <RadioGroupItem value="ishikawa" id="ishikawa" />
                <Label htmlFor="ishikawa" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <GitBranch className="w-4 h-4 text-blue-600" />
                    <div className="font-medium">Diagrama de Ishikawa</div>
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    Análise visual das causas por 6 categorias (6M)
                  </div>
                </Label>
              </div>
              
              <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <RadioGroupItem value="5whys" id="5whys" />
                <Label htmlFor="5whys" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-green-600" />
                    <div className="font-medium">5 Porquês</div>
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    Investigação sequencial e progressiva das causas
                  </div>
                </Label>
              </div>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Ishikawa Analysis */}
      {data.methodology === "ishikawa" && (
        <Card>
          <CardHeader>
            <CardTitle>Diagrama de Ishikawa (6M)</CardTitle>
            <p className="text-sm text-gray-600">
              Analise as possíveis causas do problema em cada categoria
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="ishikawa-problem">Descrição do Problema *</Label>
              <Textarea
                id="ishikawa-problem"
                value={data.ishikawa?.problem || ""}
                onChange={(e) => updateIshikawa("problem", e.target.value)}
                placeholder="Descreva claramente o problema a ser analisado..."
                className="mt-1"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="method">🔧 Método</Label>
                <Textarea
                  id="method"
                  value={data.ishikawa?.method || ""}
                  onChange={(e) => updateIshikawa("method", e.target.value)}
                  placeholder="Análise dos métodos e procedimentos utilizados..."
                  className="mt-1"
                  rows={3}
                />
              </div>
              
              <div>
                <Label htmlFor="machine">⚙️ Máquina</Label>
                <Textarea
                  id="machine"
                  value={data.ishikawa?.machine || ""}
                  onChange={(e) => updateIshikawa("machine", e.target.value)}
                  placeholder="Análise de equipamentos e ferramentas..."
                  className="mt-1"
                  rows={3}
                />
              </div>
              
              <div>
                <Label htmlFor="material">📦 Material</Label>
                <Textarea
                  id="material"
                  value={data.ishikawa?.material || ""}
                  onChange={(e) => updateIshikawa("material", e.target.value)}
                  placeholder="Análise de matérias-primas e insumos..."
                  className="mt-1"
                  rows={3}
                />
              </div>
              
              <div>
                <Label htmlFor="manpower">👥 Mão de Obra</Label>
                <Textarea
                  id="manpower"
                  value={data.ishikawa?.manpower || ""}
                  onChange={(e) => updateIshikawa("manpower", e.target.value)}
                  placeholder="Análise de treinamento, competência e fatores humanos..."
                  className="mt-1"
                  rows={3}
                />
              </div>
              
              <div>
                <Label htmlFor="measurement">📏 Medição</Label>
                <Textarea
                  id="measurement"
                  value={data.ishikawa?.measurement || ""}
                  onChange={(e) => updateIshikawa("measurement", e.target.value)}
                  placeholder="Análise de instrumentos e sistemas de medição..."
                  className="mt-1"
                  rows={3}
                />
              </div>
              
              <div>
                <Label htmlFor="environment">🌍 Meio Ambiente</Label>
                <Textarea
                  id="environment"
                  value={data.ishikawa?.environment || ""}
                  onChange={(e) => updateIshikawa("environment", e.target.value)}
                  placeholder="Análise de condições ambientais e do local de trabalho..."
                  className="mt-1"
                  rows={3}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 5 Whys Analysis */}
      {data.methodology === "5whys" && (
        <Card>
          <CardHeader>
            <CardTitle>Análise dos 5 Porquês</CardTitle>
            <p className="text-sm text-gray-600">
              Investigue progressivamente as causas até chegar à causa raiz
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="fivewhys-problem">Descrição do Problema *</Label>
              <Textarea
                id="fivewhys-problem"
                value={data.fiveWhys?.problem || ""}
                onChange={(e) => updateFiveWhys("problem", e.target.value)}
                placeholder="Descreva claramente o problema identificado..."
                className="mt-1"
                rows={2}
              />
            </div>

            {[1, 2, 3, 4, 5].map((num) => (
              <div key={num}>
                <Label htmlFor={`why${num}`}>
                  {num}º Por quê? {num === 1 && "*"}
                </Label>
                <Textarea
                  id={`why${num}`}
                  value={data.fiveWhys?.[`why${num}` as keyof FiveWhysData] || ""}
                  onChange={(e) => updateFiveWhys(`why${num}` as keyof FiveWhysData, e.target.value)}
                  placeholder={`Por que ${
                    num === 1 ? "o problema ocorreu" : "a causa anterior aconteceu"
                  }?`}
                  className="mt-1"
                  rows={2}
                />
              </div>
            ))}

            <div>
              <Label htmlFor="root-cause">Causa Raiz Identificada</Label>
              <Textarea
                id="root-cause"
                value={data.fiveWhys?.rootCause || ""}
                onChange={(e) => updateFiveWhys("rootCause", e.target.value)}
                placeholder="Com base na análise dos 5 porquês, qual é a causa raiz do problema?"
                className="mt-1"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {!data.methodology && (
        <Card className="border-dashed border-2 border-gray-300">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Lightbulb className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Selecione uma Metodologia
            </h3>
            <p className="text-gray-600 max-w-md">
              Escolha entre o Diagrama de Ishikawa ou os 5 Porquês para começar a análise de causa raiz desta RNC.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}