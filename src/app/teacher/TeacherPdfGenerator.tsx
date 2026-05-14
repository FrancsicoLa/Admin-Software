'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function TeacherPdfGenerator({ group }: { group: any }) {
  const generateReport = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.setTextColor(99, 102, 241);
    doc.text('Reporte del Grupo', 14, 22);
    
    doc.setFontSize(12);
    doc.setTextColor(50);
    doc.text(`Materia: ${group.subject.name}`, 14, 32);
    doc.text(`Grupo: ${group.name}`, 14, 38);
    doc.text(`Horario: ${group.schedule}`, 14, 44);

    const tableData = group.students.map((s: any) => {
      const currentGrade = s.grades.find((gr: any) => gr.groupId === group.id)?.value;
      return [
        s.enrollmentId,
        s.name,
        currentGrade !== undefined ? currentGrade.toString() : 'Sin calificar'
      ];
    });

    autoTable(doc, {
      startY: 50,
      head: [['Matrícula', 'Nombre del Alumno', 'Calificación']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [99, 102, 241], textColor: 255 }
    });

    doc.save(`reporte_${group.name.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <button onClick={generateReport} className="btn btn-secondary btn-small">
      Exportar PDF
    </button>
  );
}
