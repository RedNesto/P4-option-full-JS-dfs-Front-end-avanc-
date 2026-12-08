import prisma from "../lib/prisma.js";
import { taskInclude } from "../utils/selects.js";
import { sendError, sendServerError, sendSuccess, sendValidationError } from "../utils/response.js";
import { validateCreateTaskData, validateUpdateTaskData } from "../utils/validation.js";
import { canManageTasks, getProjectAccess, hasProjectAccess } from "../utils/permissions.js";

/*
 * Toutes les routes de ce contrôleur passent par authenticateToken puis
 * requireProjectAccess : req.user et req.projectAccess sont donc toujours définis
 * et l'utilisateur est membre du projet :id.
 *
 * Règles métier à respecter : voir le README (section "Droits d'accès").
 */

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
 */
export const updateTask = async (req, res) => {
  if (!canManageTasks(req.projectAccess)) {
    sendError(res, "Vous n'avez pas les permissions de modifier les tâches de ce projet", "FORBIDDEN", 403);
    return;
  }

  const projectId = req.params.id;
  const taskId = req.params.taskId;

  const { title, description, status, priority, dueDate, assigneeIds } = req.body;
  const errors = validateUpdateTaskData({ title, description, status, priority, dueDate, assigneeIds });
  if (errors.length > 0) {
    sendValidationError(res, "Données de mise à jour invalides", errors);
    return;
  }

  const taskExists = await prisma.task.count({
    where: { projectId, id: taskId },
  });
  if (!taskExists) {
    sendError(res, "Tâche non trouvée", "TASK_NOT_FOUND", 404);
    return;
  }

  const data = {};
  if (title !== undefined) data.title = title.trim();
  if (description !== undefined) data.description = description.trim();
  if (status !== undefined) data.status = status;
  if (priority !== undefined) data.priority = priority;
  if (dueDate !== undefined) data.dueDate = dueDate;
  if (assigneeIds !== undefined) {
    // On cherche seulement à créer et retirer les membres assignés qui ont été modifiés afin de préserver
    //  leur assignedAt, et d'autres valeurs qui pourraient être ajoutées dans le futur.
    const currentAssigneeIds = (await prisma.taskAssignee.findMany({
      where: { taskId },
      select: { userId: true }
    })).map(assignee => assignee.userId);

    const assigneeIdsToAdd = [];

    for (let assigneeId of assigneeIds) {
      const access = await getProjectAccess(assigneeId, projectId);
      if (!hasProjectAccess(access)) {
        sendError(res, "Un utilisateur assigné n'est pas membre du projet", "INVALID_ASSIGNEES", 400);
        return;
      }

      if (!currentAssigneeIds.includes(assigneeId)) {
        assigneeIdsToAdd.push(assigneeId);
      }
    }

    const assigneeIdsToRemove = [];
    for (let currentAssigneeId of currentAssigneeIds) {
      if (!assigneeIds.includes(currentAssigneeId)) {
        assigneeIdsToRemove.push(currentAssigneeId);
      }
    }

    data.assignees = {
      deleteMany: { userId: { in: assigneeIdsToRemove } },
      create: assigneeIdsToAdd.map(assigneeId => ({ userId: assigneeId })),
    };
  }

  const task = await prisma.task.update({
    where: { projectId, id: taskId },
    data,
    include: taskInclude,
  });

  sendSuccess(res, "Tâche mise à jour avec succès", { task }, 200);
};

/**
 * DELETE /projects/:id/tasks/:taskId
 */
export const deleteTask = async (req, res) => {
  if (!canManageTasks(req.projectAccess)) {
    sendError(res, "Vous n'avez pas les permissions de modifier les tâches de ce projet", "FORBIDDEN", 403);
    return;
  }

  const projectId = req.params.id;
  const taskId = req.params.taskId;

  const taskExists = await prisma.task.count({
    where: { projectId, id: taskId },
  });
  if (!taskExists) {
    sendError(res, "Tâche non trouvée", "TASK_NOT_FOUND", 404);
    return;
  }

  const task = await prisma.task.delete({
    where: { id: taskId },
  });
  if (!task) {
    sendServerError(res);
    return;
  }

  sendSuccess(res, "La tâche a été supprimée avec succès");
};
