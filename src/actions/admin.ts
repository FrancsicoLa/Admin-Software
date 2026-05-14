'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function deleteUserAction(userId: string, path: string) {
  try {
    await prisma.user.delete({ where: { id: userId } });
    revalidatePath(path);
    return { success: true };
  } catch (e) {
    console.error(e);
    return { error: 'Error al eliminar usuario' };
  }
}

export async function toggleUserStatusAction(userId: string, currentStatus: string, path: string) {
  try {
    const newStatus = currentStatus === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    await prisma.user.update({
      where: { id: userId },
      data: { status: newStatus }
    });
    revalidatePath(path);
    return { success: true };
  } catch (e) {
    console.error(e);
    return { error: 'Error al cambiar estado' };
  }
}

export async function enrollStudentAction(formData: FormData) {
  const studentId = formData.get('studentId') as string;
  const groupId = formData.get('groupId') as string;
  
  if (!studentId || !groupId) return { error: 'Faltan datos' };

  try {
    await prisma.group.update({
      where: { id: groupId },
      data: {
        students: {
          connect: { id: studentId }
        }
      }
    });
    revalidatePath('/admin/groups');
    return { success: true };
  } catch (e) {
    console.error(e);
    return { error: 'Error al inscribir alumno' };
  }
}

export async function removeStudentFromGroupAction(studentId: string, groupId: string) {
  try {
    await prisma.group.update({
      where: { id: groupId },
      data: {
        students: {
          disconnect: { id: studentId }
        }
      }
    });
    revalidatePath('/admin/groups');
    return { success: true };
  } catch (e) {
    console.error(e);
    return { error: 'Error al remover alumno' };
  }
}

export async function deleteGroupAction(groupId: string) {
  try {
    await prisma.group.delete({ where: { id: groupId } });
    revalidatePath('/admin/groups');
    return { success: true };
  } catch (e) {
    console.error(e);
    return { error: 'Error al eliminar grupo' };
  }
}
