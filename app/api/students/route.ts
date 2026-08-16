import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase-client';
import type { StudentPayload } from '@/lib/types';

export async function GET() {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as StudentPayload;
    
    const { data, error } = await supabase
      .from('students')
      .insert(payload)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function DELETE() {
  const { error } = await supabase.rpc('truncate_students');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: 'All students deleted' });
}
