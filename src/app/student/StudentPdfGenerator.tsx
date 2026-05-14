'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function StudentPdfGenerator({ student }: { student: any }) {
  const generateReport = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.setTextColor(99, 102, 241); // Primary color
    doc.text('Boleta de Calificaciones', 14, 22);
    
    doc.setFontSize(12);
    doc.setTextColor(50);
    doc.text(`Alumno: ${student.name}`, 14, 32);
    doc.text(`Matrícula: ${student.enrollmentId}`, 14, 38);

    const tableData = student.grades.map((g: any) => [
      g.group.subject.name,
      g.group.teacher?.name || 'Sin asignar',
      g.value.toString()
    ]);

    const avg = student.grades.length > 0 
      ? student.grades.reduce((sum: number, g: any) => sum + g.value, 0) / student.grades.length 
      : 0;

    tableData.push(['', 'PROMEDIO GENERAL', avg.toFixed(1)]);

    autoTable(doc, {
      startY: 45,
      head: [['Materia', 'Profesor', 'Calificación']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [99, 102, 241], textColor: 255 },
      didParseCell: function(data) {
        // Resaltar el promedio
        if (data.row.index === tableData.length - 1) {
          data.cell.styles.fontStyle = 'bold';
          if (data.column.index === 2) {
            data.cell.styles.textColor = avg >= 6 ? [20, 184, 166] : [239, 68, 68];
          }
        }
      }
    });

    doc.save(`boleta_${student.enrollmentId}.pdf`);
  };

  return (
    <button onClick={generateReport} className="btn" style={{ width: 'auto', marginBottom: '1rem' }}>
      Descargar Boleta PDF
    </button>
  );
}
