import { taskRepository } from '../repositories/task.repository';
import { NotFoundError } from '../utils/errors';
import { PAGINATION_DEFAULTS } from '../config/constants';
import { notificationService } from './notification.service';

export const taskService = {
  getAll: async (householdId: string, page = 1, limit = PAGINATION_DEFAULTS.LIMIT) => {
    const skip = (page - 1) * limit;
    const [tasks, total] = await Promise.all([
      taskRepository.findAll(householdId, skip, limit),
      taskRepository.count(householdId),
    ]);
    return { tasks, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  getById: async (id: string, householdId: string) => {
    const task = await taskRepository.findById(id, householdId);
    if (!task) throw new NotFoundError('Task');
    return task;
  },

  create: async (householdId: string, data: {
    title: string;
    description?: string;
    dueDate?: string;
    assignedToId?: string;
  }) => {
    const task = await taskRepository.create({
      householdId,
      title: data.title,
      description: data.description,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      assignedToId: data.assignedToId,
    });

    if (data.assignedToId) {
      await notificationService.notifyUser(
        householdId, data.assignedToId, 'TASK_ASSIGNED',
        `New Task: ${data.title}`,
        data.description ?? undefined,
        { screen: 'Tasks', params: { taskId: task.id } },
      );
    } else {
      await notificationService.notifyHousehold(
        householdId, 'TASK_ASSIGNED',
        `New Task: ${data.title}`,
        data.description ?? undefined,
        { screen: 'Tasks', params: { taskId: task.id } },
      );
    }

    return task;
  },

  update: async (id: string, householdId: string, data: Record<string, unknown>) => {
    const task = await taskRepository.findById(id, householdId);
    if (!task) throw new NotFoundError('Task');
    if (data.dueDate) data.dueDate = new Date(data.dueDate as string);

    const updated = await taskRepository.update(id, data);

    if (data.status === 'DONE') {
      if (task.assignedToId) {
        await notificationService.notifyUser(
          householdId, task.assignedToId, 'TASK_COMPLETED',
          `Task Completed: ${task.title}`,
          undefined,
          { screen: 'Tasks', params: { taskId: id } },
        );
      }
    }

    return updated;
  },

  delete: async (id: string, householdId: string) => {
    const task = await taskRepository.findById(id, householdId);
    if (!task) throw new NotFoundError('Task');
    return taskRepository.delete(id);
  },
};
