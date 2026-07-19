import api from '../../services/api';
import type { ApiResponse } from '../../types';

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
  getAll: () =>
    api.get<ApiResponse<Document[]>>('/documents').then((r) => r.data.data ?? []),

  create: (data: { title: string; category: string; fileUri?: string; fileName?: string }) => {
    if (data.fileUri) {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('category', data.category);
      formData.append('file', {
        uri: data.fileUri,
        type: 'application/octet-stream',
        name: data.fileName || 'document',
      } as any);
      return api.post<ApiResponse<Document>>('/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }).then((r) => r.data.data!);
    }
    return api.post<ApiResponse<Document>>('/documents', {
      title: data.title,
      category: data.category,
    }).then((r) => r.data.data!);
  },

  delete: (id: string) =>
    api.delete(`/documents/${id}`),
};
