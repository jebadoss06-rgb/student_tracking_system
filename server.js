require('./loadEnv');

const express = require('express');
const cors = require('cors');

const studentsRouter = require('./routes/students');
const attendanceRouter = require('./routes/attendance');
const gradesRouter = require('./routes/grades');



const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api/students', studentsRouter);
app.use('/api/attendance', attendanceRouter);
app.use('/api/grades', gradesRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`server running on http://localhost:${PORT}`);
});


