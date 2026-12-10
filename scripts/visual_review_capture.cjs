// Optional development evidence; never reads browser storage or learner answers.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const hash = value => crypto.createHash('sha256').update(value).digest('hex');

function pngSize(bytes) {
  if (bytes.length < 24 || bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' || bytes.toString('ascii', 12, 16) !== 'IHDR') throw new Error('Invalid PNG capture');
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

function createCapture(root) {
  if (!root) return null;
  const destination = path.resolve(root);
  const repository = fs.realpathSync(path.resolve(__dirname, '..'));
  // Resolve the existing parent to catch symlink/junction paths into the repo.
  const resolved = path.join(fs.realpathSync(path.dirname(destination)), path.basename(destination));
  const relative = path.relative(repository, resolved);
  if (!relative || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative))) throw new Error('Review captures must be outside the repository');
  fs.mkdirSync(resolved); // Refuse to overwrite an earlier evidence pack.
  const manifest = { schemaVersion: 1, reviewStatus: 'unreviewed', academicApproval: false, complete: false, captures: [] };
  const save = () => fs.writeFileSync(path.join(resolved, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  save();
  return {
    async capture(figure, metadata) {
      const bounds = await figure.boundingBox();
      if (!bounds || bounds.width < 1 || bounds.height < 1) throw new Error('Figure has no visible geometry');
      const markup = await figure.evaluate(node => node.outerHTML);
      const bytes = await figure.screenshot({ animations: 'disabled', scale: 'css' });
      const dimensions = pngSize(bytes);
      if (Math.abs(dimensions.width - bounds.width) > 2 || Math.abs(dimensions.height - bounds.height) > 2) throw new Error('Figure capture was cropped');
      const filename = String(manifest.captures.length + 1).padStart(4, '0') + '.png';
      fs.writeFileSync(path.join(resolved, filename), bytes, { flag: 'wx' });
      manifest.captures.push({ ...metadata, filename, ...dimensions, sha256: hash(bytes), figureMarkupSha256: hash(markup) });
      save();
    },
    finish() { manifest.complete = true; save(); },
  };
}
module.exports = { createCapture, pngSize };
