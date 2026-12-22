#!/usr/bin/env python3
"""Gabungkan index.html + css/ + js/ menjadi SATU berkas HTML (dist/) untuk dibagikan/hosting sederhana.
Pakai:  python3 build.py        -> dist/AI_AGENT_CECEP_single.html
"""
import re, pathlib
root = pathlib.Path(__file__).parent
html = (root / 'index.html').read_text(encoding='utf-8')

def css(m):  return '<style>\n' + (root / m.group(1)).read_text(encoding='utf-8') + '</style>'
def js(m):   return '<script>\n' + (root / m.group(1)).read_text(encoding='utf-8') + '</script>'

html = re.sub(r'<link rel="stylesheet" href="(css/[^"]+)"\s*/>', css, html)
html = re.sub(r'<script src="(js/[^"]+)"></script>', js, html)
out = root / 'dist'; out.mkdir(exist_ok=True)
(out / 'AI_AGENT_CECEP_single.html').write_text(html, encoding='utf-8')
print('OK ->', out / 'AI_AGENT_CECEP_single.html')
