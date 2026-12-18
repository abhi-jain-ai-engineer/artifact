import { ImageResponse } from '@vercel/og';
export const config = { runtime: 'edge' };
const h = (style, children = []) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });
export function robot(u) {
  const eye = h({ width: 13*u, height: 15*u, borderRadius: 99*u, background: '#fff', alignItems: 'center', justifyContent: 'center' }, [h({ width: 7*u, height: 7*u, borderRadius: 99*u, background: '#241a5c' })]);
  return h({ flexDirection: 'column', alignItems: 'center' }, [
    h({ width: 8*u, height: 8*u, borderRadius: 99*u, background: '#ff7ad9' }),
    h({ width: 3*u, height: 8*u, background: '#9fb6ff' }),
    h({ width: 62*u, height: 44*u, borderRadius: 20*u, background: 'linear-gradient(135deg,#8fb0ff,#7a4dff)', alignItems: 'center', justifyContent: 'center' }, [
      h({ width: 50*u, height: 31*u, borderRadius: 14*u, background: '#140f40', alignItems: 'center', justifyContent: 'center', gap: 9*u }, [eye, eye])
    ]),
    h({ width: 44*u, height: 18*u, marginTop: 3*u, borderRadius: 12*u, background: 'linear-gradient(135deg,#8fb0ff,#7a4dff)' })
  ]);
}
export default function handler(req) {
  const p = new URL(req.url).searchParams;
  const s = Math.min(1024, Math.max(48, Number(p.get('size')) || 512));
  const pad = p.get('pad') === '1';
  const u = s / 100 * (pad ? 0.72 : 0.95);
  return new ImageResponse(
    h({ width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#2b2a9e,#5a1fb0 60%,#0a0820)' }, [robot(u)]),
    { width: s, height: s, headers: { 'cache-control': 'public, max-age=604800, immutable' } }
  );
}
