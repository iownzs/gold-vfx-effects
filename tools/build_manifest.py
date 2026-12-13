import hashlib, json
from pathlib import Path
root = Path(__file__).resolve().parents[1]
effects = []
for folder, ext in [('LUTs','.cube'),('VFX','.json')]:
    for p in sorted((root/folder).rglob('*'+ext)):
        rel = p.relative_to(root).as_posix()
        data = p.read_bytes()
        effects.append(dict(id=rel,path=rel,name=p.stem,category=p.parent.name,type='lut' if ext=='.cube' else 'preset',bytes=len(data),sha256=hashlib.sha256(data).hexdigest()))
if len(effects)!=770:
    raise SystemExit(f'Expected 770 effects, found {len(effects)}')
def write(name,obj):
    (root/name).write_text(json.dumps(obj,indent=2)+'\n',encoding='utf-8')
write('manifest.json',dict(schemaVersion=1,version='2.0.0',status='ready',effects=effects))
write('version.json',dict(schemaVersion=1,version='2.0.0',status='ready',availablePresets=len(effects),expectedPresets=770))
write('checksums.json',{e['path']:e['sha256'] for e in effects})
print(f'Indexed {len(effects)} effects')
