import { prisma } from '@/lib/prisma';
import StudentManager from './StudentManager';

export default async function StudentsPage() {
  const students = await prisma.student.findMany({
    include: { user: true }
  });

  return (
    <div>
      <div className="header">
        <h1>Gestión de Alumnos</h1>
      </div>
      <StudentManager students={students} />
    </div>
  );
}
