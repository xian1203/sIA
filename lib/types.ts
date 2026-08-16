export interface Student {
  id: number;
  name: string;
  course: string;
  year: number;
}

export type StudentInput = {
  name: string;
  course: string;
  year: number;
};

export type StudentPayload = Omit<Student, 'id'> & { id?: number };
