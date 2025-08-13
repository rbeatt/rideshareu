import { chromium, FullConfig } from '@playwright/test';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function globalSetup(config: FullConfig) {
  const browserChromium = await chromium.launch();
  const contextChromium = await browserChromium.newContext();
  const pageChromium = await contextChromium.newPage();
  await pageChromium.goto(`${process.env.FRONTEND_URL}/sign-in`);
  await pageChromium.fill('#email', `${process.env.TEST_EMAIL}`);
  await pageChromium.fill('#password', `${process.env.TEST_PASSWORD}`);
  await pageChromium.click('#sign-in-button');
  await pageChromium.waitForURL(/dashboard/, { timeout: 30000 });
  await contextChromium.storageState({ path: 'storage-state.chromium.json' });
  await browserChromium.close();

  // const browserFirefox = await firefox.launch();
  // const contextFirefox = await browserFirefox.newContext();
  // const pageFirefox = await contextFirefox.newPage();
  // await pageFirefox.goto(`${process.env.FRONTEND_URL}/sign-in`);
  // await pageFirefox.fill('#email', `${process.env.TEST_EMAIL}`);
  // await pageFirefox.fill('#password', `${process.env.TEST_PASSWORD}`);
  // await pageFirefox.click('#sign-in-button');
  // await pageFirefox.waitForURL(/dashboard/, { timeout: 30000 });
  // await contextFirefox.storageState({ path: 'storage-state.firefox.json' });
  // await browserFirefox.close();
}

export default globalSetup;
