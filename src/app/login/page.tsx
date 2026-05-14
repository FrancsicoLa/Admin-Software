'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { loginAction } from '@/actions/auth';
import styles from './page.module.css';

export default function LoginPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    const data = {
      username: formData.get('username') as string,
      password: formData.get('password') as string
    };
    
    startTransition(async () => {
      const result = await loginAction(data);
      
      if (result?.error) {
        setError(result.error);
      } else if (result?.success) {
        if (result.role === 'ADMIN') router.push('/admin');
        else if (result.role === 'TEACHER') router.push('/teacher');
        else if (result.role === 'STUDENT') router.push('/student');
      }
    });
  };

  return (
    <div className={styles.loginContainer}>
      <div className={`card ${styles.loginCard} animate-fade-in`}>
        <h1 className={styles.logo}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 14L22 9L12 4L2 9L12 14Z" fill="currentColor"/>
            <path d="M22 11.5V16.5C22 16.5 21 21.5 12 21.5C3 21.5 2 16.5 2 16.5V11.5L12 16.5L22 11.5Z" fill="currentColor" fillOpacity="0.8"/>
          </svg>
          EduControl
        </h1>
        <p className={styles.subtitle}>Sistema de Gestión Escolar</p>
        
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="username">Usuario</label>
            <input 
              type="text" 
              id="username" 
              name="username" 
              className="input-control" 
              placeholder="Ingresa tu usuario"
              required 
            />
          </div>
          
          <div className="input-group">
            <label htmlFor="password">Contraseña</label>
            <input 
              type="password" 
              id="password" 
              name="password" 
              className="input-control" 
              placeholder="••••••••"
              required 
            />
          </div>
          
          <button type="submit" className="btn" disabled={isPending}>
            {isPending ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>
      </div>
    </div>
  );
}
