import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-educontrol';
const secretKey = new TextEncoder().encode(JWT_SECRET);

export default async function TeacherDashboard() {
  const cookieStore = await cookies();
  const session = cookieStore.get('session')?.value;
  
  if (!session) return null;
  const { payload } = await jwtVerify(session, secretKey);
  const userId = payload.id as string;

  const teacher = await prisma.teacher.findUnique({
    where: { userId },
    include: { groups: true }
  });

  return (
    <div>
      <div className="header">
        <h1>Bienvenido, {teacher?.name}</h1>
        <p className="text-muted">Panel de Profesor</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>Materia Principal</h2>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{teacher?.subject}</p>
        </div>
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>Grupos Asignados</h2>
          <p style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{teacher?.groups.length}</p>
        </div>
      </div>
    </div>
  );
}
