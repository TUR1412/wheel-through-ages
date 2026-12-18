// Runs only in the tag publishing job. No dependency installation or build here.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readdirSync, readFileSync } = require('node:fs');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const tag = 'v1.0.0';
const title = `《一轮过千秋》· 山河长镜 · ${tag}`;
const folder = `reports/release/${tag}`;
const notes = `Release-Notes-${tag}.md`;
const names = [notes, 'SHA256SUMS.txt', ...['offline.html', 'poster.jpg', 'chapter-atlas.jpg', 'four-scenes.jpg']
  .map(suffix => `Wheel-Through-Ages-${tag}-${suffix}`)].sort();
const mime = { html: 'text/html', jpg: 'image/jpeg', txt: 'text/plain', md: 'text/markdown' };

module.exports = async function publish({ github, context, core }) {
  const { repo, ref, sha: commit } = context;
  assert.equal(ref, `refs/tags/${tag}`);
  const { repos, git } = github.rest;
  async function checkRefs() {
    for (const ref of ['heads/main', `tags/${tag}`]) {
      const { data: { object } } = await git.getRef({ ...repo, ref });
      assert.equal(object.type, 'commit', `Expected direct commit reference for ${ref}`);
      assert.equal(object.sha, commit, `${ref} no longer points at the tested revision`);
    }
  }
  await checkRefs();
  const files = readdirSync(folder, { withFileTypes: true });
  assert(files.every(f => f.isFile()));
  assert.deepEqual(files.map(f => f.name).sort(), names);
  const local = new Map(names.map(name => {
    const data = readFileSync(`${folder}/${name}`);
    return [name, { data, digest: sha(data) }];
  }));
  const manifest = names.map(name => `${local.get(name).digest}  ${name}\n`).join('');
  assert.equal(sha(manifest), process.env.EDITION_DIGEST, 'Transferred files differ from verified build');
  const body = local.get(notes).data.toString('utf8');
  function checkDraft(r) {
    assert(r.draft && !r.prerelease, 'Refusing to change a published version or a prerelease');
    assert.equal(r.tag_name, tag);
    assert.equal(r.author?.login, 'github-actions[bot]', 'Unrelated draft');
    assert([commit, 'main'].includes(r.target_commitish), 'Unexpected draft target');
    assert.equal(r.name, title);
    assert.equal(r.body.replaceAll('\r\n', '\n').trimEnd(), body.trimEnd(), 'Draft notes differ');
  }
  const candidates = (await github.paginate(repos.listReleases, { ...repo, per_page: 100 }))
    .filter(r => r.tag_name === tag);
  assert(candidates.length <= 1, 'Ambiguous release drafts');
  const release = candidates[0] ?? (await repos.createRelease({
    ...repo, tag_name: tag, target_commitish: commit, name: title, body, draft: true, prerelease: false,
  })).data;
  checkDraft(release);
  const target = { ...repo, release_id: release.id };
  async function verifyAssets(complete) {
    const assets = await github.paginate(repos.listReleaseAssets, { ...target, per_page: 100 });
    const uploaded = new Set();
    for (const a of assets) {
      const source = local.get(a.name);
      assert(source && !uploaded.has(a.name), `Unexpected attachment ${a.name}`);
      assert.equal(a.state, 'uploaded', a.name);
      assert.equal(a.size, source.data.length, a.name);
      let digest = a.digest;
      if (!digest) {
        const content = await repos.getReleaseAsset({ ...repo, asset_id: a.id,
          headers: { accept: 'application/octet-stream' } });
        digest = `sha256:${sha(Buffer.from(content.data))}`;
      }
      assert.equal(digest, `sha256:${source.digest}`, `Digest mismatch for ${a.name}`);
      uploaded.add(a.name);
    }
    if (complete) assert.deepEqual([...uploaded].sort(), names, 'Incomplete release');
    return uploaded;
  }
  // A retry can add missing assets to an identical bot draft. Never delete or replace any asset.
  const uploaded = await verifyAssets(false);
  for (const [name, { data }] of local) {
    if (uploaded.has(name)) continue;
    const headers = { 'content-type': mime[name.split('.').pop()], 'content-length': data.length };
    await repos.uploadReleaseAsset({ ...target, name, headers, data });
  }
  await verifyAssets(true);
  checkDraft((await repos.getRelease(target)).data);
  await checkRefs();
  const { data: published } = await repos.updateRelease({
    ...target, draft: false, prerelease: false, make_latest: 'true',
  });
  assert(!published.draft && !published.prerelease && published.tag_name === tag);
  assert.equal((await repos.getLatestRelease(repo)).data.id, published.id, 'Latest is not the verified release');
  core.notice(`Published ${published.html_url}`);
};
