const { chromium } = require('playwright')
const { pathToFileURL } = require('node:url')
const path = require('node:path')

async function main() {
  const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader'] })
  try {
    const page = await browser.newPage()
    await page.goto(pathToFileURL(path.resolve('check.html')).href)
    await page.waitForSelector('#loading[hidden]', { state: 'attached', timeout: 50000 })
    const download = page.waitForEvent('download', { timeout: 120000 })
    await page.evaluate(() => exportWorld())
    await (await download).saveAs('复兴校园.glb')
  } finally {
    await browser.close()
  }
}

main().catch(error => { console.error(error); process.exitCode = 1 })
