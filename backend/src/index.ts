import app from './app.js';
import { runMigrations } from './db/migrate.js';

const PORT = Number(process.env.PORT) || 3000;

runMigrations();

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Travel Journal API running on http://0.0.0.0:${PORT}`);
});
