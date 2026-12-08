import { Router } from "express";
import { getTasks, getTask, createTask, updateTask, deleteTask } from "../controllers/taskController.js";
import commentRoutes from "./commentRoutes.js";
import { ensureTaskValidity } from "../middleware/projectAccess.js";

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
 *   post:
 *     summary: Crée une nouvelle tâche (membres uniquement)
 *     tags: [Tâches]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, status, priority]
 *             properties:
 *               title: { type: string, example: "Développer l'API REST" }
 *               description: { type: string }
 *               status: { type: string, enum: ["TODO", "IN_PROGRESS", "DONE", "CANCELLED"] }
 *               priority: { type: string, enum: ["LOW", "MEDIUM", "HIGH", "URGENT"] }
 *               dueDate: { type: string, format: "date-time" }
 *               assigneeIds: { type: array, items: { type: string } }
 *     responses:
 *       201:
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
 *       400: { $ref: '#/components/responses/InvalidAssigneesOrValidationFailed' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/ProjectNotFound' }
 */
router.get("/", getTasks);
router.post("/", createTask);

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
 *   put:
 *     summary: Mets à jour une tâche (membres uniquement)
 *     tags: [Tâches]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string, example: "Développer l'API REST" }
 *               description: { type: string }
 *               status: { type: string, enum: ["TODO", "IN_PROGRESS", "DONE", "CANCELLED"] }
 *               priority: { type: string, enum: ["LOW", "MEDIUM", "HIGH", "URGENT"] }
 *               dueDate: { type: string, format: "date-time" }
 *               assigneeIds: { type: array, items: { type: string } }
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
 *       400: { $ref: '#/components/responses/InvalidAssigneesOrValidationFailed' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/ProjectOrTaskNotFound' }
 *   delete:
 *     summary: Supprime une tâche (membres uniquement)
 *     tags: [Tâches]
 *     responses:
 *       200:
 *         description: Tâche supprimée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Success' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/ProjectOrTaskNotFound' }
 */
router.get("/:taskId", ensureTaskValidity, getTask);
router.put("/:taskId", ensureTaskValidity, updateTask);
router.delete("/:taskId", ensureTaskValidity, deleteTask);

router.use("/:taskId/comments", ensureTaskValidity, commentRoutes);

export default router;
