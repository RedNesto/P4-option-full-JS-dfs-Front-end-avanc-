import prisma from "../lib/prisma.js";
import { taskInclude } from "../utils/selects.js";
import { sendError, sendSuccess, sendValidationError } from "../utils/response.js";
import { validateCreateTaskData } from "../utils/validation.js";
import { canManageTasks, getProjectAccess, hasProjectAccess } from "../utils/permissions.js";

/*
 * Toutes les routes de ce contrôleur passent par authenticateToken puis
 * requireProjectAccess : req.user et req.projectAccess sont donc toujours définis
 * et l'utilisateur est membre du projet :id.
 *
 * Règles métier à respecter : voir le README (section "Droits d'accès").
 */

const notImplemented = (res) => {
  sendError(res, "Fonctionnalité à implémenter", "NOT_IMPLEMENTED", 501);
};

/** GET /projects/:id/tasks */
export const getTasks = async (req, res) => {
  const tasks = await prisma.task.findMany({
    where: { projectId: req.params.id },
    include: taskInclude,
    // Les plus urgentes en premier
    orderBy: [{ priority: "desc" }, { dueDate: "asc" }],
  });

  sendSuccess(res, "Tâches récupérées avec succès", { tasks });
};

/** GET /projects/:id/tasks/:taskId */
export const getTask = async (req, res) => {
  const task = await prisma.task.findUnique({
    where: { projectId: req.params.id, id: req.params.taskId },
    include: taskInclude,
  });

  if (!task) {
    sendError(res, "Tâche non trouvée", "TASK_NOT_FOUND", 404);
    return;
  }

  sendSuccess(res, "Tâche récupérée avec succès", { task });
};

/**
 * POST /projects/:id/tasks
 */
export const createTask = async (req, res) => {
  if (!canManageTasks(req.projectAccess)) {
    sendError(res, "Vous n'avez pas les permissions de modifier les tâches de ce projet", "FORBIDDEN", 403);
    return;
  }

  const creatorId = req.user.id;
  const projectId = req.params.id;

  const { title, description, status, priority, dueDate, assigneeIds } = req.body;
  const errors = validateCreateTaskData({ title, description, status, priority, dueDate, assigneeIds });
  if (errors.length > 0) {
    sendValidationError(res, "Données de création de tâche invalides", errors);
    return;
  }

  for (let assigneeId of assigneeIds) {
    const access = await getProjectAccess(assigneeId, projectId);
    if (!hasProjectAccess(access)) {
      sendError(res, "Un utilisateur assigné n'est pas membre du projet", "INVALID_ASSIGNEES", 400);
      return;
    }
  }

  const task = await prisma.task.create({
    data: {
      title: title.trim(),
      description: description?.trim(),
      status,
      priority,
      dueDate,
      projectId,
      creatorId,
      assignees: {
        create: assigneeIds.map(assigneeId => ({ userId: assigneeId })),
      }
    },
    include: taskInclude,
  });

  sendSuccess(res, "Tâche créée avec succès", { task }, 201);
};

/**
 * PUT /projects/:id/tasks/:taskId  (mise à jour partielle)
 *
 * TODO (étudiant) :
 * - valider le corps de la requête (voir validateUpdateTaskData) ;
 * - répondre 404 TASK_NOT_FOUND si la tâche n'appartient pas au projet :id ;
 * - si assigneeIds est fourni, il remplace la liste des assignations existantes ;
 * - répondre 200 avec { task }.
 */
export const updateTask = async (req, res) => {
  notImplemented(res);
};

/**
 * DELETE /projects/:id/tasks/:taskId
 *
 * TODO (étudiant) :
 * - répondre 404 TASK_NOT_FOUND si la tâche n'appartient pas au projet :id ;
 * - supprimer la tâche (assignations et commentaires sont supprimés en cascade).
 */
export const deleteTask = async (req, res) => {
  notImplemented(res);
};
