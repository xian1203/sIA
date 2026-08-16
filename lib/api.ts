import type { Student, StudentPayload } from './types';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = 'An error occurred';
    try {
      const errorData = await res.json();
      message = errorData.error || message;
    } catch {
      // ignore JSON parse error for error responses
    }
    throw new ApiError(message, res.status);
  }
  return res.json();
}

export async function getStudents(): Promise<Student[]> {
  const res = await fetch('/api/students');
  return handleResponse<Student[]>(res);
}

export async function getStudent(id: number): Promise<Student> {
  const res = await fetch(`/api/students/${id}`);
  return handleResponse<Student>(res);
}

export async function createStudent(payload: StudentPayload): Promise<Student> {
  const res = await fetch('/api/students', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<Student>(res);
}

export async function updateStudent(
  id: number,
  payload: StudentPayload
): Promise<Student> {
  const res = await fetch(`/api/students/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<Student>(res);
}

export async function deleteStudent(id: number): Promise<{ message: string }> {
  const res = await fetch(`/api/students/${id}`, {
    method: 'DELETE',
  });
  return handleResponse<{ message: string }>(res);
}

export async function deleteAllStudents(): Promise<{ message: string }> {
  const res = await fetch('/api/students', {
    method: 'DELETE',
  });
  return handleResponse<{ message: string }>(res);
}
