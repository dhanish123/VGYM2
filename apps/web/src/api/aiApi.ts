import axiosClient from './axiosClient';

export interface AiChatResponse {
  reply: string;
  model: string;
  quickReplies: Array<{ text: string; action: string }>;
}

export interface AiRecommendationsResponse {
  summary: string;
  workoutPlan: string[];
  recommendedServices: Array<{
    id: string;
    title: string;
    category: string;
    price: number;
  }>;
  recommendedTrainers: Array<{
    id: string;
    name: string;
    specialty: string;
    hourlyRate: number;
  }>;
  model: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const aiApi = {
  async chat(
    message: string,
    history: Array<{ sender: 'user' | 'bot'; text: string }> = []
  ): Promise<AiChatResponse> {
    const res = await axiosClient.post<ApiResponse<AiChatResponse>>('/ai/chat', {
      message,
      history,
    });
    return res.data.data;
  },

  async getRecommendations(payload: {
    score: number;
    goal?: string;
    experienceLevel?: string;
  }): Promise<AiRecommendationsResponse> {
    const res = await axiosClient.post<ApiResponse<AiRecommendationsResponse>>(
      '/ai/recommendations',
      payload
    );
    return res.data.data;
  },
};
