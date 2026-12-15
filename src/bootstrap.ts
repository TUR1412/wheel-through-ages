import { mountDriverBench } from './driver-bench';

// The published edition is the continuous R7 film, not the isolated local review build.
(window as any).FILM_MODE = true;
const el = document.getElementById('art-data');
if (!el) throw new Error('Missing artwork manifest');
(async () => {
  const [continuationsResponse, thumbsResponse] = await Promise.all([
    fetch('./continuations.json'),
    fetch('./thumbs.json'),
  ]);
  if (!continuationsResponse.ok || !thumbsResponse.ok) throw new Error('Artwork index failed to load');
  const [continuations, thumbs] = await Promise.all([continuationsResponse.json(), thumbsResponse.json()]);
  const data = JSON.parse(el.textContent || '{}');
  for (const [id, src] of Object.entries(continuations) as [string, string][]) {
    if (data.scenes[id]) data.scenes[id].continuation = src;
  }
  for (const [id, src] of Object.entries(thumbs) as [string, string][]) {
    if (data.scenes[id]) data.scenes[id].thumb = src;
  }
  el.textContent = JSON.stringify(data);
  await import('./player');
  if (new URLSearchParams(location.search).get('inspect') === 'drive') {
    const start = () => {
      if ((window as any).SCROLL?.status().ready) mountDriverBench();
      else requestAnimationFrame(start);
    };
    start();
  }
})().catch((error) => {
  console.error(error);
  const label = document.getElementById('loading-label');
  if (label) label.textContent = '画卷未能展开 · 请刷新重试';
});
