import { Router } from "express";
import {
  getComments,
  getComment,
  createComment,
  updateComment,
  deleteComment,
} from "../controllers/commentController.js";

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
 */
router.get("/", getComments);
router.post("/", createComment);
router.get("/:commentId", getComment);
router.put("/:commentId", updateComment);
router.delete("/:commentId", deleteComment);

export default router;
