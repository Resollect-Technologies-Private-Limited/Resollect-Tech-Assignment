const express = require('express');
const cors = require('cors');
const seedDatabase = require('./db/seed');
const loansRouter = require('./routes/loans');
const paymentsRouter = require('./routes/payments');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/loans', loansRouter);
app.use('/api', paymentsRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

seedDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch((err) => {
  console.error('Failed to seed database:', err);
  process.exit(1);
});
