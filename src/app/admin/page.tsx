import { prisma } from '@/lib/prisma';

export default async function AdminDashboard() {
  const studentsCount = await prisma.student.count();
  const teachersCount = await prisma.teacher.count();
  const groupsCount = await prisma.group.count();

  return (
    <div>
      <div className="header">
        <h1>Dashboard Administrador</h1>
        <p className="text-muted">Resumen del sistema EduControl</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>Total Alumnos</h2>
          <p style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{studentsCount}</p>
        </div>
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>Total Profesores</h2>
          <p style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{teachersCount}</p>
        </div>
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>Total Grupos</h2>
          <p style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{groupsCount}</p>
        </div>
      </div>
    </div>
  );
}
