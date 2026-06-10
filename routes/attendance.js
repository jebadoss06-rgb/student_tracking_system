const express = require('express');
const { prisma } = require('../prismaClient');

const router = express.Router();


// GET /api/attendance (trailing-slash safe)
router.get(['/', ''], async (req, res) => {
  const { limit } = req.query;
  const take = limit ? Math.max(1, Number(limit)) : 50;

  const rows = await prisma.attendance.findMany({
    orderBy: { createdAt: 'desc' },
    take,
    include: { student: true },
  });

  res.json(rows);
});

// POST /api/attendance (trailing-slash safe)
router.post(['/', ''], async (req, res) => {
  const { date, studentId, status } = req.body || {};
  if (!date || !studentId || !status) {
    return res.status(400).json({ error: 'date, studentId, status are required' });
  }

  const row = await prisma.attendance.create({
    data: {
      date: new Date(date),
      status,
      studentId,
    },
    include: { student: true },
  });

  res.status(201).json(row);
});

module.exports = router;

