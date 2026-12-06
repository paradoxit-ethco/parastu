import 'node:process';
import { startTelegramBot } from './telegram.js';
startTelegramBot().catch(error => { console.error(error.message); process.exitCode = 1; });
