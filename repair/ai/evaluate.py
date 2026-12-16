import sys
from app import read,Query,generate,search,recall
def report(group,cases,fn):
    hit=supported=refused=known=0
    for q,ids in cases:
        x=Query(q=q)
        hits=fn(x)
        out=generate(x,hits)
        found=any(r['id'] in ids for r in hits)
        ok=out['source'] in ids and any(out['source']==r['id'] and out['answer']==r['text'] for r in hits)
        if ids:
            known+=1
            hit+=found
            supported+=ok
        else:
            ok=out['source'] is None
            refused+=ok
        if not ok: print('failure',q,ids,[r['id'] for r in hits],out)
    print(f'fixture {group} {fn.__name__} Hit@3={hit}/{known} supported={supported}/{known} refuse={refused}/{len(cases)-known}')
for f in (search,recall):
    dev=read('dev')
    report('dev',dev,f)
    if '--frozen' in sys.argv:
        sealed=read('sealed')
        report('sealed',sealed,f)
        report('all',dev+sealed,f)
