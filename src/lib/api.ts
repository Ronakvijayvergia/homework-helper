import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

interface User {
  id: string;
  email: string;
  name: string | null;
}

interface AuthResponse {
  token: string;
  user: User;
}

interface HomeworkSolution {
  id: string;
  userId: string;
  originalImageUrl: string;
  solvedImageUrl: string | null;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  errorMessage: string | null;
  createdAt: string;
  completedAt: string | null;
}

class ApiClient {
  private token: string | null = null;

  async init() {
    this.token = await AsyncStorage.getItem('auth_token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      AsyncStorage.setItem('auth_token', token);
    } else {
      AsyncStorage.removeItem('auth_token');
    }
  }

  getToken() {
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? 'Request failed');
    }

    return data as T;
  }

  // Auth
  async signup(email: string, password: string, name?: string): Promise<AuthResponse> {
    const result = await this.request<AuthResponse>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
    this.setToken(result.token);
    return result;
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const result = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(result.token);
    return result;
  }

  async logout() {
    this.setToken(null);
  }

  async getMe(): Promise<User> {
    return this.request<User>('/api/me');
  }

  // Homework
  async getHomeworkHistory(): Promise<HomeworkSolution[]> {
    return this.request<HomeworkSolution[]>('/api/homework');
  }

  async getHomework(id: string): Promise<HomeworkSolution> {
    return this.request<HomeworkSolution>(`/api/homework/${id}`);
  }

  async solveHomework(imageBase64: string, mimeType = 'image/jpeg'): Promise<HomeworkSolution> {
    return this.request<HomeworkSolution>('/api/homework/solve', {
      method: 'POST',
      body: JSON.stringify({ imageBase64, mimeType }),
    });
  }

  async deleteHomework(id: string): Promise<void> {
    await this.request(`/api/homework/${id}`, { method: 'DELETE' });
  }
}

export const api = new ApiClient();
export type { User, AuthResponse, HomeworkSolution };
