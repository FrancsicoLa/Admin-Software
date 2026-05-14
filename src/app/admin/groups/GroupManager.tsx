'use client';

import { useState } from 'react';
import { createGroupAction, createSubjectAction } from './actions';
import { enrollStudentAction, removeStudentFromGroupAction, deleteGroupAction } from '@/actions/admin';

export default function GroupManager({ groups, subjects, teachers, allStudents }: any) {
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Estado para manejar el modal de inscripción
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  const handleCreateSubject = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    await createSubjectAction(formData);
    setShowSubjectForm(false);
    setLoading(false);
    alert('Materia registrada');
  };

  const handleCreateGroup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    await createGroupAction(formData);
    setShowGroupForm(false);
    setLoading(false);
    alert('Grupo registrado');
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (confirm('¿Eliminar grupo permanentemente?')) {
      setLoading(true);
      await deleteGroupAction(groupId);
      setLoading(false);
    }
  };

  const handleEnrollStudent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    await enrollStudentAction(formData);
    setLoading(false);
    alert('Alumno inscrito exitosamente');
  };

  const handleRemoveStudent = async (studentId: string, groupId: string) => {
    if (confirm('¿Remover alumno de este grupo?')) {
      setLoading(true);
      await removeStudentFromGroupAction(studentId, groupId);
      setLoading(false);
    }
  };

  const selectedGroup = groups.find((g: any) => g.id === selectedGroupId);

  return (
    <div>
      <div className="flex-gap" style={{ marginBottom: '2rem' }}>
        <button className="btn btn-secondary" onClick={() => setShowSubjectForm(!showSubjectForm)}>
          {showSubjectForm ? 'Cancelar Materia' : '+ Nueva Materia'}
        </button>
        <button className="btn btn-secondary" onClick={() => setShowGroupForm(!showGroupForm)}>
          {showGroupForm ? 'Cancelar Grupo' : '+ Nuevo Grupo'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
        {showSubjectForm && (
          <div className="card" style={{ border: '2px solid var(--primary-color)' }}>
            <h3>Registrar Nueva Materia</h3>
            <form onSubmit={handleCreateSubject} style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
              <div className="input-group">
                <label>Nombre de Materia</label>
                <input name="name" className="input-control" required disabled={loading} />
              </div>
              <div className="input-group">
                <label>Descripción</label>
                <input name="description" className="input-control" disabled={loading} />
              </div>
              <button type="submit" className="btn" disabled={loading}>Guardar Materia</button>
            </form>
          </div>
        )}

        {showGroupForm && (
          <div className="card" style={{ border: '2px solid var(--secondary-color)' }}>
            <h3>Registrar Nuevo Grupo</h3>
            <form onSubmit={handleCreateGroup} style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
              <div className="input-group">
                <label>Nombre del Grupo</label>
                <input name="name" className="input-control" required placeholder="Ej. Grupo A" disabled={loading} />
              </div>
              <div className="input-group">
                <label>Horario</label>
                <input name="schedule" className="input-control" required disabled={loading} />
              </div>
              <div className="input-group">
                <label>Materia</label>
                <select name="subjectId" className="input-control" required disabled={loading}>
                  <option value="">Selecciona...</option>
                  {subjects.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Profesor Asignado</label>
                <select name="teacherId" className="input-control" disabled={loading}>
                  <option value="">Ninguno</option>
                  {teachers.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <button type="submit" className="btn" disabled={loading}>Guardar Grupo</button>
            </form>
          </div>
        )}
      </div>

      <div className="card">
        <h3>Lista de Grupos (Materias Activas)</h3>
        <table style={{ width: '100%', marginTop: '1rem', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
              <th style={{ padding: '0.5rem' }}>Grupo</th>
              <th style={{ padding: '0.5rem' }}>Materia</th>
              <th style={{ padding: '0.5rem' }}>Profesor</th>
              <th style={{ padding: '0.5rem' }}>Alumnos</th>
              <th style={{ padding: '0.5rem' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g: any) => (
              <tr key={g.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '0.5rem' }}>
                  <strong>{g.name}</strong><br/>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{g.schedule}</span>
                </td>
                <td style={{ padding: '0.5rem' }}>{g.subject.name}</td>
                <td style={{ padding: '0.5rem' }}>{g.teacher?.name || 'Sin asignar'}</td>
                <td style={{ padding: '0.5rem' }}>{g._count.students} inscritos</td>
                <td style={{ padding: '0.5rem' }}>
                  <div className="flex-gap">
                    <button className="btn btn-secondary btn-small" onClick={() => setSelectedGroupId(g.id)}>
                      Administrar Alumnos
                    </button>
                    <button className="btn btn-danger btn-small" onClick={() => handleDeleteGroup(g.id)} disabled={loading}>
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal para inscribir y ver alumnos del grupo */}
      {selectedGroupId && selectedGroup && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setSelectedGroupId(null)}>×</button>
            <h2 style={{ marginBottom: '1rem' }}>Alumnos en {selectedGroup.name} ({selectedGroup.subject.name})</h2>
            
            {/* Formulario de inscripción */}
            <form onSubmit={handleEnrollStudent} style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', padding: '1rem', background: 'var(--bg-color)', borderRadius: '8px' }}>
              <input type="hidden" name="groupId" value={selectedGroup.id} />
              <select name="studentId" className="input-control" required disabled={loading} style={{ flex: 1, marginBottom: 0 }}>
                <option value="">Seleccionar alumno para inscribir...</option>
                {allStudents.filter((stu: any) => !selectedGroup.students.some((enrolled: any) => enrolled.id === stu.id)).map((stu: any) => (
                  <option key={stu.id} value={stu.id}>{stu.name} ({stu.enrollmentId})</option>
                ))}
              </select>
              <button type="submit" className="btn btn-small" disabled={loading}>+ Añadir</button>
            </form>

            {/* Lista de alumnos inscritos en este grupo */}
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {selectedGroup.students.map((stu: any) => (
                <li key={stu.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
                  <div>
                    <strong>{stu.name}</strong> <span className="text-muted">({stu.enrollmentId})</span>
                  </div>
                  <button className="btn btn-danger btn-small" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => handleRemoveStudent(stu.id, selectedGroup.id)} disabled={loading}>
                    Remover
                  </button>
                </li>
              ))}
              {selectedGroup.students.length === 0 && (
                <li style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Ningún alumno inscrito.</li>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
