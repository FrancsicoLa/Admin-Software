import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-educontrol';
const secretKey = new TextEncoder().encode(JWT_SECRET);

export default async function StudentSchedulePage() {
  const cookieStore = await cookies();
  const session = cookieStore.get('session')?.value;
  if (!session) return null;
  const { payload } = await jwtVerify(session, secretKey);
  const userId = payload.id as string;

  const student = await prisma.student.findUnique({
    where: { userId },
    include: {
      groups: {
        include: { subject: true, teacher: true }
      }
    }
  });

  if (!student) return null;

  return (
    <div>
      <div className="header">
        <h1>Mi Horario</h1>
        <p className="text-muted">Horario de clases asignado</p>
      </div>

      <div className="card">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
              <th style={{ padding: '0.5rem' }}>Día/Hora</th>
              <th style={{ padding: '0.5rem' }}>Materia</th>
              <th style={{ padding: '0.5rem' }}>Grupo</th>
              <th style={{ padding: '0.5rem' }}>Profesor</th>
            </tr>
          </thead>
          <tbody>
            {student.groups.map(g => (
              <tr key={g.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '0.5rem', fontWeight: '500' }}>{g.schedule}</td>
                <td style={{ padding: '0.5rem' }}>{g.subject.name}</td>
                <td style={{ padding: '0.5rem' }}>{g.name}</td>
                <td style={{ padding: '0.5rem' }}>{g.teacher?.name || 'Por asignar'}</td>
              </tr>
            ))}
            {student.groups.length === 0 && (
              <tr>
                <td colSpan={4} style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No estás inscrito en ningún grupo aún.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
