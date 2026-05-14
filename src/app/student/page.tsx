import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import StudentPdfGenerator from './StudentPdfGenerator';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-educontrol';
const secretKey = new TextEncoder().encode(JWT_SECRET);

export default async function StudentGradesPage() {
  const cookieStore = await cookies();
  const session = cookieStore.get('session')?.value;
  if (!session) return null;
  const { payload } = await jwtVerify(session, secretKey);
  const userId = payload.id as string;

  const student = await prisma.student.findUnique({
    where: { userId },
    include: {
      attendances: true,
      grades: {
        include: {
          group: {
            include: { subject: true, teacher: true }
          }
        }
      }
    }
  });

  if (!student) return null;

  return (
    <div>
      <div className="header flex-between">
        <div>
          <h1>Bienvenido, {student.name}</h1>
          <p className="text-muted">Mis Calificaciones</p>
        </div>
        <StudentPdfGenerator student={student} />
      </div>

      <div className="card">
        <h3>Boleta de Calificaciones</h3>
        <table style={{ width: '100%', marginTop: '1rem', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
              <th style={{ padding: '0.5rem' }}>Materia</th>
              <th style={{ padding: '0.5rem' }}>Profesor</th>
              <th style={{ padding: '0.5rem' }}>Asistencias / Faltas</th>
              <th style={{ padding: '0.5rem' }}>Calificación Final</th>
            </tr>
          </thead>
          <tbody>
            {student.grades.map(g => {
              const groupAttendances = student.attendances.filter(a => a.groupId === g.groupId);
              const presents = groupAttendances.filter(a => a.status === 'PRESENT').length;
              const absents = groupAttendances.filter(a => a.status === 'ABSENT').length;
              
              return (
                <tr key={g.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '0.5rem' }}>{g.group.subject.name}</td>
                  <td style={{ padding: '0.5rem' }}>{g.group.teacher?.name || 'N/A'}</td>
                  <td style={{ padding: '0.5rem' }}>
                    <span className="badge badge-active" style={{ marginRight: '0.5rem' }}>{presents}</span>
                    <span className="badge badge-blocked">{absents}</span>
                  </td>
                  <td style={{ padding: '0.5rem', fontWeight: 'bold', color: g.value >= 6 ? 'var(--secondary-color)' : 'var(--error)' }}>
                    {g.value}
                  </td>
                </tr>
              );
            })}
            {student.grades.length === 0 && (
              <tr>
                <td colSpan={4} style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>Aún no tienes calificaciones registradas.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
