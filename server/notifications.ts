import fetch from "node-fetch";
import { storage } from "./storage";

interface NotificationData {
  to: string; // Email do destinatário
  subject: string;
  message: string;
  rncId?: string;
  rncTitle?: string;
  assignedUserName?: string;
  requesterName?: string;
  deadlineDate?: Date;
}

export async function sendEmailNotification(data: NotificationData) {
  // Buscar webhook URL do banco de dados
  const setting = await storage.getSetting("n8n_webhook_url");
  const webhookUrl = setting?.value;
  
  if (!webhookUrl) {
    console.warn("Webhook URL não configurado, notificação não enviada");
    return false;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: data.to,
        subject: data.subject,
        message: data.message,
        rncId: data.rncId,
        rncTitle: data.rncTitle,
        assignedUserName: data.assignedUserName,
        requesterName: data.requesterName,
        deadlineDate: data.deadlineDate,
        timestamp: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      console.error("Failed to send notification:", await response.text());
      return false;
    }

    console.log("Notification sent successfully to:", data.to);
    return true;
  } catch (error) {
    console.error("Error sending notification:", error);
    return false;
  }
}

export async function notifyRncAssignment(
  userEmail: string,
  userName: string,
  rncId: string,
  rncTitle: string,
  deadlineDate: Date
) {
  return sendEmailNotification({
    to: userEmail,
    subject: `Nova RNC Atribuída: ${rncTitle}`,
    message: `Olá ${userName},\n\nUma nova RNC foi atribuída a você:\n\nID: ${rncId}\nTítulo: ${rncTitle}\nPrazo: ${deadlineDate.toLocaleDateString('pt-BR')}\n\nPor favor, acesse o sistema para responder com um plano de ação.`,
    rncId,
    rncTitle,
    assignedUserName: userName,
    deadlineDate,
  });
}

export async function notifyEfficacyEvaluation(
  userEmail: string,
  userName: string,
  rncId: string,
  rncTitle: string
) {
  return sendEmailNotification({
    to: userEmail,
    subject: `RNC Aguardando Avaliação de Eficácia: ${rncTitle}`,
    message: `Olá ${userName},\n\nA RNC abaixo foi respondida e está aguardando sua avaliação de eficácia:\n\nID: ${rncId}\nTítulo: ${rncTitle}\n\nPor favor, acesse o sistema para avaliar a eficácia das ações tomadas.`,
    rncId,
    rncTitle,
    requesterName: userName,
  });
}
