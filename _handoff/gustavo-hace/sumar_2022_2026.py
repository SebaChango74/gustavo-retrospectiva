"""Suma al inventario las obras de 2022-2026 publicadas en index.html.
Uso: python3 sumar_2022_2026.py yearsData.json   (reemplaza las que ya sumó)"""
import json,sys,os,re
A=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(A,'..','..')
Y={str(y['year']):y for y in json.load(open(sys.argv[1]))}
F={}
for l in open(R+'/_handoff/linea-de-tiempo/FUENTES_2022-2026.md'):
    m=re.match(r'\| (\d{4}-\d+) \| .* \| ([\d, ]+) \|',l)
    if m:F[m[1]]=m[2].split(', ')
P='Provincia de Buenos Aires';M='Municipio'
def hito(f,fase,part,nota=None):
    y,n=f.split('-');h=Y[y]['hitos'][int(n)-1];foto=h['images'][0]
    assert os.path.exists(R+'/'+foto),foto
    return dict(ficha=f,año=int(y),fase=fase,participantes=part,fuente=f'https://www.gesell.gob.ar/novedad/{F[f][0]}/x.html',nota=nota,foto=foto,titulo_ficha=h['title'])
O=json.load(open(A+'/obras.json')); O=[o for o in O if not o.get('lote')]
for o in O:o['hitos']=[h for h in o['hitos'] if not(h['año']>=2022)]
by={o['id']:o for o in O}
for i,h in [('circunvalacion',hito('2023-3','terminada',M,'Tercera y última etapa')),
 ('tecnica',hito('2022-3','terminada',M+' y '+P,'Tres aulas taller')),
 ('hospital',hito('2025-8','licitacion',P)),('hospital',hito('2026-3','avance',P)),
 ('cloacas',hito('2026-8','terminada',M,'Paseo 106 y Avenida 23')),
 ('ramblamuelle',hito('2026-11','avance',M,'Luminarias y camino accesible junto al Muelle'))]:by[i]['hitos'].append(h)
N=[('accesossur','Accesos a Mar Azul y Mar de las Pampas','Localidades del sur',None,None,'orientativa',[('2022-1','inauguracion','Nación (Vialidad Nacional) y '+M)]),
('zoonosis','Sede de Zoonosis','Avenida 24 y Paseo 112',112,24,'exacta',[('2022-2','inauguracion',P+' y '+M)]),
('paseo104','Asfalto del Paseo 104','Entre Boulevard y Circunvalación',104,18,'exacta',[('2022-9','terminada',M)]),
('pinar','Acceso al Pinar del Norte','Avenida Buenos Aires y calle 301',None,None,'exacta',[('2022-10','terminada',M+' y Nación (Argentina Hace)')]),
('aguasur','Agua corriente para el sur','Mar de las Pampas, Las Gaviotas y Mar Azul',None,None,'orientativa',[('2022-11','inicio',M+' y '+P)]),
('hockey','Cancha municipal de hockey','Paseo 107 y Avenida 27',107,27,'exacta',[('2023-1','inauguracion',M),('2025-9','inauguracion','')]),
('circunsur','Circunvalación hasta Mar Azul','Del Paseo 139 a Mar Azul',None,22,'orientativa',[('2023-4','avance',M)]),
('accesonorte','Doble vía del Acceso Norte','Acceso Norte',None,None,'exacta',[('2023-5','inauguracion','')]),
('americas','Plaza de las Américas','Avenida 3 entre paseos 132 y 133',132.5,3,'exacta',[('2023-6','terminada',M+' y '+P)]),
('viviendascarmencita','Viviendas La Carmencita','Paseo 108 y Avenida 29',108,29,'exacta',[('2023-7','avance','')]),
('medano','Recuperación del médano','4500 metros de playa',None,0,'orientativa',[('2023-9','avance',M+', '+P+' y Universidad Nacional de Mar del Plata')]),
('capsmarazul','Centro de Salud de Mar Azul','Mar Azul',None,None,'orientativa',[('2023-11','inicio','')]),
('depuradora','Planta depuradora','Predio de ABSA',None,None,'orientativa',[('2023-12','inicio','Nación (ENOHSA) con financiamiento del BID'),('2024-9','paralizada','Nación (ENOHSA) con financiamiento del BID')]),
('saludcarmencita','Centro de Salud La Carmencita','Paseo 103 y Avenida 27',103,27,'exacta',[('2024-1','inauguracion',P+' y '+M)]),
('casaprovincia','Casa de la Provincia','Boulevard entre paseos 137 y 139',138,14,'exacta',[('2024-2','inauguracion',P+' y '+M)]),
('infancias','Casa de las Infancias','Avenida 14 y Paseo 115',115,14,'exacta',[('2024-3','inauguracion',P+' y '+M)]),
('especial501','Escuela Especial 501','Dirección a confirmar',None,None,'a confirmar',[('2024-4','terminada','')]),
('foecyt','Barrio Ex Foecyt, 102 viviendas','Paseo 122 y Avenida 14',122,14,'exacta',[('2022-6','convenio',P+' y '+M),('2024-5','avance',P+' y '+M),('2025-5','terminada',P+' y '+M)]),
('monitoreo','Centro de Monitoreo del sur','Mar de las Pampas',None,None,'orientativa',[('2024-7','inauguracion',M)]),
('avenida6','Asfalto de la Avenida 6','Entre paseos 137 y 139',138,6,'exacta',[('2024-10','terminada',M)]),
('universitario','Centro Universitario','Acceso Sur',None,None,'orientativa',[('2025-1','inauguracion',P+' y '+M)]),
('autovia','Autovía 11','Del Acceso Norte a Mar Azul',None,None,'exacta',[('2025-3','inauguracion',P),('2026-4','inauguracion',P)]),
('lotes','Lotes con Servicios','Pinares del Oeste y Mar Azul',None,None,'orientativa',[('2025-4','avance',M)]),
('comunitario','Centro Comunitario La Carmencita','Paseo 103 y Avenida 30',103,30,'exacta',[('2025-6','inauguracion',P+' y '+M)]),
('illia','Hospital Municipal Arturo Illia','Dirección a confirmar',None,None,'a confirmar',[('2025-7','avance',M),('2026-1','inauguracion',M+' y '+P)]),
('parqueambiental','Parque Ambiental y Vivero','Avenida 31 y Paseo 103 bis',103.5,31,'exacta',[('2025-11','avance',M),('2026-10','avance',M)]),
('secundaria5','Secundaria 5 Mariana Horowitz','Avenida 5 y Paseo 102',102,5,'exacta',[('2026-2','inauguracion',P+' con '+M)]),
('plazamarazul','Plaza de Mar Azul','Mar Azul',None,None,'orientativa',[('2026-9','terminada',M)])]
for i,n,l,p,a,u,hs in N:
    O.append(dict(id=i,nombre=n,lugar=l,paseo=p,avenida=a,ubicacion=u,lote='2022-2026',hitos=[hito(f,s,q or None) for f,s,q in hs]))
assert len({o['id'] for o in O})==len(O)
json.dump(O,open(A+'/obras.json','w'),ensure_ascii=False,indent=1)
print(len(O),'lugares',sum(len(o['hitos'])for o in O),'momentos; sin foto:',[o['id'] for o in O if not any(h['foto'] for h in o['hitos'])],'; sin participantes:',[o['id'] for o in O if any(not h['participantes'] for h in o['hitos'])])
