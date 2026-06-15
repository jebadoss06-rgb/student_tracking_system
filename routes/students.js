const express = require('express');
const { prisma } = require('../prismaClient');


const router = express.Router();

// GET /api/students
router.get('/', async (req, res) => {
  const students = await prisma.student.findMany({
    orderBy: { createdAt: 'desc' },
  });
  res.json(students);
});


// POST /api/students
router.post('/', async (req, res) => {
  const { name, email, group } = req.body || {};
  if (!name || !email || !group) {
    return res.status(400).json({ error: 'name, email, group are required' });
  }
  

  // upsert by email if you want; currently create.
  const student = await prisma.student.create({
    data: { name, email, group },
  });

  res.status(201).json(student);
});

// PATCH /api/students/:id
router.patch('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, group } = req.body || {};

  const updated = await prisma.student.update({
    where: { id },
    data: {
      ...(name != null ? { name } : {}),
      ...(email != null ? { email } : {}),
      ...(group != null ? { group } : {}),
    },
  });

  res.json(updated);
});

// DELETE /api/students/:id (cascade deletes attendance/grades)
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  await prisma.student.delete({ where: { id } });
  res.json({ ok: true });
});

module.exports = router;

