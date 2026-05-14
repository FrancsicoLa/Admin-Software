'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcrypt';

export async function createTeacherAction(formData: FormData) {
  const name = formData.get('name') as string;
  const username = formData.get('username') as string;
  const subject = formData.get('subject') as string;
  const contact = formData.get('contact') as string;
  
  if (!name || !username || !subject) return { error: 'Faltan datos' };

  const password = await bcrypt.hash('123456', 10);

  try {
    await prisma.user.create({
      data: {
        username,
        password,
        role: 'TEACHER',
        teacher: {
          create: { name, subject, contact }
        }
      }
    });
    revalidatePath('/admin/teachers');
    return { success: true };
  } catch (e) {
    console.error('Error creating teacher:', e);
    return { error: 'Error al crear profesor' };
  }
}
