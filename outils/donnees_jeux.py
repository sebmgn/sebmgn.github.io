"""Construit les données de jeux/commun/donnees à partir de sources ouvertes.
Usage : python3 outils/donnees_jeux.py DOSSIER, avec dans DOSSIER : countries (mledoze/countries), co2.csv et energy.csv (Our World in Data),
gold.csv, brent.csv, ppm.csv, temp.csv (github.com/datasets), placesfull.json (Natural Earth 10m populated places)."""
import csv,json,os,sys
from collections import defaultdict
ici=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,ici)
from textes import *
D=sys.argv[1]; R=os.path.join(ici,'..','jeux'); S=os.path.join(R,'commun','donnees')
def ecrire(n,o):
    with open(os.path.join(S,n),'w') as f: json.dump(o,f,ensure_ascii=False,separators=(',',':'))
    print(n,os.path.getsize(os.path.join(S,n)))
def ch(n): return os.path.join(D,n)
G=json.load(open(os.path.join(R,'globe','data.json'))); M={m['id']:m for m in G['maps']}
P=json.load(open(ch('countries')))
lieux=[x['properties'] for x in json.load(open(ch('placesfull.json')))['features']]
def adresse(m):
    if 'Banque mondiale' in m['s']: return 'https://data.worldbank.org/indicator/'+m['id'].upper().replace('_','.')
    if 'FAO' in m['s']: return 'https://www.fao.org/faostat/'
    if 'CIA' in m['s']: return 'https://www.cia.gov/the-world-factbook/'
    return '../globe/'

# --- Pays
def precision(m):
    """Un rang « par habitant » ou « en % du PIB » doit le dire"""
    u=m.get('u') or ''
    if u=='% du PIB': return ', en part du PIB'
    return ' '+u if u.startswith(('pour ','par ')) and ' par ' not in m['t'] else ''
NOMS={'CZ':'Tchéquie','CV':'Cap-Vert','CG':'Congo-Brazzaville','CD':'Congo-Kinshasa','MU':'Maurice','PW':'Palaos','VN':'Viêt Nam','NG':'Nigeria','SA':'Arabie saoudite','CY':'Chypre','ST':'Sao Tomé-et-Principe','SR':'Suriname','VA':'Vatican','SB':'Îles Salomon'}
CAP={'ZA':'Pretoria','BO':'Sucre','CI':'Yamoussoukro','BJ':'Porto-Novo','LK':'Sri Jayawardenapura-Kotte','NL':'Amsterdam','TZ':'Dodoma','MM':'Naypyidaw','KZ':'Astana','BI':'Gitega','IL':'Jérusalem','SZ':'Mbabane','MY':'Kuala Lumpur','NG':'Abuja','US':'Washington','MC':'Monaco','VA':'Vatican','GT':'Guatemala','KW':'Koweït','PA':'Panama','MX':'Mexico','SG':'Singapour','LU':'Luxembourg','DJ':'Djibouti','SM':'Saint-Marin','IN':'New Delhi'}
REG={'Northern Africa':'Afrique du Nord','Western Africa':"Afrique de l'Ouest",'Middle Africa':'Afrique centrale','Eastern Africa':"Afrique de l'Est",'Southern Africa':'Afrique australe','North America':'Amérique du Nord','Central America':'Amérique centrale','Caribbean':'Caraïbes','South America':'Amérique du Sud','Eastern Asia':"Asie de l'Est",'South-Eastern Asia':'Asie du Sud-Est','Southern Asia':'Asie du Sud','Central Asia':'Asie centrale','Western Asia':'Moyen-Orient et Caucase','Australia and New Zealand':'Océanie','Melanesia':'Océanie','Micronesia':'Océanie','Polynesia':'Océanie'}
cap={}
for x in lieux:
    if x['FEATURECLA']=='Admin-0 capital': cap.setdefault(x['ADM0_A3'],x['NAME_FR'])
A3={p['cca3']:p['cca2'] for p in P}; N3={p['ccn3']:p['cca2'] for p in P}; pays={}
for p in P:
    if not (p['independent'] and p['unRegionalGroup']): continue
    k=p['cca2']; pays[k]={'n':NOMS.get(k,p['translations']['fra']['common']),'c':CAP.get(k) or cap.get(p['cca3']) or p['capital'][0],'r':'Europe' if p['region']=='Europe' else REG[p['subregion']],'v':[A3[b] for b in p['borders']]}
for k,v in pays.items(): v['v']=[b for b in v['v'] if b in pays]

# --- Comparaisons (Plus grand, plus petit)
TH=[('sp_pop_totl','Lequel est le plus peuplé ?','pop'),('ag_srf_totl_k2','Lequel est le plus vaste ?','sup'),('ny_gdp_pcap_cd','Où le PIB par habitant est-il le plus élevé ?','pib'),
('ny_gdp_mktp_cd','Lequel a la plus grosse économie ?',''),('sp_dyn_le00_in','Où vit-on le plus longtemps ?',''),('sp_dyn_tfrt_in','Où fait-on le plus d\'enfants par femme ?',''),('en_pop_dnst','Lequel est le plus densément peuplé ?',''),
('fbs_coffee_and_products','Où consomme-t-on le plus de café par personne ?',''),('fbs_meat','Où mange-t-on le plus de viande par personne ?',''),('fbs_rice_and_products','Où mange-t-on le plus de riz par personne ?',''),('fbs_potatoes_and_products','Où mange-t-on le plus de pommes de terre par personne ?',''),
('cheese_all_kinds_production','Lequel produit le plus de fromage ?',''),('wine_production','Lequel produit le plus de vin ?',''),('coffee_green_production','Lequel produit le plus de café ?',''),('bananas_production','Lequel récolte le plus de bananes ?',''),('potatoes_production','Lequel récolte le plus de pommes de terre ?',''),
('fb_whs','Lequel a le plus de sites au patrimoine mondial de l\'Unesco ?',''),('fb_high','Lequel a le point culminant le plus haut ?',''),('ag_lnd_frst_zs','Lequel est le plus couvert de forêt, en part du territoire ?',''),('ag_lnd_prcp_mm','Où pleut-il le plus ?',''),
('sm_pop_totl_zs','Où la part d\'immigrés est-elle la plus forte ?',''),('sp_pop_65up_to_zs','Où la part des 65 ans et plus est-elle la plus forte ?',''),('en_ghg_co2_pc_ce_ar5','Où émet-on le plus de CO2 par habitant ?',''),('sh_prv_smok','Où y a-t-il la plus grande part de fumeurs ?',''),
('sp_jo_ete','Lequel a gagné le plus de médailles aux JO d\'été ?',''),('sheep_stocks','Lequel a le plus de moutons ?','')]
pop=M['sp_pop_totl']['v']; connus={k for n,k in N3.items() if k in pays and pop.get(n,0)>2.5e6}|{'IS','LU','MT','CY','EE','MC','BT','SI','LV','BW'}
# La Banque mondiale compte les eaux territoriales ou l'outre-mer de certains pays : superficie du CIA World Factbook, sans ces ajouts (France et Norvège sans leurs territoires lointains, Serbie sans le Kosovo)
SUP={'AE':83600,'CA':9984670,'DO':48670,'FR':551500,'HR':56594,'IR':1648195,'MC':2,'NO':323802,'RS':77474,'SE':450295}
stats=[]
for i,q,g in TH:
    m=M[i]; v={N3[n]:x for n,x in m['v'].items() if N3.get(n) in connus and x}
    if g=='sup': v.update(SUP)
    assert len(v)>25,(i,len(v)); stats.append({'id':i,'q':q,'u':m['u'],'y':m['y'],'s':m['s']+(' et CIA World Factbook' if g=='sup' else ''),'l':adresse(m),'g':g,'v':v})
ecrire('stats.json',stats)

# --- Pays en 5 indices : le meilleur rang mondial de chaque pays
tristes=('mort','sous-alim','tuberc','menac','adolesc','diab','chôm','Croissance','aide au','inflation','inégal','taux d','vaccin','accès','achèv','durée','personnes à charge','crédit','épargne','CO2 du','CO2 de','déforest','torchage','buts encaiss','séances','nombre de matchs','pourcentage de victoires','buts marqués par match','part des','part de femmes','part du','prélèv','indice','poids','dépenses','importations','inscriptions','départs en','part de ','part d','ressources','par dollar','cumul','L\'argent','naissances','croissance','pesticides','engrais')
ordre=lambda r:'1er' if r==1 else f'{r}e'
best={}
for m in G['maps']:
    if any(t.lower() in m['t'].lower() for t in tristes): continue
    r=sorted(((x,N3.get(n)) for n,x in m['v'].items() if N3.get(n) in pays),reverse=True)
    for j,(x,k) in enumerate(r[:25]):
        if j and r[j-1][0]==x: continue
        best.setdefault(k,[]).append((j+1,m))
for k,v in pays.items():
    c=sorted(best.get(k,[]),key=lambda a:a[0])[:3]
    if c and k in PLATS: v['s']=[[f"{ordre(a)} mondial pour {m['t'][0].lower()+m['t'][1:]}{precision(m)}",f"{m['s']}, {m['y']}"] for a,m in c]; v['p']=PLATS[k]
print('pays jouables',sum('p' in v for v in pays.values()),'sans stat',[k for k in PLATS if 'p' not in pays[k]])
ecrire('pays.json',pays)

# --- Villes
def ville(x): return [x['NAME_FR'] or x['NAME'],round(x['LATITUDE'],3),round(x['LONGITUDE'],3),A3.get(x['ADM0_A3'],'')]
sans={'Amaravati','Howrah','New Delhi','Genève'}
monde=[x for x in lieux if (x['SCALERANK']<=1 or x['POP_MAX']>4e6 or (x['FEATURECLA']=='Admin-0 capital' and x['POP_MAX']>9e5)) and x['NAME_FR'] not in sans]
EU='ALB AND AUT BEL BGR BIH BLR CHE CYP CZE DEU DNK ESP EST FIN FRA GBR GRC HRV HUN IRL ISL ITA LTU LUX LVA MDA MKD MLT MNE NLD NOR POL PRT ROU SRB SVK SVN SWE UKR'.split()
pl='Édimbourg Cardiff Porto Turin Stuttgart Toulouse Lille Strasbourg Anvers Göteborg Saragosse Gênes Bologne Bari Cagliari Split Dubrovnik Salzbourg Innsbruck Graz Wrocław Poznań Galway Cork Bruges Gand Liège Bâle Brême Hanovre Cluj-Napoca Timișoara Varna Bergen Aalborg Malmö'.split()
europe=[x for x in lieux if x['ADM0_A3'] in EU and x['NAME_FR'] and (x['SCALERANK']<=4 or x['NAME_FR'] in pl) and 34<x['LATITUDE']<71 and -25<x['LONGITUDE']<41]
france=[x for x in lieux if x['ADM0_A3']=='FRA' and 41<x['LATITUDE']<52 and -6<x['LONGITUDE']<10 and x['POP_MAX']>41000 and x['NAME_FR'] not in('Melun','Versailles')]
def uni(l):
    vu={}; [vu.setdefault(v[0],v) for v in map(ville,sorted(l,key=lambda x:-x['POP_MAX']))]; return list(vu.values())
V={'monde':uni(monde),'europe':uni(europe),'france':uni(france)}; print({k:len(v) for k,v in V.items()}); ecrire('villes.json',V)

# --- Chiffres
C=[{'q':q,'v':v,'u':u,'s':s,'l':l,'n':n} for q,v,u,s,l,n in CHIFFRES]
for i,p,q,u,n in CHIFFRES_GLOBE:
    m=M[i]; C.append({'q':q,'v':round(m['v'][p],2),'u':u,'s':f"{m['s']}, {m['y']}",'l':adresse(m),'n':n})
ecrire('chiffres.json',C)
ecrire('evenements.json',[[a,t,l] for a,t,l in EVENEMENTS])
ecrire('anecdotes.json',{'vrai':VRAI,'faux':FAUX})

# --- Courbes
def owid(f,p,c,a,b=2100,k=1,pas=1): return [[int(r['year']),round(float(r[c])*k,3)] for r in csv.DictReader(open(ch(f))) if r['country']==p and r[c] and a<=int(r['year'])<=b and (int(r['year'])-a)%pas==0]
def an(f,a):
    t=defaultdict(list)
    for r in csv.DictReader(open(ch(f))): t[int(r['Date'][:4])].append(float(r['Price']))
    return [[y,round(sum(v)/len(v),1)] for y,v in sorted(t.items()) if a<=y<=2025]
def pts(s): return [[int(a),float(b)] for a,b in (x.split(',') for x in s.split())]
gr='https://ourworldindata.org/grapher/'; O='Our World in Data'; co='https://github.com/owid/co2-data'; en='https://github.com/owid/energy-data'
temp=[[int(r['Year']),round(float(r['Mean']),2)] for r in csv.DictReader(open(ch('temp.csv'))) if r['Source']=='GISTEMP']
ppm=[[int(r['Year']),float(r['Mean'])] for r in csv.DictReader(open(ch('ppm.csv')))]
K=[
('L\'espérance de vie en France','ans',pts('1900,45.1 1914,38.23 1918,34.84 1920,51.82 1930,56.8 1940,49.6 1944,47.17 1950,66.3819 1955,68.4442 1960,70.3675 1965,71.1067 1970,72.0915 1975,72.9001 1980,74.2335 1985,75.309 1990,76.8351 1995,77.8715 2000,79.0438 2005,80.3367 2010,81.4047 2015,82.1487 2020,82.1993 2023,83.3253'),1930,O,gr+'life-expectancy','Presque deux fois plus longue qu\'en 1900, malgré deux creux de guerre.'),
('Le nombre d\'enfants par femme en France','enfants',pts('1950,2.965 1955,2.699 1960,2.735 1964,2.88 1970,2.481 1975,1.935 1980,1.951 1985,1.816 1990,1.782 1993,1.661 2000,1.876 2005,1.916 2010,2.017 2015,1.927 2020,1.785 2023,1.639'),1964,O,gr+'children-born-per-woman','La remontée des années 2000 s\'est arrêtée après 2010.'),
('Les heures travaillées par an en France','heures',pts('1870,3168 1880,3165 1890,3119 1900,3115 1913,2933 1929,2198 1938,1760 1950,2350.96 1955,2292.05 1960,2188.48 1965,2153.16 1970,1992.51 1975,1862.6 1980,1775.7 1985,1622.99 1990,1622.14 1995,1579.08 2000,1542.14 2005,1518.59 2010,1528.03 2015,1504.33 2020,1390.85 2023,1487.1'),1913,O,gr+'annual-working-hours-per-worker','On travaille deux fois moins d\'heures qu\'en 1870. Le creux de 2020, c\'est le Covid.'),
('Le CO2 émis par habitant en France','tonnes',owid('co2.csv','France','co2_per_capita',1950),1970,O,co,'Le maximum date des années 1970.'),
('La part du nucléaire dans l\'électricité française','%',owid('energy.csv','France','nuclear_share_elec',1985),1995,O,en,'Le creux de 2022 vient des nombreux réacteurs arrêtés cette année-là.'),
('Le charbon consommé en France','TWh',owid('energy.csv','France','coal_consumption',1965),1980,O,en,'Dix fois moins qu\'en 1965.'),
('La mortalité des enfants de moins de 5 ans dans le monde','%',pts('1800,42.8 1810,42.5 1820,42.1 1830,42.2 1840,42.1 1850,42 1860,42.9 1870,41.9 1880,41.6 1890,41.5 1900,40.9 1910,36.4 1920,34.4 1930,31.6 1940,27.9 1950,24.7 1955,22.3 1960,20.2 1965,15.1 1970,14.2 1975,13.1 1980,11.9 1985,10.63 1990,9.35 1995,8.75 2000,7.67 2005,6.23 2010,5.06 2015,4.29 2020,3.92 2024,3.74'),1900,O,gr+'child-mortality','En 1800, plus de quatre enfants sur dix mouraient avant 5 ans.'),
('La population mondiale','milliards',owid('co2.csv','World','population',1800,2020,1e-9,10)+owid('co2.csv','World','population',2025,2025,1e-9),1920,O,co,'Elle a quadruplé en un siècle environ.'),
('Le CO2 dans l\'air, à Hawaï','ppm',ppm,1980,'NOAA, Mauna Loa','https://github.com/datasets/co2-ppm','La hausse ne ralentit pas : elle accélère.'),
('L\'écart de température de la planète','°C',temp,1970,'NASA, GISTEMP','https://github.com/datasets/global-temp','Par rapport à la moyenne 1951-1980.'),
('Le prix de l\'once d\'or','$',an('gold.csv',1970),1990,'World Bank, via DataHub','https://github.com/datasets/gold-prices','Moyenne de chaque année, sans tenir compte de l\'inflation.'),
('Le prix du baril de pétrole (Brent)','$',an('brent.csv',1987),2000,'EIA, via DataHub','https://github.com/datasets/oil-prices','Deux sommets, en 2008 et au début des années 2010.'),
('L\'électricité solaire produite dans le monde','TWh',owid('energy.csv','World','solar_electricity',2000),2012,O,en,'Presque rien en 2000. C\'est une des croissances les plus rapides de l\'énergie.'),
('Les objets lancés dans l\'espace chaque année','objets',pts('1990,170 1995,105 2000,121 2005,72 2010,121 2011,129 2012,134 2013,210 2014,241 2015,222 2016,221 2017,456 2018,452 2019,586 2020,1274 2021,1814 2022,2479 2023,2903 2024,2849 2025,4510'),2012,O,gr+'yearly-number-of-objects-launched-into-outer-space','Les grandes constellations de satellites ont tout changé.'),
('Les têtes nucléaires dans le monde','têtes',pts('1945,6 1950,374 1955,3267 1960,22144 1965,38419 1970,38799 1975,47769 1980,55352 1985,64408 1986,70374 1990,61229 1995,42366 2000,34004 2005,28358 2010,21234 2015,15795 2020,13145 2025,12241 2026,12187'),1965,O,gr+'nuclear-warhead-stockpiles-lines','Le sommet est en 1986, en pleine guerre froide.'),
('Le CO2 émis par habitant en Chine','tonnes',owid('co2.csv','China','co2_per_capita',1960),1990,O,co,'Depuis 2009, un Chinois émet en moyenne plus qu\'un Français.'),
]
ecrire('courbes.json',[dict(zip(('t','u','p','d','s','l','n'),k)) for k in K])
for k in K: print(k[0],k[2][0],max(k[2],key=lambda a:a[1]),k[2][-1])
