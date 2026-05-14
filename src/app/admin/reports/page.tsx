import { prisma } from '@/lib/prisma';
import PdfGenerator from './PdfGenerator';

export default async function ReportsPage() {
  const students = await prisma.student.findMany({
    include: {
      grades: {
        include: {
          group: {
            include: { subject: true }
          }
        }
      }
    }
  });

  return (
    <div>
      <div className="header">
        <h1>Reportes Académicos</h1>
        <p className="text-muted">Genera reportes en formato PDF</p>
      </div>

      <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Generación Automática</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
          Este reporte incluye el listado de todos los alumnos, las materias que están cursando y su promedio general calculado en tiempo real.
        </p>
        <PdfGenerator students={students} />
      </div>
    </div>
  );
}
