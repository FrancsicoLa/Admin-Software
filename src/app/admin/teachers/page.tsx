import { prisma } from '@/lib/prisma';
import TeacherManager from './TeacherManager';

export default async function TeachersPage() {
  const teachers = await prisma.teacher.findMany({
    include: { user: true }
  });

  return (
    <div>
      <div className="header">
        <h1>Gestión de Profesores</h1>
      </div>
      <TeacherManager teachers={teachers} />
    </div>
  );
}
