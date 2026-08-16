'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, GraduationCap, Hash, Pencil, Trash2, User } from 'lucide-react';
import { toast } from 'sonner';
import Lightning from '@/components/lightning/Lightning';
import { ThemeToggle } from '@/components/theme-toggle';
import { useTheme } from 'next-themes';
import ProfileCard from '@/components/ProfileCard';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StudentFormDialog } from '@/components/students/student-form-dialog';
import { DeleteStudentDialog } from '@/components/students/delete-student-dialog';
import { ApiError, deleteStudent, getStudent, updateStudent } from '@/lib/api';
import type { Student } from '@/lib/types';

type Status = 'loading' | 'idle' | 'error';

export default function StudentDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const router = useRouter();
  const { theme } = useTheme();

  const [student, setStudent] = useState<Student | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [errorMsg, setErrorMsg] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getStudent(id);
      setStudent(data);
      setStatus('idle');
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'Something went wrong.';
      setErrorMsg(msg);
      setStatus('error');
    }
  }, [id]);

  useEffect(() => {
    if (Number.isNaN(id)) {
      setStatus('error');
      setErrorMsg('Invalid student ID.');
      return;
    }
    load();
  }, [id, load]);

  async function handleSubmit(values: {
    name: string;
    course: string;
    year: number;
  }) {
    if (!student) return;
    try {
      const updated = await updateStudent(student.id, values);
      setStudent(updated);
      toast.success('Student updated', { description: updated.name });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Something went wrong.';
      toast.error('Could not update student', { description: msg });
      throw err;
    }
  }

  async function handleDelete() {
    if (!student) return;
    try {
      await deleteStudent(student.id);
      toast.success('Student deleted', { description: student.name });
      router.push('/');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Something went wrong.';
      toast.error('Could not delete student', { description: msg });
      throw err;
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
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-5 sm:px-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push('/')}
            className="text-foreground"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="sr-only">Back</span>
          </Button>
          <h1 className="text-lg font-semibold text-foreground">Student Details</h1>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-4xl px-4 py-8 sm:px-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {status === 'loading' && <DetailSkeleton />}

        {status === 'error' && (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg border bg-card px-6 py-16 text-center">
            <p className="font-medium text-destructive">
              Couldn&apos;t load this student
            </p>
            <p className="max-w-md text-sm text-muted-foreground">{errorMsg}</p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={load} className="text-foreground">
                Try again
              </Button>
              <Button variant="outline" onClick={() => router.push('/')} className="text-foreground">
                Back to list
              </Button>
            </div>
          </div>
        )}

        {status === 'idle' && student && (
          <div className="flex flex-col items-center gap-8">
            <ProfileCard
              name={student.name}
              title={student.course}
              handle={`student${student.id}`}
              status={`Year ${student.year}`}
              contactText="Edit Profile"
              avatarUrl="/anime-avatar.png"
              showUserInfo={true}
              enableTilt={true}
              enableMobileTilt={false}
              onContactClick={() => setFormOpen(true)}
              behindGlowEnabled={true}
            />

            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => setFormOpen(true)}
                className="bg-card/80 backdrop-blur-xl border border-white/10 text-foreground shadow-xl transition-all duration-300 hover:shadow-primary/10"
              >
                <Pencil className="mr-2 h-4 w-4" />
                Edit Student
              </Button>
              <Button
                variant="destructive"
                onClick={() => setDeleteOpen(true)}
                className="shadow-xl transition-all duration-300"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Student
              </Button>
            </div>
          </div>
        )}
      </section>

      <StudentFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        student={student}
        onSubmit={handleSubmit}
      />

      <DeleteStudentDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        student={student}
        onConfirm={handleDelete}
      />
    </main>
  );
}

function InfoRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-3">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className="text-sm font-medium text-foreground">{children}</div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <Card>
      <CardHeader className="gap-4">
        <div className="flex items-center gap-4">
          <Skeleton className="h-14 w-14 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </CardContent>
    </Card>
  );
}
