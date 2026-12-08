import { Router } from "express";
import { getTasks, getTask, createTask, updateTask, deleteTask } from "../controllers/taskController.js";
import commentRoutes from "./commentRoutes.js";

// mergeParams : donne accès au paramètre :id défini dans projectRoutes
const router = Router({ mergeParams: true });

/**
 * @openapi
 * /projects/{id}/tasks:
 *   parameters:
 *     - $ref: '#/components/parameters/ProjectId'
 *   get:
 *     summary: Liste des tâches d'un projet (membres uniquement)
 *     tags: [Tâches]
 *     responses:
 *       200:
 *         description: Tâches avec leurs membres assignés et leurs commentaires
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
 *                         tasks:
 *                           type: array
 *                           items: { $ref: '#/components/schemas/Task' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/ProjectNotFound' }
 */
router.get("/", getTasks);
/**
 * @openapi
 * /projects/{id}/tasks/{taskId}:
 *   parameters:
 *     - $ref: '#/components/parameters/ProjectId'
 *     - $ref: '#/components/parameters/TaskId'
 *   get:
 *     summary: Récupère une tâche spécifique (membres uniquement)
 *     tags: [Tâches]
 *     responses:
 *       200:
 *         description: Tâche avec ses membres assignés et ses commentaires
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
 *                         task:
 *                           type: object
 *                           $ref: '#/components/schemas/Task'
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/ProjectOrTaskNotFound' }
 */
router.get("/:taskId", getTask);

// TODO (étudiant) : documenter ces routes (annotations @openapi, voir les autres fichiers de routes)
router.post("/", createTask);
router.put("/:taskId", updateTask);
router.delete("/:taskId", deleteTask);

router.use("/:taskId/comments", commentRoutes);

export default router;
