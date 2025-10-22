import { Button } from "@/components/ui/button";
import { MoreVertical, Edit, Eye } from "lucide-react";
import type { Rnc } from "@shared/schema";

interface MobileRncCardProps {
  rnc: Rnc;
  onEdit: (id: string) => void;
  onView: (id: string) => void;
}

function getStatusBadge(status: string) {
  switch (status) {
    case "aberta":
      return "px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full";
    case "em_analise":
      return "px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full";
    case "fechada":
      return "px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full";
    default:
      return "px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full";
  }
}

function getStatusText(status: string) {
  switch (status) {
    case "aberta":
      return "Aberta";
    case "em_analise":
      return "Em Análise";
    case "fechada":
      return "Fechada";
    default:
      return status;
  }
}

function getSeverityBadge(severity: string) {
  switch (severity) {
    case "critica":
      return "px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full";
    case "alta":
      return "px-2 py-1 text-xs font-medium bg-orange-100 text-orange-800 rounded-full";
    case "media":
      return "px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full";
    case "baixa":
      return "px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full";
    default:
      return "px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full";
  }
}

export function MobileRncCard({ rnc, onEdit, onView }: MobileRncCardProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex flex-col space-y-2">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-bold text-gray-900">
              RNC-{rnc.id.slice(-4)}
            </span>
            <span className={getStatusBadge(rnc.status)}>
              {getStatusText(rnc.status)}
            </span>
          </div>
          <span className={getSeverityBadge(rnc.severity)}>
            {rnc.severity.charAt(0).toUpperCase() + rnc.severity.slice(1)}
          </span>
        </div>
        <div className="flex space-x-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onView(rnc.id)}
            className="h-8 w-8 p-0"
          >
            <Eye className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(rnc.id)}
            className="h-8 w-8 p-0"
          >
            <Edit className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Title */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2">
          {rnc.title}
        </h3>
      </div>

      {/* Description */}
      <div>
        <p className="text-xs text-gray-600 line-clamp-3">
          {rnc.description}
        </p>
      </div>

      {/* Meta Information */}
      <div className="flex flex-col space-y-2 pt-2 border-t border-gray-100">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span className="font-medium capitalize">{rnc.department}</span>
          <span>{new Date(rnc.createdAt).toLocaleDateString('pt-BR')}</span>
        </div>
        {rnc.assignedTo && (
          <div className="text-xs text-gray-500">
            <span className="font-medium">Responsável:</span> {rnc.assignedTo}
          </div>
        )}
      </div>
    </div>
  );
}