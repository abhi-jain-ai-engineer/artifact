import { ImageResponse } from '@vercel/og';
import { robot } from './icon.js';
export const config = { runtime: 'edge' };
const h = (style, children = []) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });
const t = (style, text) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children: text } });
export default function handler() {
  return new ImageResponse(
    h({ width: '100%', height: '100%', padding: 70, alignItems: 'center', justifyContent: 'space-between', background: 'linear-gradient(135deg,#1b1a7a,#4a1a9e 60%,#0a0820)', color: '#fff' }, [
      h({ flexDirection: 'column', maxWidth: 640 }, [
        t({ fontSize: 96, fontWeight: 700, letterSpacing: -2 }, 'Kharchu'),
        t({ fontSize: 40, marginTop: 10, color: '#d6d4ff', lineHeight: 1.25 }, 'Chat your expenses, income and savings. Your robot keeps the statement.'),
        t({ fontSize: 28, marginTop: 30, padding: '12px 26px', borderRadius: 999, background: '#ff7ad9', color: '#241a5c', fontWeight: 700 }, 'Open & add to home screen')
      ]),
      robot(4.4)
    ]),
    { width: 1200, height: 630, headers: { 'cache-control': 'public, max-age=86400' } }
  );
}
