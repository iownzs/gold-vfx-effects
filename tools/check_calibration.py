#!/usr/bin/env python3
"""Validate calibration coverage; release gate is intentionally fail-closed."""
import argparse, collections, hashlib, json, pathlib, re, sys
ROOT=pathlib.Path(__file__).resolve().parents[1]
def read(p): return json.loads(p.read_text(encoding="utf-8"))
def check():
    reg=read(ROOT/"calibration/registry.json")["entries"]
    cat=read(ROOT/"catalog.json")
    ids={e["id"] for e in cat["lut"]+cat["vfx"]}
    errors=[]
    if len(reg)!=770 or len(ids)!=770 or {e["id"] for e in reg}!=ids:
        errors.append("Registry must cover every original preset exactly once")
    counts=collections.Counter()
    for e in reg:
        ident=e["id"]; state=e["status"]; counts[state]+=1
        if state not in {"reference_required","calibrating","review_required","verified","failed"}:
            errors.append(f"{ident}: invalid state")
        if not e.get("requiredChecks"): errors.append(f"{ident}: missing checks")
        if state!="verified": continue
        ref=e.get("reference") or {}
        if not all(ref.get(k) for k in ("appVersion","platform","effectName","settings","sourceSha256","referenceSha256")):
            errors.append(f"{ident}: missing reference provenance")
        for key in ("sourceSha256","referenceSha256"):
            if not re.fullmatch(r"[a-f0-9]{64}",str(ref.get(key,""))): errors.append(f"{ident}: invalid {key}")
        review=e.get("review") or {}
        if not all(review.get(k) for k in ("reviewer","date","engineCommit","notes")) or review.get("approved") is not True:
            errors.append(f"{ident}: missing signed-off review")
        if not re.fullmatch(r"[a-f0-9]{40}",str(review.get("engineCommit",""))): errors.append(f"{ident}: invalid engine commit")
        done=set()
        for ev in e.get("evidence",[]):
            if ev.get("result")!="pass": continue
            rel=ev.get("report")
            if not isinstance(rel,str) or not rel:
                errors.append(f"{ident}: missing report path"); continue
            p=(ROOT/rel).resolve()
            if not p.is_relative_to(ROOT/"calibration"/"reports") or not p.is_file():
                errors.append(f"{ident}: missing calibration report {rel}"); continue
            if hashlib.sha256(p.read_bytes()).hexdigest()!=ev.get("sha256"):
                errors.append(f"{ident}: report hash mismatch"); continue
            try: report=read(p)
            except (ValueError,OSError): errors.append(f"{ident}: invalid report"); continue
            if report.get("effectId")!=ident or report.get("engineCommit")!=review.get("engineCommit") or report.get("referenceSha256")!=ref.get("referenceSha256") or report.get("sourceSha256")!=ref.get("sourceSha256"):
                errors.append(f"{ident}: report provenance mismatch"); continue
            if report.get("check")!=ev.get("check") or report.get("result")!="pass" or not report.get("measurements") or not report.get("acceptanceCriteria"):
                errors.append(f"{ident}: missing measured acceptance evidence"); continue
            done.add(ev["check"])
        if set(e["requiredChecks"])-done: errors.append(f"{ident}: incomplete passing evidence")
    return counts,errors
def main():
    ap=argparse.ArgumentParser();ap.add_argument("--release",action="store_true");args=ap.parse_args()
    counts,errors=check()
    print(json.dumps({"total":sum(counts.values()),"states":dict(counts),"errors":errors},indent=2))
    if errors:return 1
    if args.release and counts["verified"]!=770:
        print("Release gate blocked: every effect requires actual reference evidence and review.",file=sys.stderr);return 2
    return 0
if __name__=="__main__":sys.exit(main())
