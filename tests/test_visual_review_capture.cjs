const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createCapture, pngSize } = require('../scripts/visual_review_capture.cjs');

(async () => {
  assert.equal(createCapture(), null);
  assert.throws(() => pngSize(Buffer.from('not an image')), /Invalid PNG/);
  assert.throws(() => createCapture(path.resolve('forbidden-review-pack')), /outside the repository/);
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'haha-capture-test-'));
  try {
    const root = path.join(parent, 'pack');
    const pack = createCapture(root);
    assert.throws(() => createCapture(root));
    const png = Buffer.alloc(24);
    Buffer.from('89504e470d0a1a0a', 'hex').copy(png);
    png.write('IHDR', 12);
    png.writeUInt32BE(300, 16);
    png.writeUInt32BE(100, 20);
    const figure = { boundingBox: async () => ({width:300,height:500}),
      evaluate: async () => '<figure>authored</figure>', screenshot: async () => png };
    await assert.rejects(pack.capture(figure, {}), /cropped/);
    let report = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json')));
    assert.equal(report.complete, false);
    assert.equal(report.captures.length, 0);
    figure.boundingBox = async () => ({width:300,height:100});
    await pack.capture(figure, {lessonId:'synthetic'});
    pack.finish();
    report = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json')));
    assert.equal(report.complete, true);
    assert.equal(report.reviewStatus, 'unreviewed');
    assert.equal(report.academicApproval, false);
    assert.match(report.captures[0].sha256, /^[a-f0-9]{64}$/);
  } finally { fs.rmSync(parent, {recursive:true,force:true}); }
  console.log('Visual capture validation, cropping, overwrite and incomplete-pack checks passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
