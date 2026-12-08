import { getProjectAccess, hasProjectAccess } from "../utils/permissions.js";
import { sendError } from "../utils/response.js";
import prisma from "../lib/prisma.js";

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

/**
 * Vérifie que le commentaire est bien lié à la tâche de req.params.
 */
export const ensureCommentValidity = async (req, res, next) => {
  const comment = await prisma.comment.findUnique({
    where: { id: req.params.commentId },
    select: { taskId: true },
  });

  if (!comment || comment.taskId !== req.params.taskId) {
    sendError(res, "Commentaire non trouvé", "COMMENT_NOT_FOUND", 404);
    return;
  }

  next();
}
