const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const BASE = __dirname;
const PAGES = [
  'neo-pos-welcome.html',
  'neo-pos-keypad.html',
  'neo-pos-checkout.html',
  'neo-pos-card-instructions.html',
  'neo-pos-card-instructions-xof.html',
  'neo-pos-wave-qr.html',
  'neo-pos-orange-qr.html',
  'neo-pos-yass-qr.html',
  'neo-pos-send-link.html',
  'neo-pos-success.html',
];

const OUT_DIR = path.join(BASE, 'pdf');
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

const chromePath = process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  : process.platform === 'win32'
    ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
    : 'google-chrome';

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
  });
  for (const file of PAGES) {
    const name = path.basename(file, '.html');
    const outFile = path.join(OUT_DIR, `${name}.pdf`);
    const url = `file://${path.join(BASE, file)}`;
    const page = await browser.newPage();
    await page.setViewport({ width: 480, height: 480, deviceScaleFactor: 2 });
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 10000 });

    // Supprimer décalage : pas de marge, écran plein 480x480, masquer le bouton thème
    await page.addStyleTag({
      content: `
        body { padding: 0 !important; margin: 0 !important; min-height: 480px !important; width: 480px !important; height: 480px !important; display: flex !important; align-items: stretch !important; justify-content: stretch !important; overflow: hidden !important; }
        .screen, .pos-screen { width: 480px !important; height: 480px !important; max-width: 480px !important; max-height: 480px !important; margin: 0 !important; flex-shrink: 0 !important; border-radius: 8px !important; }
        .dark-toggle, [aria-label="Mode d\'affichage"], nav.fixed { display: none !important; }
      `,
    });

    await page.pdf({
      path: outFile,
      width: '480px',
      height: '480px',
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    await page.close();
    console.log('OK:', outFile);
  }
  await browser.close();
  console.log('Terminé. PDF dans le dossier pdf/');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
