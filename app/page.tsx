'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, MoreHorizontal, Pencil, Plus, Trash2, Users, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import Lightning from '@/components/lightning/Lightning';
import { ThemeToggle } from '@/components/theme-toggle';
import { useTheme } from 'next-themes';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { StudentFormDialog } from '@/components/students/student-form-dialog';
import { DeleteStudentDialog } from '@/components/students/delete-student-dialog';
import {
  ApiError,
  createStudent,
  deleteStudent,
  deleteAllStudents,
  getStudents,
  updateStudent,
} from '@/lib/api';
import type { Student } from '@/lib/types';

type Status = 'loading' | 'idle' | 'error';

export default function HomePage() {
  const router = useRouter();
  const { theme } = useTheme();
  const [students, setStudents] = useState<Student[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [errorMsg, setErrorMsg] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState<Student | null>(null);
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);
  const [deletingAll, setDeletingAll] = useState(false);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getStudents();
      setStudents(data);
      setStatus('idle');
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'Something went wrong.';
      setErrorMsg(msg);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openAdd() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(student: Student) {
    setEditing(student);
    setFormOpen(true);
  }

  async function handleSubmit(values: {
    id?: number;
    name: string;
    course: string;
    year: number;
  }) {
    try {
      if (editing) {
        const updated = await updateStudent(editing.id, values);
        setStudents((prev) =>
          prev.map((s) => (s.id === updated.id ? updated : s))
        );
        toast.success('Student updated', { description: updated.name });
      } else {
        const created = await createStudent(values);
        setStudents((prev) => [...prev, created]);
        toast.success('Student added', { description: created.name });
      }
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Something went wrong.';
      toast.error(editing ? 'Could not update student' : 'Could not add student', {
        description: msg,
      });
      throw err;
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deleteStudent(deleting.id);
      setStudents((prev) => prev.filter((s) => s.id !== deleting.id));
      toast.success('Student deleted', { description: deleting.name });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Something went wrong.';
      toast.error('Could not delete student', { description: msg });
      throw err;
    }
  }

  async function handleDeleteAll() {
    setDeletingAll(true);
    try {
      await deleteAllStudents();
      setStudents([]);
      toast.success('All students deleted', { description: 'The database has been cleared and IDs reset to 1.' });
      setDeleteAllOpen(false);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Something went wrong.';
      toast.error('Could not delete all students', { description: msg });
    } finally {
      setDeletingAll(false);
    }
  }

  return (
    <main className="relative z-10 min-h-screen bg-background text-foreground">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Lightning
          hue={theme === 'dark' ? 221 : 240}
          speed={0.6}
          intensity={theme === 'dark' ? 0.8 : 0.5}
          size={1.2}
        />
      </div>
      <header className="sticky top-0 z-50 border-b bg-background/70 backdrop-blur-xl shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold leading-tight text-foreground">
                Student Management
              </h1>
              <p className="text-sm text-muted-foreground">
                Manage your student records
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="destructive" onClick={() => setDeleteAllOpen(true)} disabled={students.length === 0} className="shadow-sm">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete All
            </Button>
            <Button onClick={openAdd} className="text-foreground shadow-sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Student
            </Button>
          </div>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="overflow-hidden rounded-xl border bg-card/80 backdrop-blur-xl shadow-2xl transition-all duration-500 hover:shadow-primary/5 hover:border-primary/20">
          <div className="border-b px-5 py-4">
            <h2 className="font-semibold text-foreground">All Students</h2>
            <p className="text-sm text-muted-foreground">
              {status === 'idle'
                ? `${students.length} ${students.length === 1 ? 'record' : 'records'}`
                : 'Loading records…'}
            </p>
          </div>

          {status === 'loading' && <LoadingTable />}

          {status === 'error' && (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <p className="font-medium text-destructive">
                Couldn&apos;t load students
              </p>
              <p className="max-w-md text-sm text-muted-foreground">
                {errorMsg}
              </p>
              <Button variant="outline" onClick={load} className="text-foreground">
                Try again
              </Button>
            </div>
          )}

          {status === 'idle' && students.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-4 px-6 py-20 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-foreground">No students yet</h3>
                <p className="max-w-sm text-sm text-muted-foreground">
                  Click the "Add Student" button in the header to get started with managing your records.
                </p>
              </div>
            </div>
          )}

          {status === 'idle' && students.length > 0 && (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead className="w-24">Year</TableHead>
                    <TableHead className="w-16 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-mono text-muted-foreground">
                        {s.id}
                      </TableCell>
                      <TableCell className="font-medium text-foreground">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8 border border-white/10">
                            <AvatarImage src="/anime-avatar.png" alt={s.name} className="object-cover" />
                            <AvatarFallback>{s.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <span>{s.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{s.course}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">Year {s.year}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Open actions</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem
                              onClick={() => router.push(`/students/${s.id}`)}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEdit(s)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => setDeleting(s)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </section>

      <StudentFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        student={editing}
        onSubmit={handleSubmit}
      />

      <DeleteStudentDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        student={deleting}
        onConfirm={handleDelete}
      />

      <AlertDialog open={deleteAllOpen} onOpenChange={setDeleteAllOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete all students?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove <span className="font-medium text-foreground">ALL</span> students from the database and reset the ID sequence back to 1. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingAll}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAll}
              disabled={deletingAll}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deletingAll && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}

function LoadingTable() {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Course</TableHead>
            <TableHead className="w-24">Year</TableHead>
            <TableHead className="w-16 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 5 }).map((_, i) => (
            <TableRow key={i}>
              <TableCell>
                <Skeleton className="h-5 w-8" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-40" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-28" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-16" />
              </TableCell>
              <TableCell className="text-right">
                <Skeleton className="ml-auto h-8 w-8 rounded" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
