"""Builds index.html (one self-contained file) from index.src.html.

Usage: python3 build.py avatars
"""
import base64, json, pathlib, re, sys

here = pathlib.Path(__file__).parent
av = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else here / 'avatars'


def uri(name):
    return 'data:image/webp;base64,' + base64.b64encode((av / f'{name}.webp').read_bytes()).decode()


def wave(period, amp):
    y0 = amp + 10
    d = f'M0 {y0} Q{period/4:g} {y0-amp*2} {period/2:g} {y0}'
    x = period / 2
    while x < 2880:
        x += period / 2
        d += f' T{x:g} {y0}'
    return ('<svg viewBox="0 0 2880 200" preserveAspectRatio="none"><path fill="currentColor" d="'
            + d + ' L2880 200 L0 200Z"/></svg>')


out = (here / 'index.src.html').read_text()
out = re.sub(r'\{\{wave:(\d+):(\d+)\}\}', lambda m: wave(int(m.group(1)), int(m.group(2))), out)
out = re.sub(r'\{\{uri:([a-z-]+)\}\}', lambda m: uri(m.group(1)), out)
faces = sorted(set(re.findall(r'\{\{face:([a-z-]+)\}\}', out)))
out = re.sub(r'src="\{\{face:([a-z-]+)\}\}"', r'data-face="\1"', out)
assets = ('<script>const FACES=' + json.dumps({f: uri(f) for f in faces}) + ';'
          'document.querySelectorAll("img[data-face]").forEach(i=>i.src=FACES[i.dataset.face]);</script>')
out = out.replace('<script>\n// ASSETS\n</script>', assets)
assert '{{' not in out, out[out.index('{{'):][:60]
(here / 'index.html').write_text(out)
print('built index.html', len(out), 'bytes')
