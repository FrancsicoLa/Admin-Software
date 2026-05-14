'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { logoutAction } from '@/actions/auth';
import styles from './layout.module.css';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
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
          EduControl Admin
        </div>
        <nav className={styles.nav}>
          <Link href="/admin" className={`${styles.navLink} ${pathname === '/admin' ? styles.navLinkActive : ''}`}>
            Dashboard
          </Link>
          <Link href="/admin/students" className={`${styles.navLink} ${pathname.includes('/admin/students') ? styles.navLinkActive : ''}`}>
            Alumnos
          </Link>
          <Link href="/admin/teachers" className={`${styles.navLink} ${pathname.includes('/admin/teachers') ? styles.navLinkActive : ''}`}>
            Profesores
          </Link>
          <Link href="/admin/groups" className={`${styles.navLink} ${pathname.includes('/admin/groups') ? styles.navLinkActive : ''}`}>
            Grupos y Materias
          </Link>
          <Link href="/admin/reports" className={`${styles.navLink} ${pathname.includes('/admin/reports') ? styles.navLinkActive : ''}`}>
            Reportes PDF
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
