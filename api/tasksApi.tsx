import api from './client';

export interface Task {
  id: number;
  title: string;
  completed: boolean;
  userId: number;
}

export type CreateTaskPayload = Omit<Task, 'id'>;
export type UpdateTaskPayload = Partial<Omit<Task, 'id'>>;

export interface TasksParams {
  _limit?: number;
  _page?: number;
  completed?: boolean;
  userId?: number;
}

export const tasksApi = {
  getAll:  (params?: TasksParams): Promise<Task[]> =>
    api.get('/todos', { params }).then(r => r.data),

  getById: (id: number): Promise<Task> =>
    api.get(`/todos/${id}`).then(r => r.data),

  create:  (task: CreateTaskPayload): Promise<Task> =>
    api.post('/todos', task).then(r => r.data),

  update:  (id: number, data: Task): Promise<Task> =>
    api.put(`/todos/${id}`, data).then(r => r.data),

  patch:   (id: number, data: UpdateTaskPayload): Promise<Task> =>
    api.patch(`/todos/${id}`, data).then(r => r.data),

  remove:  (id: number): Promise<void> =>
    api.delete(`/todos/${id}`).then(r => r.data),
};