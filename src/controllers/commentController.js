import { sendError, sendSuccess, sendValidationError } from "../utils/response.js";
import prisma from "../lib/prisma.js";
import { publicUserSelect } from "../utils/selects.js";
import { validateCommentData } from "../utils/validation.js";
import { canDeleteComment } from "../utils/permissions.js";

/*
 * Routes protégées par authenticateToken + requireProjectAccess :
 * l'utilisateur est membre du projet :id.
 *
 * Règles métier à respecter :
 * - la tâche :taskId doit appartenir au projet :id (sinon 404 TASK_NOT_FOUND) ;
 * - le commentaire :commentId doit appartenir à la tâche :taskId (sinon 404 COMMENT_NOT_FOUND) ;
 * - tout membre du projet peut lire et ajouter des commentaires ;
 * - seul l'auteur peut modifier son commentaire ;
 * - l'auteur ou un administrateur du projet peut supprimer un commentaire.
 *
 * Validation du contenu : voir validateCommentData dans utils/validation.js.
 */

/** GET /projects/:id/tasks/:taskId/comments */
export const getComments = async (req, res) => {
  const comments = await prisma.comment.findMany({
    where: { taskId: req.params.taskId },
    include: {
      author: { select: publicUserSelect },
    },
    orderBy: { createdAt: "asc" },
  });

  sendSuccess(res, "Commentaires récupérés avec succès", { comments });
};

/** GET /projects/:id/tasks/:taskId/comments/:commentId */
export const getComment = async (req, res) => {
  const comment = await prisma.comment.findUnique({
    where: { id: req.params.commentId },
    include: {
      author: { select: publicUserSelect },
    },
  });

  sendSuccess(res, "Commentaire récupéré avec succès", { comment });
};

/** POST /projects/:id/tasks/:taskId/comments */
export const createComment = async (req, res) => {
  const { content } = req.body;
  const errors = validateCommentData({ content });
  if (errors.length > 0) {
    sendValidationError(res, "Données du commentaire invalides", errors);
    return;
  }

  const comment = await prisma.comment.create({
    data: {
      taskId: req.params.taskId,
      authorId: req.user.id,
      content,
    },
    include: {
      author: { select: publicUserSelect },
    }
  });

  sendSuccess(res, "Commentaire créé avec succès", { comment }, 201);
};

/** PUT /projects/:id/tasks/:taskId/comments/:commentId */
export const updateComment = async (req, res) => {
  const { content } = req.body;
  const errors = validateCommentData({ content });
  if (errors.length > 0) {
    sendValidationError(res, "Données du commentaire invalides", errors);
    return;
  }

  const existingComment = await prisma.comment.findUnique({
    where: { id: req.params.commentId },
    select: { authorId: true },
  });
  if (!existingComment) {
    sendError(res, "Commentaire non trouvé", "COMMENT_NOT_FOUND", 404);
    return;
  }

  if (existingComment.authorId !== req.user.id) {
    sendError(res, "Seul l'auteur d'un commentaire peut le modifier", "FORBIDDEN", 403);
    return;
  }

  const comment = await prisma.comment.update({
    where: { id: req.params.commentId },
    data: { content },
    include: {
      author: { select: publicUserSelect },
    }
  });

  sendSuccess(res, "Commentaire mis à jour avec succès", { comment });
};

/** DELETE /projects/:id/tasks/:taskId/comments/:commentId */
export const deleteComment = async (req, res) => {
  const comment = await prisma.comment.findUnique({
    where: { taskId: req.params.taskId, id: req.params.commentId },
    select: { authorId: true }
  });
  if (!comment) {
    sendError(res, "Commentaire non trouvé", "COMMENT_NOT_FOUND", 404);
    return;
  }

  if (!canDeleteComment(req.projectAccess) && comment.authorId !== req.user.id) {
    sendError(res, "Seul l'auteur d'un commentaire ou un administrateur peut le supprimer", "FORBIDDEN", 403);
    return;
  }

  await prisma.comment.delete({
    where: { id: req.params.commentId },
  });
  sendSuccess(res, "Commentaire supprimé avec succès");
};
