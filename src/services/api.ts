import type {
  LoginDTO, RegisterDTO, AuthResponseDTO,
  TaskBoardCreationDTO, TaskBoardResponseDTO, TaskBoardUpdateDTO,
  TaskColumnCreationDTO, TaskColumnResponseDTO, TaskColumnUpdateDTO,
  TaskCreationDTO, TaskResponseDTO, TaskUpdateDTO,
  ChangeColumnDTO, BlockedTaskCreationDTO,
  UserResponseDTO,
} from '@/types/api';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

    if (!res.ok) {
      const errorBody = await res.text().catch(() => '');
      throw new Error(errorBody || `HTTP ${res.status}`);
    }

    if (res.status === 204) return undefined as T;
    const text = await res.text();
    return text ? JSON.parse(text) : undefined as T;
  }

  // ===== Auth =====
  async login(data: LoginDTO): Promise<AuthResponseDTO> {
    return this.request('/auth/login', { method: 'POST', body: JSON.stringify(data) });
  }

  async register(data: RegisterDTO): Promise<AuthResponseDTO> {
    return this.request('/auth/logon', { method: 'POST', body: JSON.stringify(data) });
  }

  // ===== User =====
  async getUser(id: string): Promise<UserResponseDTO> {
    return this.request(`/user/${id}`);
  }

  async getUserByLogin(login: string): Promise<UserResponseDTO> {
    return this.request(`/user/login/${login}`);
  }

  // ===== Task Board =====
  async createBoard(data: TaskBoardCreationDTO): Promise<TaskBoardResponseDTO> {
    return this.request('/task/board', { method: 'POST', body: JSON.stringify(data) });
  }

  async getBoard(id: string): Promise<TaskBoardResponseDTO> {
    return this.request(`/task/board/${id}`);
  }

  async updateBoard(data: TaskBoardUpdateDTO): Promise<TaskBoardResponseDTO> {
    return this.request('/task/board', { method: 'PATCH', body: JSON.stringify(data) });
  }

  async deleteBoard(id: string): Promise<void> {
    return this.request(`/task/board/${id}`, { method: 'DELETE' });
  }

  // ===== Task Column =====
  async createColumn(data: TaskColumnCreationDTO): Promise<TaskColumnResponseDTO> {
    return this.request('/task/column', { method: 'POST', body: JSON.stringify(data) });
  }

  async getColumn(id: string): Promise<TaskColumnResponseDTO> {
    return this.request(`/task/column/${id}`);
  }

  async updateColumn(data: TaskColumnUpdateDTO): Promise<TaskColumnResponseDTO> {
    return this.request('/task/column', { method: 'PATCH', body: JSON.stringify(data) });
  }

  async deleteColumn(id: string): Promise<void> {
    return this.request(`/task/column/${id}`, { method: 'DELETE' });
  }

  // ===== Task =====
  async createTask(data: TaskCreationDTO): Promise<TaskResponseDTO> {
    return this.request('/task', { method: 'POST', body: JSON.stringify(data) });
  }

  async getTask(id: string): Promise<TaskResponseDTO> {
    return this.request(`/task/${id}`);
  }

  async updateTask(data: TaskUpdateDTO): Promise<TaskResponseDTO> {
    return this.request('/task', { method: 'PATCH', body: JSON.stringify(data) });
  }

  async deleteTask(id: string): Promise<void> {
    return this.request(`/task/${id}`, { method: 'DELETE' });
  }

  async changeTaskColumn(data: ChangeColumnDTO): Promise<TaskResponseDTO> {
    return this.request('/task/changeColumn', { method: 'PATCH', body: JSON.stringify(data) });
  }

  async blockTask(data: BlockedTaskCreationDTO): Promise<void> {
    return this.request('/task/block', { method: 'PATCH', body: JSON.stringify(data) });
  }

  async unblockTask(data: { taskId: string; userId: string; reasonUnblocked: string }): Promise<void> {
    return this.request('/task/unblock', { method: 'PATCH', body: JSON.stringify(data) });
  }
}

export const api = new ApiClient();
