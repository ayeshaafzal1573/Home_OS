import { taskRepository } from '../repositories/task.repository';
import { NotFoundError } from '../utils/errors';
import { PAGINATION_DEFAULTS } from '../config/constants';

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

  create: (householdId: string, data: {
    title: string;
    description?: string;
    dueDate?: string;
    assignedToId?: string;
  }) =>
    taskRepository.create({
      householdId,
      title: data.title,
      description: data.description,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      assignedToId: data.assignedToId,
    }),

  update: async (id: string, householdId: string, data: Record<string, unknown>) => {
    const task = await taskRepository.findById(id, householdId);
    if (!task) throw new NotFoundError('Task');
    if (data.dueDate) data.dueDate = new Date(data.dueDate as string);
    return taskRepository.update(id, data);
  },

  delete: async (id: string, householdId: string) => {
    const task = await taskRepository.findById(id, householdId);
    if (!task) throw new NotFoundError('Task');
    return taskRepository.delete(id);
  },
};
