import subprocess,json,os
E={}
def get(a,b,c,d,z=0):
    f=f'/tmp/osm/t_{a:.4f}_{b:.4f}_{c:.4f}_{d:.4f}.json'
    if not os.path.exists(f):
        r=subprocess.run(['curl','-s','-m','90','-H','Accept: application/json','-A','map-fetch/1.0','-o',f,'-w','%{http_code}',f'https://api.openstreetmap.org/api/0.6/map?bbox={a:.4f},{b:.4f},{c:.4f},{d:.4f}'],capture_output=True,text=True)
        if r.stdout!='200':
            print(r.stdout,open(f).read()[:120] if os.path.exists(f) else '');os.path.exists(f) and os.remove(f)
            if r.stdout=='400' and z<3:
                m=(b+d)/2;get(a,b,c,m,z+1);get(a,m,c,d,z+1)
            return
    for e in json.load(open(f))['elements']:E[e['type'],e['id']]=e
y=-37.42
while y<-37.20:
    get(-57.08,y,-56.93 if y>-37.34 else -56.97,y+.04);y+=.04
json.dump(list(E.values()),open('/tmp/osm/all.json','w'))
import collections
print(len(E),collections.Counter((k,e['tags'][k]) for e in E.values() for k in('highway','natural','landuse','leisure','aeroway','place','man_made') if k in e.get('tags',{})).most_common(40))
print('edificios',sum('building' in e.get('tags',{}) for e in E.values()))
n=collections.Counter(e['tags']['name'] for e in E.values() if 'name' in e.get('tags',{}) and 'highway' in e['tags']);print(len(n),sorted(n))
for e in E.values():
    t=e.get('tags',{})
    if t.get('name') and any(k in t for k in('amenity','man_made','place','tourism')) and t.get('amenity') not in('restaurant','cafe','bar','fast_food','pharmacy','bank','fuel') and t.get('tourism') not in('hotel','apartment','guest_house','camp_site','hostel','chalet'):
        q=e if e['type']=='node' else E.get(('node',(e.get('nodes')or[0])[0]),{});print(t['name'],'|',t.get('amenity')or t.get('man_made')or t.get('place')or t.get('tourism'),'|',t.get('addr:street',''),q.get('lat'),q.get('lon'))
