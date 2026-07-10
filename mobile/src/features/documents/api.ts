import api from '../../services/api';

export interface Document {
  id: string;
  title: string;
  category: string;
  fileUrl: string;
  fileSize: number | null;
  mimeType: string | null;
  uploadedById: string;
  householdId: string;
  createdAt: string;
}

export const documentApi = {
  getAll: () => api.get<Document[]>('/documents').then((r) => r.data),

  create: (data: { title: string; category: string }) =>
    api.post<Document>('/documents', data).then((r) => r.data),

  delete: (id: string) =>
    api.delete(`/documents/${id}`).then((r) => r.data),
};
