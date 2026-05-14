import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { revalidatePath } from 'next/cache';
import TeacherPdfGenerator from '../TeacherPdfGenerator';
import AttendanceManager from './AttendanceManager';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-educontrol';
const secretKey = new TextEncoder().encode(JWT_SECRET);

async function saveGrade(formData: FormData) {
  'use server';
  const studentId = formData.get('studentId') as string;
  const groupId = formData.get('groupId') as string;
  const value = parseFloat(formData.get('value') as string);
  
  if (!studentId || !groupId || isNaN(value)) return;

  try {
    await prisma.grade.upsert({
      where: {
        studentId_groupId: { studentId, groupId }
      },
      update: { value },
      create: { studentId, groupId, value }
    });
    revalidatePath('/teacher/groups');
  } catch (e) {
    console.error('Error saving grade:', e);
  }
}

export default async function TeacherGroupsPage() {
  const cookieStore = await cookies();
  const session = cookieStore.get('session')?.value;
  if (!session) return null;
  const { payload } = await jwtVerify(session, secretKey);
  const userId = payload.id as string;

  const teacher = await prisma.teacher.findUnique({
    where: { userId },
  });

  if (!teacher) return null;

  const groups = await prisma.group.findMany({
    where: { teacherId: teacher.id },
    include: {
      subject: true,
      students: {
        include: {
          grades: {
            where: { group: { teacherId: teacher.id } } // Solo traer las de este grupo/profesor
          },
          attendances: {
            where: { groupId: { in: await prisma.group.findMany({ where: { teacherId: teacher.id } }).then(g => g.map(x => x.id)) } }
          }
        }
      }
    }
  });

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div>
      <div className="header">
        <h1>Mis Grupos y Calificaciones</h1>
      </div>

      {groups.map(g => (
        <div key={g.id} className="card" style={{ marginBottom: '2rem' }}>
          <div className="flex-between">
            <div>
              <h3>{g.name} - {g.subject.name}</h3>
              <p className="text-muted" style={{ marginBottom: '1rem' }}>Horario: {g.schedule}</p>
            </div>
            <TeacherPdfGenerator group={g} />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            {/* Tabla de Calificaciones */}
            <div>
              <h4 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>Captura de Calificaciones</h4>
          
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                <th style={{ padding: '0.5rem' }}>Matrícula</th>
                <th style={{ padding: '0.5rem' }}>Nombre del Alumno</th>
                <th style={{ padding: '0.5rem' }}>Calificación</th>
                <th style={{ padding: '0.5rem' }}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {g.students.map(s => {
                const currentGrade = s.grades.find(gr => gr.groupId === g.id)?.value || '';
                return (
                  <tr key={s.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '0.5rem' }}>{s.enrollmentId}</td>
                    <td style={{ padding: '0.5rem' }}>{s.name}</td>
                    <td colSpan={2}>
                      <form action={saveGrade} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.5rem 0' }}>
                        <input type="hidden" name="studentId" value={s.id} />
                        <input type="hidden" name="groupId" value={g.id} />
                        <input 
                          type="number" 
                          name="value" 
                          step="0.1" 
                          min="0" 
                          max="10" 
                          className="input-control" 
                          defaultValue={currentGrade} 
                          required 
                          style={{ width: '100px' }}
                        />
                        <button type="submit" className="btn" style={{ padding: '0.5rem 1rem', width: 'auto' }}>
                          Guardar
                        </button>
                      </form>
                    </td>
                  </tr>
                );
              })}
              {g.students.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No hay alumnos en este grupo.</td>
                </tr>
              )}
            </tbody>
          </table>
            </div>
            
            {/* Tabla de Asistencias */}
            <div>
              <AttendanceManager group={g} todayStr={todayStr} />
            </div>
          </div>
        </div>
      ))}

      {groups.length === 0 && (
        <p className="text-muted">No tienes grupos asignados actualmente.</p>
      )}
    </div>
  );
}
