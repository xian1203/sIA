'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Student } from '@/lib/types';

const schema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Name is required').max(80, 'Name is too long'),
  course: z.string().min(1, 'Course is required').max(60, 'Course is too long'),
  year: z.coerce.number({ invalid_type_error: 'Year is required' }),
});

type FormValues = z.infer<typeof schema>;

interface StudentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student?: Student | null;
  onSubmit: (values: { id?: number; name: string; course: string; year: number }) => Promise<void>;
}

const YEARS = [1, 2, 3, 4, 5];

export function StudentFormDialog({
  open,
  onOpenChange,
  student,
  onSubmit,
}: StudentFormDialogProps) {
  const isEdit = !!student;
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { id: '', name: '', course: '', year: 1 },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        id: student?.id ? String(student.id) : '',
        name: student?.name ?? '',
        course: student?.course ?? '',
        year: student?.year ?? 1,
      });
    }
  }, [open, student, form]);

  async function handleSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      await onSubmit({
        ...values,
        id: values.id && !isNaN(Number(values.id)) ? Number(values.id) : undefined,
      });
      onOpenChange(false);
    } catch {
      // parent surfaces toast
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl">{isEdit ? 'Edit Student' : 'Add Student'}</DialogTitle>
          <DialogDescription className="text-base">
            {isEdit
              ? 'Update the student details below.'
              : 'Enter the details for the new student.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {!isEdit && (
              <FormField
                control={form.control}
                name="id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Student ID (Optional)</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Leave blank to auto-generate" 
                        className="h-10"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">Name</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Jane Doe" 
                      className="h-10"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="course"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">Course</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Computer Science" 
                      className="h-10"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="year"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">Year</FormLabel>
                  <Select
                    onValueChange={(v) => field.onChange(Number(v))}
                    value={String(field.value)}
                  >
                    <FormControl>
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Select year" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {YEARS.map((y) => (
                        <SelectItem key={y} value={String(y)}>
                          Year {y}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={submitting}
                className="h-10 px-4"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={submitting}
                className="h-10 px-4"
              >
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEdit ? 'Save changes' : 'Add student'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
