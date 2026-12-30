# every word a drawing waits for has to be a word she says
import re,sys,pathlib
H=pathlib.Path(__file__).resolve().parents[1]; L={}
for l in (H/'voice/lines.tsv').read_text().splitlines():
    p=l.split('\t')
    if len(p)>=3: L[p[0]]=p[2]
plain=lambda w: re.sub(r"[^a-z0-9']",'',w.lower())
bad=0
for f in sorted((H/'src').glob('*.js')):
    s=f.read_text()
    for m in re.finditer(r"talk\('(\w+)', \{",s):
        i=m.end(); d=1; j=i; q=None; keys=[]; start=i
        while d:
            c=s[j]
            if q:
                if c=='\\': j+=1
                elif c==q: q=None
            elif c in '\'"`': q=c
            elif c in '([{': d+=1
            elif c in ')]}': d-=1
            j+=1
        body=s[i:j-1]
        # top level keys
        d=0;q=None;k=0;seg=0;parts=[]
        while k<len(body):
            c=body[k]
            if q:
                if c=='\\': k+=1
                elif c==q: q=None
            elif c in '\'"`': q=c
            elif c in '([{': d+=1
            elif c in ')]}': d-=1
            elif c==',' and d==0: parts.append(body[seg:k]); seg=k+1
            k+=1
        parts.append(body[seg:])
        W=[plain(w) for w in L.get(m[1],'').split(' ')]; last=-1
        if m[1] not in L: print(f.name,m[1],'no such line'); bad+=1; continue
        for p in parts:
            km=re.match(r"\s*(?:'([^']*)'|\"([^\"]*)\"|([\w$]+))\s*:",p)
            if not km: continue
            key=km[1] or km[2] or km[3]
            if key=='0': continue
            w,_,n=key.partition('*'); n=int(n or 1); a=-1
            for _ in range(n):
                try: a=W.index(plain(w),a+1)
                except ValueError: a=None; break
            if a is None: print(f.name,m[1],'has no',key,'|',L[m[1]]); bad+=1; continue
            if a<last: print(f.name,m[1],'out of order',key)
            last=a
            for b in re.finditer(r"by: (?:'([^']*)'|\"([^\"]*)\")",p):
                t=b[1] or b[2]; w,_,n=t.partition('*')
                if W.count(plain(w))<int(n or 1): print(f.name,m[1],'by',t,'isnt in it'); bad+=1
print('bad',bad)
