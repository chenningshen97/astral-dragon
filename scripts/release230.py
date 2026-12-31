"""Regenerate the shipping asset ledger and check the three web entries.
This is an inventory for manual clearance, never a license determination.
"""
import csv
import hashlib
import json
from pathlib import Path
import re

root = Path(__file__).resolve().parent.parent
manifest = (root / 'sw.js').read_text('utf-8')
files = re.findall(r'"\./([^"]+)"', manifest)
index = (root / 'index.html').read_bytes()
for entry in ('play.html', 'battle.html'):
    if (root / entry).read_bytes() != index:
        raise SystemExit('stale '+entry)
version = json.loads((root / 'package.json').read_text('utf-8'))['version']
if version not in index.decode('utf-8'):
    raise SystemExit('title and package versions differ')
digest = hashlib.sha256()
for name in files:
    digest.update(name.encode())
    digest.update((root / name).read_bytes())
tag = digest.hexdigest()[:14]
if ':' + tag + "'" not in manifest:
    raise SystemExit('run python3 scripts/cache.py before packaging')
media = sorted(p for p in (root / 'art').rglob('*') if p.is_file() and p.suffix != '.md')
def source(name):
    if name.startswith('art/audio/'):
        return '历史音效，见 art/audio/AUDIO_CREDITS.md', '复核原始许可与出处'
    if name == 'art/firstBell230.mp3':
        return 'Sound 生成的原创标题配乐', '保留生成记录并核对使用条款'
    if name.endswith(('230.webp', '231.webp', '232.webp', '240.webp', '241.webp')):
        return '本版 AI 辅助生成美术', '保留生成记录并核对使用条款'
    if name.endswith('.mp4'):
        return '历史武器演出影片', '核对原画、模型服务和声音授权'
    return '继承素材', '待逐件核对权属'
with (root / 'docs' / 'assets230.csv').open('w', encoding='utf-8-sig', newline='') as out:
    csvout = csv.writer(out,lineterminator='\n')
    csvout.writerow(['素材','字节数','SHA-256','制作或登记来源','发布前复核'])
    for path in media:
        name = path.relative_to(root).as_posix()
        if name not in files:
            raise SystemExit('uncached asset '+name)
        data = path.read_bytes()
        csvout.writerow([name, len(data), hashlib.sha256(data).hexdigest(), *source(name)])
print(version, tag, len(files), 'cached files,',len(media), 'media assets')
