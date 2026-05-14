'use client';

import { useState } from 'react';
import { deleteUserAction, toggleUserStatusAction } from '@/actions/admin';
import { createTeacherAction } from './actions';

export default function TeacherManager({ teachers }: { teachers: any[] }) {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async (userId: string) => {
    if (confirm('¿Estás seguro de eliminar este profesor?')) {
      setLoading(true);
      await deleteUserAction(userId, '/admin/teachers');
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId: string, status: string) => {
    setLoading(true);
    await toggleUserStatusAction(userId, status, '/admin/teachers');
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const username = formData.get('username') as string;
    await createTeacherAction(formData);
    setShowForm(false);
    setLoading(false);
    alert(`Profesor registrado exitosamente.\n\nPara acceder a su cuenta:\nUsuario: ${username}\nContraseña: 123456\n\n(Pídale al profesor que cambie su contraseña después de ingresar)`);
  };

  return (
    <div>
      <div className="flex-between">
        <h2>Lista de Profesores</h2>
        <button className="btn btn-small" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancelar Registro' : '+ Registrar Nuevo Profesor'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '2rem', border: '2px solid var(--primary-color)' }}>
          <h3>Registrar Nuevo Profesor</h3>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
            <div className="input-group">
              <label>Nombre Completo</label>
              <input name="name" className="input-control" required disabled={loading} />
            </div>
            <div className="input-group">
              <label>Usuario (Login)</label>
              <input name="username" className="input-control" required disabled={loading} />
            </div>
            <div className="input-group">
              <label>Materia Principal</label>
              <input name="subject" className="input-control" required disabled={loading} />
            </div>
            <div className="input-group">
              <label>Contacto (Email)</label>
              <input name="contact" type="email" className="input-control" required disabled={loading} />
            </div>
            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Guardando...' : 'Guardar Profesor'}
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
              <th style={{ padding: '0.5rem' }}>Nombre</th>
              <th style={{ padding: '0.5rem' }}>Usuario</th>
              <th style={{ padding: '0.5rem' }}>Materia</th>
              <th style={{ padding: '0.5rem' }}>Estado</th>
              <th style={{ padding: '0.5rem' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map(t => (
              <tr key={t.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '0.5rem' }}>{t.name}</td>
                <td style={{ padding: '0.5rem' }}>{t.user.username}</td>
                <td style={{ padding: '0.5rem' }}>{t.subject}</td>
                <td style={{ padding: '0.5rem' }}>
                  <span className={`badge ${t.user.status === 'ACTIVE' ? 'badge-active' : 'badge-blocked'}`}>
                    {t.user.status === 'ACTIVE' ? 'Activo' : 'Bloqueado'}
                  </span>
                </td>
                <td style={{ padding: '0.5rem' }}>
                  <div className="flex-gap">
                    <button 
                      onClick={() => handleToggleStatus(t.userId, t.user.status)} 
                      className="btn btn-secondary btn-small"
                      disabled={loading}
                    >
                      {t.user.status === 'ACTIVE' ? 'Bloquear' : 'Desbloquear'}
                    </button>
                    <button 
                      onClick={() => handleDelete(t.userId)} 
                      className="btn btn-danger btn-small"
                      disabled={loading}
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {teachers.length === 0 && (
              <tr>
                <td colSpan={5} style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No hay profesores registrados.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
