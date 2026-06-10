const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.grade.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.student.deleteMany();

  const students = await Promise.all([
    prisma.student.create({
      data: { name: "Alex Johnson", email: "alex@example.com", group: "10-A" },
    }),
    prisma.student.create({
      data: { name: "Maria Fernandez", email: "maria@example.com", group: "10-B" },
    }),
    prisma.student.create({
      data: { name: "Priya Rao", email: "priya@example.com", group: "9-A" },
    }),
  ]);

  const [s1, s2, s3] = students;

  const today = new Date();
  // Normalize to midnight UTC to avoid timezone/off-by-one issues.
  const toDateOnlyUTC = (d) => {
    const x = new Date(d);
    return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate(), 0, 0, 0, 0));
  };

  const toDateOnly = toDateOnlyUTC;


  const d1 = toDateOnly(new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000));
  const d2 = toDateOnly(new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000));
  const d3 = toDateOnly(new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000));

  await prisma.attendance.createMany({
    data: [
      { date: d1, status: "Present", studentId: s1.id },
      { date: d1, status: "Late", studentId: s2.id },
      { date: d1, status: "Absent", studentId: s3.id },

      { date: d2, status: "Present", studentId: s1.id },
      { date: d2, status: "Present", studentId: s2.id },
      { date: d2, status: "Late", studentId: s3.id },

      { date: d3, status: "Present", studentId: s1.id },
      { date: d3, status: "Absent", studentId: s2.id },
      { date: d3, status: "Present", studentId: s3.id },
    ],
  });

  await prisma.grade.createMany({
    data: [
      { studentId: s1.id, subject: "Math", exam: "Midterm", score: 78 },
      { studentId: s1.id, subject: "Science", exam: "Unit test", score: 88 },

      { studentId: s2.id, subject: "Math", exam: "Midterm", score: 92 },
      { studentId: s2.id, subject: "English", exam: "Final", score: 85 },

      { studentId: s3.id, subject: "Science", exam: "Midterm", score: 73 },
      { studentId: s3.id, subject: "Math", exam: "Unit test", score: 79 },
    ],
  });
}

main()
  .then(() => {
    console.log("Seed completed.");
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

