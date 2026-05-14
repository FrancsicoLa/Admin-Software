'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function toggleAttendanceAction(studentId: string, groupId: string, date: string, currentStatus: string | undefined) {
  try {
    const newStatus = currentStatus === 'PRESENT' ? 'ABSENT' : 'PRESENT';
    
    await prisma.attendance.upsert({
      where: {
        studentId_groupId_date: { studentId, groupId, date }
      },
      update: { status: newStatus },
      create: { studentId, groupId, date, status: newStatus }
    });

    revalidatePath('/teacher/groups');
    return { success: true, status: newStatus };
  } catch (e) {
    console.error('Error toggling attendance:', e);
    return { error: 'Error al actualizar asistencia' };
  }
}
