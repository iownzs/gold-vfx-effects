import json, hashlib, zipfile
from pathlib import Path, PurePosixPath
root=Path(__file__).resolve().parents[1]
seen=set()
for i in (1,2):
    with zipfile.ZipFile(root/'imports'/f'gold-vfx-part-{i}.zip') as z:
        for item in z.infolist():
            if item.is_dir(): continue
            p=PurePosixPath(item.filename)
            if p.is_absolute() or '..' in p.parts or '\\' in item.filename or item.filename in seen:
                raise SystemExit('Invalid archive path')
            if p.parts[0] not in ('LUTs','VFX') and item.filename not in ('index.html','engine.js','advanced.js','audio.js','tracking.js','lut.js','catalog.js','catalog.json','lut_catalog.json','vfx_catalog.json','test_results.json','PREVIEW_GUIDE.md'):
                raise SystemExit('Unexpected file '+item.filename)
            seen.add(item.filename)
            dest=root.joinpath(*p.parts)
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_bytes(z.read(item))
catalog=json.loads((root/'catalog.json').read_text())
effects=[]
for typ,key in [('lut','lut'),('preset','vfx')]:
    for e in catalog[key]:
        data=(root/e['path']).read_bytes()
        effects.append({**e,'type':typ,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()})
assert len(effects)==770 and len({e['id'] for e in effects})==770 and len({e['path'] for e in effects})==770
for name,data in [('manifest.json',dict(schemaVersion=1,version='2.0.0',status='ready',effects=effects)),('version.json',dict(schemaVersion=1,version='2.0.0',status='ready',availablePresets=770)),('checksums.json',{e['path']:e['sha256'] for e in effects})]:
    (root/name).write_text(json.dumps(data,indent=2)+'\n',encoding='utf-8')
p=root/'README.md'
p.write_text(p.read_text().replace('Repository setup in progress. The original 770-preset archive has not yet been imported; hosting is not live.','770 presets imported. Pages activation and live endpoint verification may still be required.'))
print('Imported 770 presets.')
