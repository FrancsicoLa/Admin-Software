'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { logoutAction } from '@/actions/auth';
import styles from '@/app/admin/layout.module.css'; // Reusamos los estilos

export default function StudentLayout({ children }: { children: React.ReactNode }) {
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
          EduControl
        </div>
        <nav className={styles.nav}>
          <Link href="/student" className={`${styles.navLink} ${pathname === '/student' ? styles.navLinkActive : ''}`}>
            Mis Calificaciones
          </Link>
          <Link href="/student/schedule" className={`${styles.navLink} ${pathname.includes('/student/schedule') ? styles.navLinkActive : ''}`}>
            Mi Horario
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
