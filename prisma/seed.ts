import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('123456', 10);

  // 1. Crear Admin
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password,
      role: 'ADMIN',
    },
  });

  // 2. Crear Profesor
  const teacherUser = await prisma.user.upsert({
    where: { username: 'profesor1' },
    update: {},
    create: {
      username: 'profesor1',
      password,
      role: 'TEACHER',
      teacher: {
        create: {
          name: 'Juan Pérez',
          subject: 'Matemáticas',
          contact: 'juan.perez@educontrol.com',
        },
      },
    },
  });

  // 3. Crear Alumno
  const studentUser = await prisma.user.upsert({
    where: { username: 'alumno1' },
    update: {},
    create: {
      username: 'alumno1',
      password,
      role: 'STUDENT',
      student: {
        create: {
          name: 'Ana Gómez',
          enrollmentId: 'MAT-2023-001',
          contact: 'ana.gomez@educontrol.com',
        },
      },
    },
  });

  // 4. Crear Materia
  const subject = await prisma.subject.create({
    data: {
      name: 'Matemáticas',
      description: 'Matemáticas Básicas',
    },
  });

  // 5. Crear Grupo
  const group = await prisma.group.create({
    data: {
      name: 'Grupo A',
      schedule: 'Lunes y Miércoles 10:00 - 12:00',
      subjectId: subject.id,
      // Usamos el ID del profesor creado (el campo teacher de User lo tiene, pero lo buscamos por user.id)
    },
  });

  // Asignar el profesor al grupo
  const teacher = await prisma.teacher.findUnique({ where: { userId: teacherUser.id } });
  if (teacher) {
    await prisma.group.update({
      where: { id: group.id },
      data: { teacherId: teacher.id },
    });
  }

  // Asignar el alumno al grupo
  const student = await prisma.student.findUnique({ where: { userId: studentUser.id } });
  if (student) {
    await prisma.group.update({
      where: { id: group.id },
      data: {
        students: {
          connect: { id: student.id },
        },
      },
    });
  }

  console.log('Base de datos poblada exitosamente.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
