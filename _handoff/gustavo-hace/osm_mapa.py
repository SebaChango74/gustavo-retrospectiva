"""Convierte los datos de OpenStreetMap (/tmp/osm/all.json, los baja osm_bajar.py) en mapa.json
(metros; x crece al este, y al sur) y ubica cada obra de obras.json en su esquina real."""
import json,re,math,os
A=os.path.dirname(os.path.abspath(__file__))
E=json.load(open('/tmp/osm/all.json'));N={e['id']:e for e in E if e['type']=='node'};W={e['id']:e for e in E if e['type']=='way'}
LA,LO=-37.2627,-56.9790;K=111320*math.cos(math.radians(LA))
xy=lambda la,lo:(round((lo-LO)*K),round((LA-la)*110950))
def simp(p,t):
    if len(p)<3:return p
    (ax,ay),(bx,by)=p[0],p[-1];L=math.hypot(bx-ax,by-ay);d=[(abs((bx-ax)*(ay-y)-(ax-x)*(by-ay))/L if L else math.hypot(x-ax,y-ay)) for x,y in p[1:-1]]
    m=max(d);i=d.index(m)+1
    return simp(p[:i+1],t)[:-1]+simp(p[i:],t) if m>t else [p[0],p[-1]]
pts=lambda w,t=3:simp([xy(N[n]['lat'],N[n]['lon']) for n in w['nodes'] if n in N],t)
C={'trunk':5,'primary':4,'secondary':3,'tertiary':2,'residential':1,'living_street':1,'unclassified':1,'primary_link':3,'secondary_link':2}
S={};calles=[];zonas=[];edif=[];costa=[]
for w in W.values():
    t=w.get('tags',{});h=t.get('highway')
    if h:
        p=pts(w)
        if len(p)>1:calles.append([C.get(h,0),t.get('name',''),p])
        if t.get('name'):S.setdefault(t['name'].lower(),[]).append(w)
    elif t.get('natural')=='coastline':costa.append(pts(w,8))
    elif 'building' in t:edif.append(pts(w,1))
    else:
        for k in('natural','landuse','leisure','aeroway','man_made'):
            if k in t:zonas.append([k+'='+t[k],t.get('name',''),pts(w,4)]);break
def cruce(a,b):
    na=[n for w in S.get(a,[]) for n in w['nodes']];nb={n for w in S.get(b,[]) for n in w['nodes']}
    c=[n for n in na if n in nb and n in N]
    if c:return xy(N[c[0]]['lat'],N[c[0]]['lon']),'esquina'
    q=[xy(N[n]['lat'],N[n]['lon']) for n in na if n in N];r=[xy(N[n]['lat'],N[n]['lon']) for n in nb if n in N]
    if q and r:
        d,u,v=min((math.dist(u,v),u,v) for u in q for v in r)
        if d<250:return (round((u[0]+v[0])/2),round((u[1]+v[1])/2)),'cerca (%d m)'%d
def esquina(p,a):
    ps=[p] if p==int(p) else [int(p),int(p)+1]
    if a==0:a=1
    avs=['boulevard silvio gesell','bulevar silvio gesell','avenida 14'] if a==14 else ['avenida circunvalación','avenida 22'] if a==22 else ['avenida %d'%a]
    r=[]
    for q in ps:
        for v in avs:
            for s in ('paseo %d'%q,):
                c=cruce(s,v)
                if c:r.append(c);break
            else:continue
            break
    if not r:  # la esquina no figura: estimarla con las vecinas (a lo sumo 4 paseos y 3 avenidas)
        v=[]
        for dp in range(1,5):
            for da in range(0,4):
                q=[(cruce('paseo %d'%(ps[0]+x*dp),'avenida %d'%(a+y*da)) or [None])[0] for x in(1,-1) for y in(1,-1)]
                if q[0] and q[3]:v.append(((q[0][0]+q[3][0])/2,(q[0][1]+q[3][1])/2))
                if q[1] and q[2]:v.append(((q[1][0]+q[2][0])/2,(q[1][1]+q[2][1])/2))
            if v:return [round(sum(z[i] for z in v)/len(v)) for i in(0,1)],'estimada'
    if r:return [round(sum(c[0][i] for c in r)/len(r)) for i in(0,1)],r[0][1]
FIJO={'illia':(-37.27036,-56.98784),'especial501':(-37.27569,-56.99705),'cultura':None,'capsmarazul':(-37.34859,-57.03897),'aeropuerto':(-37.2340,-57.0213),'monitoreo':(-37.3266,-57.0241)}
V={'accesonorte':'acceso norte','universitario':'acceso sur','avenida3':'avenida 3','circunvalacion':'avenida circunvalación','autovia':'ruta provincial 11','accesossur':'acceso a mar de las pampas'}
O=json.load(open(A+'/obras.json'));mal=[]
for o in O:
    o.pop('xy',None);r=None
    if FIJO.get(o['id']):r=xy(*FIJO[o['id']]),'punto de OpenStreetMap'
    elif o['paseo'] and o['avenida'] is not None:r=esquina(o['paseo'],int(o['avenida']))
    elif o['id']=='pinar':r=cruce('avenida buenos aires','calle 301')
    elif o['id'] in V:
        a=[n for w in S[V[o['id']]] for n in w['nodes'] if n in N];n=N[a[len(a)//2]];r=xy(n['lat'],n['lon']),'sobre '+V[o['id']]
    if r:o['xy']=list(r[0]);o['xy_origen']=r[1]
    else:mal.append(o['id'])
json.dump(O,open(A+'/obras.json','w'),ensure_ascii=False,indent=1)
json.dump(dict(atribucion='© colaboradores de OpenStreetMap, ODbL',centro=[LA,LO],calles=calles,costa=costa,zonas=zonas,edificios=edif),open(A+'/mapa.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(calles),'calles',len(edif),'edificios',len(zonas),'zonas',len(costa),'costa',os.path.getsize(A+'/mapa.json')//1024,'KB')
print('sin ubicar:',mal);print({o['id']:(o['xy'],o['xy_origen']) for o in O if 'xy' in o})
