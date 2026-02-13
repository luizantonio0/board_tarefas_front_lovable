// ===== Enums =====
export type TaskStatus = 'CREATED' | 'STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type UserRole = 'ADMIN' | 'USER_MANAGER' | 'USER_EMPLOYEE';

// ===== Response DTOs =====
export interface UserSimpleResponseDTO {
  id: string;
  name: string;
}

export interface UserResponseDTO {
  id: string;
  name: string;
  email: string;
  login: string;
  role: UserRole;
}

export interface ChangeMadeByUser {
  userId: string;
  date: string;
}

export interface BlockedTaskResponseDTO {
  id: string;
  reasonBlocked: string;
  reasonUnblocked: string;
  userBlocked: ChangeMadeByUser;
  userUnblocked: ChangeMadeByUser;
  blocked: boolean;
}

export interface TaskResponseDTO {
  id: string;
  name: string;
  description: string;
  creator: UserSimpleResponseDTO;
  manager: UserSimpleResponseDTO;
  completedBy: string | null;
  status: TaskStatus;
  completed: boolean;
  cancelled: boolean;
  IsBlocked: boolean;
  taskColumn: string | null;
  taskBoard: string;
  enteredCurrentColumnAt: string | null;
  blocked: BlockedTaskResponseDTO[];
  createdAt: string;
  completionDate: string | null;
  completedDate: string | null;
  startDate: string | null;
}

export interface TaskColumnResponseDTO {
  id: string;
  title: string;
  description: string;
  author: UserSimpleResponseDTO;
  taskBoard: string;
  tasks: TaskResponseDTO[];
}

export interface TaskBoardResponseDTO {
  id: string;
  title: string;
  description: string;
  author: UserSimpleResponseDTO;
  taskColumns: TaskColumnResponseDTO[];
}

// ===== Creation DTOs =====
export interface TaskCreationDTO {
  title: string;
  description: string;
  creator: string;
  manager: string;
  taskBoard: string;
  taskColumn?: string;
}

export interface TaskBoardCreationDTO {
  title: string;
  description: string;
  author: string;
}

export interface TaskColumnCreationDTO {
  title: string;
  description: string;
  author: string;
  taskBoard: string;
}

export interface ChangeColumnDTO {
  taskId: string;
  taskColumnId: string;
}

export interface BlockedTaskCreationDTO {
  taskId: string;
  userId: string;
  reasonBlocked: string;
}

// ===== Auth DTOs =====
export interface LoginDTO {
  login: string;
  password: string;
}

export interface RegisterDTO {
  name: string;
  email: string;
  login: string;
  password: string;
  role?: UserRole;
}

export interface AuthResponseDTO {
  token: string;
  user: UserResponseDTO;
}

// ===== Update DTOs =====
export interface TaskUpdateDTO {
  id: string;
  name?: string;
  description?: string;
  manager?: string;
  status?: TaskStatus;
}

export interface TaskBoardUpdateDTO {
  id: string;
  title?: string;
  description?: string;
}

export interface TaskColumnUpdateDTO {
  id: string;
  title?: string;
  description?: string;
}
