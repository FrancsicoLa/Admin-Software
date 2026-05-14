'use client';

import { useState } from 'react';
import { toggleAttendanceAction } from '@/actions/attendance';

export default function AttendanceManager({ group, todayStr }: { group: any, todayStr: string }) {
  const [loading, setLoading] = useState(false);

  const handleToggle = async (studentId: string, currentStatus: string | undefined) => {
    setLoading(true);
    await toggleAttendanceAction(studentId, group.id, todayStr, currentStatus);
    setLoading(false);
  };

  return (
    <div style={{ padding: '1rem', background: 'var(--surface-solid)', borderRadius: '8px', border: '1px solid var(--border-color)', marginTop: '1rem' }}>
      <h4 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>Pase de Asistencia (Hoy: {todayStr})</h4>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
            <th style={{ padding: '0.5rem' }}>Alumno</th>
            <th style={{ padding: '0.5rem' }}>Estado</th>
            <th style={{ padding: '0.5rem' }}>Acción</th>
          </tr>
        </thead>
        <tbody>
          {group.students.map((s: any) => {
            const att = s.attendances.find((a: any) => a.date === todayStr);
            const status = att?.status;
            
            return (
              <tr key={s.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '0.5rem' }}>{s.name}</td>
                <td style={{ padding: '0.5rem' }}>
                  {status === 'PRESENT' && <span className="badge badge-active">Presente</span>}
                  {status === 'ABSENT' && <span className="badge badge-blocked">Falta</span>}
                  {!status && <span className="badge" style={{ background: '#e2e8f0', color: '#475569' }}>Sin registro</span>}
                </td>
                <td style={{ padding: '0.5rem' }}>
                  <button 
                    className="btn btn-small" 
                    style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
                    onClick={() => handleToggle(s.id, status)}
                    disabled={loading}
                  >
                    Marcar {status === 'PRESENT' ? 'Falta' : 'Asistencia'}
                  </button>
                </td>
              </tr>
            );
          })}
          {group.students.length === 0 && (
            <tr>
              <td colSpan={3} style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No hay alumnos inscritos.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
