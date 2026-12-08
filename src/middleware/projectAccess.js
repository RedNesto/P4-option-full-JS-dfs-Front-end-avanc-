import { getProjectAccess, hasProjectAccess } from "../utils/permissions.js";
import { sendError } from "../utils/response.js";
import prisma from "../lib/prisma.js";

/**
 * Vérifie que la tâche est bien liée au projet de req.params.
 */
export const ensureTaskValidity = async (req, res, next) => {
  const task = await prisma.task.findUnique({
    where: { id: req.params.taskId },
    select: { projectId: true },
  });

  if (!task || task.projectId !== req.params.id) {
    sendError(res, "Tâche non trouvée", "TASK_NOT_FOUND", 404);
    return;
  }

  next();
}

/**
 * Vérifie que le projet :id existe et que l'utilisateur connecté en est membre.
 * Le résultat est disponible dans req.projectAccess pour les contrôles plus fins.
 */
export const requireProjectAccess = async (req, res, next) => {
  const access = await getProjectAccess(req.user.id, req.params.id);

  if (!access.exists) {
    sendError(res, "Projet non trouvé", "PROJECT_NOT_FOUND", 404);
    return;
  }
  if (!hasProjectAccess(access)) {
    sendError(res, "Accès refusé au projet", "FORBIDDEN", 403);
    return;
  }

  req.projectAccess = access;
  next();
};
