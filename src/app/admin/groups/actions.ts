'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function createGroupAction(formData: FormData) {
  const name = formData.get('name') as string;
  const schedule = formData.get('schedule') as string;
  const subjectId = formData.get('subjectId') as string;
  const teacherId = formData.get('teacherId') as string;
  
  if (!name || !schedule || !subjectId) return { error: 'Faltan datos' };

  try {
    await prisma.group.create({
      data: {
        name,
        schedule,
        subjectId,
        teacherId: teacherId || null
      }
    });
    revalidatePath('/admin/groups');
    return { success: true };
  } catch (e) {
    console.error('Error creating group:', e);
    return { error: 'Error al crear grupo' };
  }
}

export async function createSubjectAction(formData: FormData) {
  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  
  if (!name) return { error: 'Faltan datos' };

  try {
    await prisma.subject.create({
      data: { name, description }
    });
    revalidatePath('/admin/groups');
    return { success: true };
  } catch (e) {
    console.error('Error creating subject:', e);
    return { error: 'Error al crear materia' };
  }
}
