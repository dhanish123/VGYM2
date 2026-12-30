import axiosClient from './axiosClient';

export interface UploadedFileDTO {
  id: string;
  originalName: string;
  s3Key: string;
  s3Url: string;
  mimeType: string;
  sizeBytes: number;
  purpose: string;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const uploadsApi = {
  async upload(
    file: File,
    purpose: 'PROFILE' | 'DOCUMENT' | 'SERVICE_IMAGE' = 'DOCUMENT',
    onProgress?: (percent: number) => void
  ): Promise<UploadedFileDTO> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('purpose', purpose);

    const res = await axiosClient.post<ApiResponse<UploadedFileDTO>>('/uploads', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (event) => {
        if (event.total && onProgress) {
          onProgress(Math.round((event.loaded * 100) / event.total));
        }
      },
    });
    return res.data.data;
  },

  async listMy(): Promise<UploadedFileDTO[]> {
    const res = await axiosClient.get<ApiResponse<UploadedFileDTO[]>>('/uploads/my');
    return res.data.data;
  },

  async remove(id: string): Promise<void> {
    await axiosClient.delete(`/uploads/${id}`);
  },
};
