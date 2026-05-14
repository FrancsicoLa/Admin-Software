'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { logoutAction } from '@/actions/auth';
import styles from '@/app/admin/layout.module.css'; // Reusamos los estilos de admin

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await logoutAction();
    router.push('/login');
  };

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          EduControl Prof
        </div>
        <nav className={styles.nav}>
          <Link href="/teacher" className={`${styles.navLink} ${pathname === '/teacher' ? styles.navLinkActive : ''}`}>
            Dashboard
          </Link>
          <Link href="/teacher/groups" className={`${styles.navLink} ${pathname.includes('/teacher/groups') ? styles.navLinkActive : ''}`}>
            Mis Grupos y Alumnos
          </Link>
        </nav>
        <button onClick={handleLogout} className={styles.logoutBtn}>
          Cerrar Sesión
        </button>
      </aside>
      <main className={styles.mainContent}>
        {children}
      </main>
    </div>
  );
}
