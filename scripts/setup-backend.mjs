import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const backendDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'backend');
const envPath = path.join(backendDir, '.env');
const envExample = path.join(backendDir, '.env.example');

if (!fs.existsSync(envPath) && fs.existsSync(envExample)) {
  fs.copyFileSync(envExample, envPath);
  console.log('Created backend/.env from .env.example');
}

execSync('npx prisma db push', { cwd: backendDir, stdio: 'inherit' });
execSync('npm run db:seed', { cwd: backendDir, stdio: 'inherit' });
console.log('Backend setup complete.');
