import { prisma } from '@/lib/prisma';
import GroupManager from './GroupManager';

export default async function GroupsPage() {
  const groups = await prisma.group.findMany({
    include: { 
      subject: true, 
      teacher: true, 
      _count: { select: { students: true } },
      students: true // Needed to know who is already enrolled
    }
  });

  const subjects = await prisma.subject.findMany();
  const teachers = await prisma.teacher.findMany();
  const allStudents = await prisma.student.findMany();

  return (
    <div>
      <div className="header">
        <h1>Gestión de Grupos y Materias</h1>
      </div>
      <GroupManager 
        groups={groups} 
        subjects={subjects} 
        teachers={teachers} 
        allStudents={allStudents} 
      />
    </div>
  );
}
