'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface Student {
  enrollmentId: string;
  name: string;
  contact: string;
  grades: {
    value: number;
    group: {
      name: string;
      subject: { name: string };
    };
  }[];
}

export default function PdfGenerator({ students }: { students: Student[] }) {
  const generateReport = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Reporte Académico General', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text('Generado por EduControl', 14, 30);

    const tableData = students.map(s => {
      // Calcular promedio si tiene calificaciones
      const avg = s.grades.length > 0 
        ? s.grades.reduce((sum, g) => sum + g.value, 0) / s.grades.length 
        : 'N/A';
        
      return [s.enrollmentId, s.name, s.grades.length.toString(), typeof avg === 'number' ? avg.toFixed(1) : avg];
    });

    autoTable(doc, {
      startY: 40,
      head: [['Matrícula', 'Nombre Alumno', 'Materias Cursadas', 'Promedio General']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] } // primary-color
    });

    doc.save('reporte_academico.pdf');
  };

  return (
    <button onClick={generateReport} className="btn" style={{ width: 'auto' }}>
      Generar Reporte PDF
    </button>
  );
}
