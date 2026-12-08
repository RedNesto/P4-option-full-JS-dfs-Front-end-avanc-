import { Router } from "express";
import {
  getComments,
  getComment,
  createComment,
  updateComment,
  deleteComment,
} from "../controllers/commentController.js";
import { ensureCommentValidity } from "../middleware/projectAccess.js";

// mergeParams : donne accès aux paramètres :id et :taskId des routeurs parents
const router = Router({ mergeParams: true });

// TODO (étudiant) : documenter ces routes (annotations @openapi, voir les autres fichiers de routes)
/**
 * @openapi
 * /projects/{id}/tasks/{taskId}/comments:
 *   parameters:
 *     - $ref: '#/components/parameters/ProjectId'
 *     - $ref: '#/components/parameters/TaskId'
 *   get:
 *     summary: Liste des commentaires d'une tâche (membres uniquement)
 *     tags: [Commentaires]
 *     responses:
 *       200:
 *         description: Commentaires d'une tâche
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         comments:
 *                           type: array
 *                           items: { $ref: '#/components/schemas/Comment' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/ProjectOrTaskNotFound' }
 *   post:
 *     summary: Crée un commentaire (membres uniquement)
 *     tags: [Commentaires]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [content]
 *             properties:
 *               content: { type: string }
 *     responses:
 *       201:
 *         description: Commentaire créé
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         comment: { $ref: '#/components/schemas/Comment' }
 *       400: { $ref: '#/components/responses/ValidationFailed' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/ProjectOrTaskNotFound' }
 *
 * /projects/{id}/tasks/{taskId}/comments/{commentId}:
 *   parameters:
 *     - $ref: '#/components/parameters/ProjectId'
 *     - $ref: '#/components/parameters/TaskId'
 *     - $ref: '#/components/parameters/CommentId'
 *   get:
 *     summary: Récupère un commentaire (membres uniquement)
 *     tags: [Commentaires]
 *     responses:
 *       200:
 *         description: Commentaire d'une tâche
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         comment: { $ref: '#/components/schemas/Comment' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/ProjectOrTaskOrCommentNotFound' }
 *   put:
 *     summary: Modifie un commentaire (membres uniquement)
 *     tags: [Commentaires]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [content]
 *             properties:
 *               content: { type: string }
 *     responses:
 *       200:
 *         description: Commentaire modifié
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         comment: { $ref: '#/components/schemas/Comment' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/ProjectOrTaskOrCommentNotFound' }
 *   delete:
 *     summary: Supprime un commentaire (membres uniquement)
 *     tags: [Commentaires]
 *     responses:
 *       200:
 *         description: Commentaire supprimé
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/ProjectOrTaskOrCommentNotFound' }
 */
router.get("/", getComments);
router.post("/", createComment);
router.get("/:commentId", ensureCommentValidity, getComment);
router.put("/:commentId", ensureCommentValidity, updateComment);
router.delete("/:commentId", ensureCommentValidity, deleteComment);

export default router;
