import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

/*i wanted to show you full project 
structure for backend but the backend work was 
so minimal so i have created only one file */

//Hardcoded data
const spendData = [
  {
    date: '2025-12-01',
    project_id: 'core-platform',
    service: 'compute',
    team: 'Core',
    env: 'prod',
    cost_usd: 1234.56,
  },
  {
    date: '2025-12-01',
    project_id: 'data-warehouse',
    service: 'bigquery',
    team: 'Data',
    env: 'prod',
    cost_usd: 987.65,
  },
  {
    date: '2025-12-02',
    project_id: 'web-app',
    service: 'storage',
    team: 'Web',
    env: 'staging',
    cost_usd: 210.11,
  },
  {
    date: '2025-12-02',
    project_id: 'core-platform',
    service: 'kubernetes',
    team: 'Core',
    env: 'dev',
    cost_usd: 145.9,
  },
  {
    date: '2025-12-03',
    project_id: 'data-warehouse',
    service: 'database',
    team: 'Data',
    env: 'prod',
    cost_usd: 432.1,
  },
];

app.get('/', (_req, res) => {
  res.send('K&Co Cloud Spend Backend is running');
});

app.get('/api/spend', (_req, res) => {
  res.json(spendData);
});

app.listen(PORT, () => {
  console.log(`K&Co Backend server listening on port ${PORT}`);
});

