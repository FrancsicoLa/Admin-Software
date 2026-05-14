'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcrypt';

export async function createStudentAction(formData: FormData) {
  const name = formData.get('name') as string;
  const username = formData.get('username') as string;
  const enrollmentId = formData.get('enrollmentId') as string;
  const contact = formData.get('contact') as string;
  
  if (!name || !username || !enrollmentId) return { error: 'Faltan datos' };

  const password = await bcrypt.hash('123456', 10);

  try {
    await prisma.user.create({
      data: {
        username,
        password,
        role: 'STUDENT',
        student: {
          create: { name, enrollmentId, contact }
        }
      }
    });
    revalidatePath('/admin/students');
    return { success: true };
  } catch (e) {
    console.error('Error creating student:', e);
    return { error: 'Error al crear alumno' };
  }
}
