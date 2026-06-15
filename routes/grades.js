const express = require('express');
const { prisma } = require('../prismaClient');

const router = express.Router();


// GET /api/grades
router.get('/', async (req, res) => {
  const { limit } = req.query;
  const take = limit ? Math.max(1, Number(limit)) : 50;

  const rows = await prisma.grade.findMany({
    orderBy: { createdAt: 'desc' },
    take,
    include: { student: true },
  });

  res.json(rows);
});


// POST /api/grades
router.post('/', async (req, res) => {
  const { studentId, subject, exam, score } = req.body || {};
  const numericScore = Number(score);

  if (!studentId || !subject || !exam || Number.isNaN(numericScore)) {
    return res.status(400).json({ error: 'studentId, subject, exam, score are required' });
  }

  const row = await prisma.grade.create({
    data: {
      studentId,
      subject,
      exam,
      score: Math.trunc(numericScore),
    },
    include: { student: true },
  });

  res.status(201).json(row);
});

module.exports = router;

