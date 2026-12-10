#!/usr/bin/env node
// Browser-level regression smoke test for the generated learner bundle.
const { chromium } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const base = process.env.PREVIEW_URL || 'http://127.0.0.1:8765/learn/chapter-9/section-9-1/';
  const pkg = JSON.parse(fs.readFileSync(require('node:path').join(process.env.PREVIEW_DIR || 'preview', 'learn/chapter-9/section-9-1/content/package.json'), 'utf8'));
  assert(pkg.activities.length > 0, 'Preview has no activities');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      const page = await browser.newPage({ viewport });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base, { waitUntil: 'networkidle' });
      await page.locator('.question').waitFor();
      assert.equal(await page.locator('.question').innerText(), pkg.activities[0].prompt.en);
      await page.locator('#hint').click();
      assert(await page.locator('.feedback').count() > 0, 'Hint did not appear');
      for (const locale of ['ms', 'zh', 'en']) {
        await page.locator('#locale').selectOption(locale);
        assert.equal(await page.locator('#locale').inputValue(), locale);
        assert(await page.locator('.question').innerText(), 'Question missing after language change');
      }
      // Skip through every activity, covering MCQ and each interactive renderer.
      for (let i = 0; i < pkg.activities.length; i++) {
        assert.equal(await page.locator('.question').count(), 1, 'Question not rendered at activity ' + i);
        await page.locator('#skip').click();
      }
      await page.locator('#restart').waitFor();
      await page.locator('#restart').click();
      await page.locator('.question').waitFor();
      assert.equal(await page.locator('.question').innerText(), pkg.activities[0].prompt.en);
      assert.deepEqual(errors, [], 'Browser JavaScript exceptions');
      await page.close();
    }
    // Keyboard activation must survive replacement of each interactive card.
    for (const locale of ['en', 'ms', 'zh']) {
      const page = await browser.newPage();
      for (const mode of ['classification', 'matching', 'selection', 'ordering']) {
        const activity = pkg.activities.find(a => a.interactionMode === mode);
        assert(activity, 'Missing focus fixture for ' + mode);
        await page.goto(base + '/?activity=' + encodeURIComponent(activity.id));
        await page.locator('#locale').selectOption(locale);
        const selector = mode === 'ordering' ? '.order-control:not([disabled])' : mode === 'selection' ? '.choices .choice' : '.target-choice';
        const button = page.locator(selector).first();
        const identity = await button.evaluate(el => ({...el.dataset}));
        await button.focus();
        await page.keyboard.press('Enter');
        const focused = await page.evaluate(() => ({...document.activeElement.dataset}));
        if (mode === 'selection') assert.equal(focused.value, identity.value);
        else {
          assert.equal(focused.itemId, identity.itemId);
          if (mode !== 'ordering') assert.equal(focused.targetId, identity.targetId);
          else {
            // Move the same item to the boundary, then focus its other control.
            await page.keyboard.press('Enter');
            const current = await page.evaluate(() => ({disabled:document.activeElement.disabled,...document.activeElement.dataset}));
            assert.equal(current.itemId, identity.itemId);
            assert.equal(current.disabled, false);
          }
        }
      }
      await page.close();
    }
    // Verify answer evaluation, retry, and correct-answer progression on a real MCQ.
    const firstMcqIndex = pkg.activities.findIndex(activity => activity.type !== 'interactive');
    if (firstMcqIndex >= 0) {
      const activity = pkg.activities[firstMcqIndex];
      const correctId = activity.answerKey.correct;
      const wrong = activity.answerKey.options.find(option => option.id !== correctId);
      for (const theme of ['light', 'dark']) {
      const page = await browser.newPage();
      await page.addInitScript(theme => localStorage.setItem('haha:study:v1', JSON.stringify({ theme })), theme);
      await page.goto(base + '/?activity=' + encodeURIComponent(activity.id));
      await page.locator('.question').waitFor();
      if (wrong) {
        await page.locator('.choice[data-value="' + wrong.id + '"]').click();
        await page.locator('#check').click();
        assert.match(await page.locator('.feedback[role="status"]').innerText(), /Answer not correct yet/);
        assert.equal(await page.locator('.feedback--incorrect').count(), 1);
        for (const selector of ['.feedback--incorrect', '.choice[aria-checked="true"]', '#check']) {
          const rgb = await page.locator(selector).evaluate(el => getComputedStyle(el).borderLeftColor.match(/\d+/g).map(Number));
          assert(rgb[0] > rgb[1], theme + ': wrong answer border must be red');
          const background = await page.locator(selector).evaluate(el => getComputedStyle(el).backgroundColor.match(/\d+/g).map(Number));
          assert(background[0] > background[1], theme + ': wrong answer background must be red');
        }
        await page.locator('#check').click();
        assert.equal(await page.locator('.feedback[role="status"]').count(), 0, 'Retry did not reset feedback');
      }
      await page.locator('.choice[data-value="' + correctId + '"]').click();
      await page.locator('#check').click();
      assert.match(await page.locator('.feedback[role="status"]').innerText(), /That reasoning fits/);
      assert.equal(await page.locator('.feedback--incorrect').count(), 0);
      const green = await page.locator('.feedback--correct').evaluate(el => getComputedStyle(el).borderLeftColor.match(/\d+/g).map(Number));
      assert(green[1] > green[0], theme + ': correct answer remains green');
      await page.locator('#check').click();
      if (firstMcqIndex < pkg.activities.length - 1) {
        assert.equal(await page.locator('.question').innerText(), pkg.activities[firstMcqIndex + 1].prompt.en);
      } else {
        await page.locator('#restart').waitFor();
      }
      await page.close();
      }
    }
    // Deep links should open the requested activity rather than activity one.
    if (pkg.activities.length > 1) {
      const page = await browser.newPage();
      await page.goto(base + '/?activity=' + encodeURIComponent(pkg.activities[1].id));
      await page.locator('.question').waitFor();
      assert.equal(await page.locator('.question').innerText(), pkg.activities[1].prompt.en);
      await page.close();
    }
    console.log('Browser smoke checks passed: desktop, mobile, locales, hints, all activities, restart, deep link.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
