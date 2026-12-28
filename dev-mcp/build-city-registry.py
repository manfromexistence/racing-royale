#!/usr/bin/env python3
"""Build Racing Royale — World Edition city registry and per-city configs.

Reads inspirations/cities-with-countries.json, inspirations/clone-log.csv and the
cloned Slop City repos, then writes public/cities/index.json and one city.json
per cloned city (preserving curated city.json files that already exist).
"""
import csv
import html
import json
import math
import os
import re
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INSPIRATIONS = os.path.join(ROOT, 'inspirations')
REPOS = os.path.join(INSPIRATIONS, 'slop-city-repos')
CITIES_DIR = os.path.join(ROOT, 'public', 'cities')

COUNTRY_META = {
    'Argentina': ('AR', '🇦🇷', 'South America', 'right'),
    'Australia': ('AU', '🇦🇺', 'Oceania', 'left'),
    'Bangladesh': ('BD', '🇧🇩', 'Asia', 'left'),
    'Belgium': ('BE', '🇧🇪', 'Europe', 'right'),
    'Brazil': ('BR', '🇧🇷', 'South America', 'right'),
    'Canada': ('CA', '🇨🇦', 'North America', 'right'),
    'China': ('CN', '🇨🇳', 'Asia', 'right'),
    'Czechia': ('CZ', '🇨🇿', 'Europe', 'right'),
    'Denmark': ('DK', '🇩🇰', 'Europe', 'right'),
    'Finland': ('FI', '🇫🇮', 'Europe', 'right'),
    'France': ('FR', '🇫🇷', 'Europe', 'right'),
    'Germany': ('DE', '🇩🇪', 'Europe', 'right'),
    'India': ('IN', '🇮🇳', 'Asia', 'left'),
    'Iran': ('IR', '🇮🇷', 'Asia', 'right'),
    'Japan': ('JP', '🇯🇵', 'Asia', 'left'),
    'Kenya': ('KE', '🇰🇪', 'Africa', 'left'),
    'Mexico': ('MX', '🇲🇽', 'North America', 'right'),
    'Netherlands': ('NL', '🇳🇱', 'Europe', 'right'),
    'New Zealand': ('NZ', '🇳🇿', 'Oceania', 'left'),
    'Nigeria': ('NG', '🇳🇬', 'Africa', 'right'),
    'Norway': ('NO', '🇳🇴', 'Europe', 'right'),
    'Poland': ('PL', '🇵🇱', 'Europe', 'right'),
    'Russia': ('RU', '🇷🇺', 'Europe', 'right'),
    'Saudi Arabia': ('SA', '🇸🇦', 'Asia', 'right'),
    'Singapore': ('SG', '🇸🇬', 'Asia', 'left'),
    'South Korea': ('KR', '🇰🇷', 'Asia', 'right'),
    'Spain': ('ES', '🇪🇸', 'Europe', 'right'),
    'Switzerland': ('CH', '🇨🇭', 'Europe', 'right'),
    'Thailand': ('TH', '🇹🇭', 'Asia', 'left'),
    'Türkiye': ('TR', '🇹🇷', 'Europe', 'right'),
    'UAE': ('AE', '🇦🇪', 'Asia', 'right'),
    'UK': ('GB', '🇬🇧', 'Europe', 'left'),
    'USA': ('US', '🇺🇸', 'North America', 'right'),
    'Zimbabwe': ('ZW', '🇿🇼', 'Africa', 'left'),
}

# Normalize country names so Hong Kong, China and Taiwan, China belong to China.
COUNTRY_ALIAS = {
    'Taiwan': 'China',
    'United Kingdom': 'UK',
    'South Korea': 'South Korea',
}

CITY_ALIAS = {
    'new-york': ('nyc', 'NYC'),
    'z-rich': ('zurich', 'ZRH'),
    'val-ncia': ('valencia', 'VAL'),
    'kahramanmara': ('kahramanmaras', 'KMR'),
    'ciudad-obreg-n': ('ciudad-obregon', 'COB'),
    'donostia-san-sebasti-n': ('donostia', 'DON'),
    'goi-nia': ('goiania', 'GOI'),
    'hong-kong': ('hong-kong', 'HKG'),
    'santa-fe': ('santa-fe', 'SF'),
    'indore': ('indore', 'IND'),
    'dhaka': ('dhaka', 'DAC'),
    'auckland': ('auckland', 'AKL'),
    'berlin': ('berlin', 'BER'),
    'london': ('london', 'LON'),
    'singapore': ('singapore', 'SG'),
    'tehran': ('tehran', 'TH'),
    'utrecht': ('utrecht', 'UTR'),
    'warsaw': ('warsaw', 'WAW'),
    'wuhan': ('wuhan', 'WH'),
    'zurich': ('zurich', 'ZH'),
}

# Left-hand traffic overrides for specific countries / cities.
LEFT_COUNTRIES = {c for c, m in COUNTRY_META.items() if m[3] == 'left'}
# Hong Kong, China is left-hand traffic (merged into China above).
LEFT_CITY_OVERRIDES = {'hong-kong'}

FEATURED = ['dhaka', 'indore', 'nyc']

# Known real-world landmarks used when a cloned repo does not expose its own.
FALLBACK_PLACES = {
    'new-york': ['Times Square', 'Central Park', 'Empire State Building', 'Brooklyn Bridge', 'Wall Street'],
    'abuja': ['Aso Rock', 'Jabi Lake', 'Wuse Market', 'National Mosque'],
    'kaduna': ['Kaduna Central Market', 'Ahmadu Bello Way', 'Kaduna River Bridge', 'Murtala Ramat Mohammed Square'],
    'harare': ['Heroes Acre', 'Harare Gardens', 'Sam Levy Village', 'Eastgate Centre'],
    'nairobi': ['Kenyatta Avenue', 'KICC', 'Uhuru Park', 'Westlands', 'Maasai Ostrich'],
    'bangkok': ['Grand Palace', 'Wat Arun', 'King Power Mahanakhon', 'Siam Square', 'Lumphini Park', 'ICONSIAM'],
    'daejeon': ['Daejeon Station', 'Hanbat Arboretum', 'DCC', 'Yuseong Hot Springs'],
    'dubai': ['Burj Khalifa', 'Dubai Mall', 'Palm Jumeirah', 'Dubai Marina', 'Museum of the Future'],
    'guangzhou': ['Canton Tower', 'Pearl River', 'Shamian Island', 'Tianhe Sports Center'],
    'hong-kong': ['Victoria Harbour', 'Central', 'Tsim Sha Tsui', 'Star Ferry', 'Mong Kok'],
    'indore': ['Rajwada Palace', 'Chappan Dukan', 'Regal Square', 'Lal Bagh Palace', 'Sarafa Bazaar'],
    'xining': ['Dongguan Mosque', 'Tangdao 736', 'Haier Plaza', 'Qinghai Lake Road'],
    'wuhan': ['Yellow Crane Tower', 'East Lake', 'Jianghan Road', 'Wuhan Yangtze Bridge'],
    'tokyo': ['Shibuya Crossing', 'Tokyo Tower', 'Shinjuku', 'Sensoji Temple', 'Akihabara'],
    'niseko': ['Grand Hirafu', 'Niseko Village', 'Hirafu Gondola', 'Hanazono'],
    'riyadh': ['Kingdom Centre', 'Al Faisaliah Tower', 'Diriyah', 'Riyadh Boulevard'],
    'tehran': ['Azadi Tower', 'Milad Tower', 'Golestan Palace', 'Valiasr Street', 'Tehran Grand Bazaar'],
    'seoul': ['Gyeongbokgung', 'Namsan Tower', 'Gangnam', 'Myeongdong', 'Han River'],
    'shanghai': ['The Bund', 'Oriental Pearl Tower', 'Nanjing Road', 'Lujiazui', 'Yu Garden'],
    'shenzhen': ['Ping An Finance Centre', 'Civic Center', 'Windows of the World', 'Nanshan'],
    'singapore': ['Marina Bay Sands', 'Raffles Place', 'Orchard Road', 'Clarke Quay', 'Gardens by the Bay'],
    'taipei': ['Taipei 101', 'Ximending', 'Chiang Kai-Shek Memorial Hall', 'Xinyi District'],
    'barcelona': ['Sagrada Familia', 'Park Guell', 'La Rambla', 'Casa Batllo', 'Barceloneta'],
    'berlin': ['Brandenburg Gate', 'Reichstag', 'Alexanderplatz', 'Checkpoint Charlie', 'East Side Gallery'],
    'aalborg': ['Nytorv', 'Aalborg Cathedral', 'Limfjord', 'Utzon Center', 'Lindholm Hojne'],
    'ede': ['Ede Center', 'Stationsplein', 'Kernhem', 'Veenendaal Route'],
    'copenhagen': ['Nyhavn', 'Tivoli Gardens', 'Christiansborg', 'Strget', 'Little Mermaid'],
    'donostia-san-sebasti-n': ['La Concha', 'Parte Vieja', 'Monte Igueldo', 'Gros'],
    'granada': ['Alhambra', 'Plaza Nueva', 'Albaicin', 'Granada Cathedral'],
    'leuven': ['Grote Markt', 'KU Leuven Library', 'Grand Place', 'Mechelen Street'],
    'helsinki': ['Senate Square', 'Helsinki Cathedral', 'Kamppi', 'Market Square', 'Suomenlinna Ferry'],
    'kahramanmara': ['Kahramanmaras Castle', 'Ulu Cami', 'Kahramanmaras Museum', 'Sutcu Imam Square'],
    'kazan': ['Kazan Kremlin', 'Bauman Street', 'Kul Sharif Mosque', 'Kazanka River'],
    'las-palmas-de-gran-canaria': ['Las Canteras Beach', 'Vegueta', 'Triana', 'Santa Ana Cathedral'],
    'london': ['Trafalgar Square', 'Big Ben', 'Tower Bridge', 'Buckingham Palace', 'Canary Wharf', 'Hyde Park'],
    'madrid': ['Puerta del Sol', 'Plaza Mayor', 'Gran Via', 'Retiro Park', 'Royal Palace'],
    'montreux': ['Promenade des Fleurs', 'Musée du Léman', 'Chillon Castle', 'Freddie Mercury Statue'],
    'pardubice': ['Pardubice Chateau', 'Pernstyn Square', 'Elbe River', 'Zoo Pardubice'],
    'paris': ['Eiffel Tower', 'Arc de Triomphe', 'Notre-Dame', 'Champs-Élysées', 'Louvre'],
    'oslo': ['Oslo Opera House', 'Akershus Fortress', 'Karl Johans gate', 'Vigeland Park'],
    'seville': ['Sagrada Família', 'Plaza de España', 'Alcázar', 'Metropol Parasol', 'Triana'],
    'terrassa': ['Casa Ballbé', 'Terrassa Cathedral', 'Rambla', 'Parc de Vallparadís'],
    'utrecht': ['Dom Tower', 'Oudegracht', 'Centraal Station', 'Neude'],
    'valencia': ['City of Arts and Sciences', 'Plaza de la Virgen', 'La Malvarrosa', 'Central Market'],
    'warsaw': ['Old Town', 'Palace of Culture', 'Royal Castle', 'Lazienki Park', 'Nowy Swiat'],
    'geneva': ['Jet d Eau', 'Lake Geneva', 'Old Town', 'United Nations', 'Cornavin'],
    'zurich': ['Zürich HB', 'Paradeplatz', 'Grossmünster', 'Fraumünster', 'Bellevue', 'ETH Zürich'],
    'zirndorf': ['Zirndorf Old Town', 'Playmobil FunPark', 'Pegnitz River'],
    'calgary': ['Calgary Tower', 'Bow River', 'Prince s Island Park', 'Inglewood'],
    'ciudad-obregon': ['Ciudad Obregón Center', 'Plaza Patria', 'Yaqui River', 'Cajeme'],
    'ann-arbor': ['University of Michigan', 'State Street', 'The Big House', 'Kerrytown'],
    'boston': ['Boston Common', 'Faneuil Hall', 'Freedom Trail', 'Prudential Tower', 'Charles River'],
    'glens-falls': ['Great Escape', 'Hudson River', 'Glens Falls City Park', 'South Street'],
    'san-francisco': ['Golden Gate Bridge', 'Alcatraz', 'Lombard Street', 'Union Square', 'Fisherman s Wharf'],
    'seattle': ['Space Needle', 'Pike Place Market', 'Pioneer Square', 'Lake Union', 'Fremont'],
    'st-louis': ['Gateway Arch', 'Forest Park', 'Busch Stadium', 'Delmar Loop'],
    'minneapolis': ['Nicollet Mall', 'Stone Arch Bridge', 'Mill District', 'Lake of the Isles'],
    'mississauga': ['Square One', 'Absolute World', 'Port Credit', 'Celebration Square'],
    'tepic': ['Tepic Cathedral', 'Plaza Principal', 'Aguamilpa', 'Xalisco'],
    'vancouver': ['Stanley Park', 'Canada Place', 'Granville Island', 'Gastown', 'English Bay'],
    'toronto': ['CN Tower', 'Union Station', 'Queen Street West', 'Distillery District', 'Scarborough'],
    'uruapan': ['Parador del Marques', 'Uruapan Centro', 'Parque Nacional Barranca del Cupatitzio'],
    'auckland': ['Sky Tower', 'Viaduct Harbour', 'Queen Street', 'Mount Eden', 'Mission Bay'],
    'sydney': ['Sydney Opera House', 'Harbour Bridge', 'Circular Quay', 'Bondi Beach', 'Hyde Park'],
    'santa-fe': ['Old Town', 'State Street', 'Canyon Road', 'Santa Fe Plaza'],
    'buenos-aires': ['Obelisco', 'La Boca', 'Recoleta', 'Puerto Madero', 'Avenida 9 de Julio'],
    'goiania': ['Praça Cívica', 'Parque das Esculturas', 'Goiânia Arena', 'Avenida Goiás'],
    'dhaka': ['Central Shaheed Minar', 'Jatiya Sangsad Bhaban', 'Hatirjheel', 'Curzon Hall', 'Dhaka University'],
}

CUSTOM_PLACES = {
    'seville': ['Plaza de España', 'Real Alcázar de Sevilla', 'La Giralda', 'Metropol Parasol', 'Puente de Triana', 'Barrio de Triana', 'Parque de María Luisa'],
    'kaduna': ['Kaduna Central Market', 'Ahmadu Bello Way', 'Kaduna River Bridge', 'Murtala Ramat Mohammed Square', 'Barnawa', 'Malali'],
    'harare': ['Heroes Acre', 'Harare Gardens', 'Eastgate Centre', 'Sam Levy Village', 'Harare CBD', 'Avondale'],
    'nairobi': ['KICC', 'Kenyatta Avenue', 'Uhuru Park', 'Westlands', 'Kilimani', 'City Market'],
    'riyadh': ['Kingdom Centre', 'Al Faisaliah Tower', 'Diriyah', 'Riyadh Boulevard', 'Al Olaya', 'King Abdullah Financial District'],
    'oslo': ['Oslo Opera House', 'Akershus Fortress', 'Karl Johans gate', 'Vigeland Park', 'Aker Brygge', 'Grünerløkka'],
    'seville-new': [],
}

# Styling hints for procedural districts derived from the cloned repo palettes.
PALETTE_HINTS = {
    'Asia': [0xc8b49c, 0x9a7b63, 0x6d7f8d, 0x8d99a6, 0xd8c6ad],
    'Europe': [0xc9c2b6, 0x9b8d80, 0x7a8593, 0xb8a898, 0x646e79],
    'North America': [0xb8ada0, 0x8a6f5e, 0x6f7b88, 0x3d4956, 0x9aa6b2],
    'South America': [0xd2b89d, 0xa77f65, 0x7f8c99, 0xc9a58a, 0x626f7b],
    'Africa': [0xc9a07a, 0xa06e50, 0x8b8f94, 0xd6b48b, 0x6f6a62],
    'Oceania': [0xc3b8a8, 0x8f9aa6, 0x9c8874, 0x708394, 0xd1c4b4],
}

DISTRICT_STYLES = ['glass-towers', 'offices', 'midrise', 'housing', 'shophouses', 'lowrise']


def slug(s):
    s = s.lower().strip()
    s = s.replace('ü', 'u').replace('ö', 'o').replace('ä', 'a').replace('é', 'e')
    s = s.replace('ñ', 'n').replace('á', 'a').replace('í', 'i').replace('ó', 'o').replace('ú', 'u')
    s = s.replace('ş', 's').replace('ç', 'c').replace('ğ', 'g').replace('â', 'a').replace('ê', 'e')
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    return CITY_ALIAS.get(s, (s, s[:3].upper()))[0]


def short_code(name, slug_id):
    if slug_id in CITY_ALIAS:
        return CITY_ALIAS[slug_id][1]
    letters = re.sub(r'[^A-Za-z]', '', name)
    return (letters[:3] or slug_id[:3]).upper()


def norm_country(raw):
    if raw in COUNTRY_ALIAS:
        return COUNTRY_ALIAS[raw]
    return raw


def read_clone_log():
    log = {}
    with open(os.path.join(INSPIRATIONS, 'clone-log.csv'), newline='', encoding='utf-8') as f:
        for row in csv.DictReader(f):
            if row['status'] == 'cloned':
                log[row['city']] = os.path.basename(row['path'].rstrip('\\/'))
    return log


def read_city_list():
    with open(os.path.join(INSPIRATIONS, 'cities-with-countries.json'), encoding='utf-8') as f:
        return json.load(f)


def extract_repo_landmarks(repo_dir, city_name):
    """Pull real place names from a repo's teleport buttons / custom config strings."""
    found = []
    idx = os.path.join(repo_dir, 'index.html')
    if os.path.exists(idx):
        s = open(idx, encoding='utf-8', errors='ignore').read()
        for m in re.findall(r'class="pop-name"[^>]*>([^<]+)', s):
            t = html.unescape(m).strip()
            if 3 <= len(t) <= 44 and not re.search(r'(camera|person|taxi|drive|drone|self-|crazy|auto|off|low|medium|high|pick a|surprise|end the|map|view|chase|angle|cockpit)', t, re.I):
                if t not in found:
                    found.append(t)
    js = os.path.join(repo_dir, 'js')
    if os.path.isdir(js) and len(found) < 5:
        for fn in sorted(os.listdir(js)):
            if not (fn.endswith('-config.js') or fn.endswith('-geodata.js') or fn == 'city-teleports.js'):
                continue
            s = open(os.path.join(js, fn), encoding='utf-8', errors='ignore').read()
            for m in re.findall(r"['\"]([A-ZÀ-Ž][A-Za-zÀ-ž0-9 .'\-&/]{4,38})['\"]", s):
                t = m.strip()
                if re.search(r'(Street|Avenue|Square|Park|Bridge|Palace|Tower|Museum|Plaza|Cathedral|Market|Station|Garden|Beach|Lake|River|Centre|Center|Road|Chowk|Bazaar|Mosque|Temple|Gate|Castle|Wharf|Harbour|Harbor|Quay)', t):
                    if t not in found:
                        found.append(t)
                    if len(found) >= 8:
                        break
            if len(found) >= 8:
                break
    return found[:8]


def make_places(seed, names, district_names):
    """Deterministic, well-spaced places in compact district coordinates."""
    if not names:
        names = ['City Center', 'Old Town', 'Central Boulevard', 'Waterfront', 'Museum Quarter']
    out = []
    n = min(len(names), 8)
    for i in range(n):
        angle = (i / max(1, n)) * math.tau + (seed % 97) * 0.011
        radius = 0 if i == 0 else 120 + (i % 4) * 125 + (seed % 53)
        x = round(math.cos(angle) * radius, 1)
        z = round(math.sin(angle) * radius, 1)
        sub = district_names[i % len(district_names)] if district_names else 'Central District'
        out.append({
            'id': re.sub(r'[^a-z0-9]+', '-', names[i].lower()).strip('-')[:32] or f'place-{i}',
            'name': names[i],
            'sub': sub,
            'x': x,
            'z': z,
        })
    return out


def make_districts(place_names, style_idx):
    districts = []
    for i, name in enumerate(place_names[:5]):
        districts.append({
            'name': name,
            'style': DISTRICT_STYLES[(i + style_idx) % len(DISTRICT_STYLES)],
            'r': 480 - i * 35,
            'x': 0 if i == 0 else round(math.cos(i * 1.3) * (160 + i * 90), 1),
            'z': 0 if i == 0 else round(math.sin(i * 1.3) * (160 + i * 90), 1),
        })
    return districts


def main():
    clone_log = read_clone_log()
    city_list = read_city_list()
    by_name = {c['name']: c for c in city_list}
    by_slug = {slug(c['name']): c for c in city_list}
    nyc_lineage = set()
    open_city_v2 = set()
    for repo in sorted(os.listdir(REPOS)):
        js = os.path.join(REPOS, repo, 'js')
        if not os.path.isdir(js):
            continue
        files = set(os.listdir(js))
        if 'nyc-geodata.js' in files:
            nyc_lineage.add(repo)
        if 'open-city-config.js' in files:
            open_city_v2.add(repo)

    entries = []
    # 1) Flagship Dhaka
    entries.append({
        'id': 'dhaka', 'name': 'Dhaka', 'short': 'DAC',
        'country': 'Bangladesh', 'countryCode': 'BD', 'flag': '🇧🇩', 'region': 'Asia',
        'driveSide': 'left', 'engine': 'dhaka', 'featured': 1,
        'origin': {'lat': 23.7272, 'lon': 90.3947, 'label': 'Central Shaheed Minar · Dhaka University'},
        'coords': '23.7272, 90.3947', 'repo': 'flagship', 'places': 5,
        'source': 'Racing Royale — World Edition flagship map',
    })

    seen_ids = {'dhaka'}
    for city_name, repo in clone_log.items():
        info = by_name.get(city_name) or by_slug.get(slug(city_name))
        if not info:
            print('WARN unmatched city', city_name, repo)
            continue
        raw_slug = slug(city_name)
        cid = CITY_ALIAS.get(raw_slug, (raw_slug, ''))[0]
        if cid in seen_ids:
            continue
        seen_ids.add(cid)
        country = norm_country(info['country'])
        cc, flag, region, default_side = COUNTRY_META[country]
        repo_dir = os.path.join(REPOS, repo)
        drive_side = 'left' if (country in LEFT_COUNTRIES or repo in LEFT_CITY_OVERRIDES or cid in CUSTOM_PLACES) else default_side
        if cid == 'nyc':
            drive_side = 'right'
        if repo == 'new-york':
            engine = 'nyc'
        elif repo in nyc_lineage:
            engine = 'nyc-fork'
        else:
            engine = 'generic'
        lat, lon = [p.strip() for p in info['coord'].split(',')]
        if cid == 'indore':
            lat, lon = '22.7196', '75.8677'
        entry = {
            'id': cid,
            'name': 'New York' if cid == 'nyc' else ('Hong Kong, China' if cid == 'hong-kong' else ('Taipei, China' if cid == 'taipei' else city_name)),
            'short': short_code(city_name, raw_slug),
            'country': country,
            'countryCode': cc,
            'flag': flag,
            'region': region,
            'driveSide': drive_side,
            'engine': engine,
            'origin': {'lat': float(lat), 'lon': float(lon), 'label': city_name},
            'coords': info['coord'],
            'repo': repo,
            'source': info['source'] or 'Slop Cities community',
        }
        if cid in FEATURED:
            entry['featured'] = FEATURED.index(cid) + 1
        # places count from curated file when available
        curated = os.path.join(CITIES_DIR, cid, 'city.json')
        if os.path.exists(curated):
            with open(curated, encoding='utf-8') as f:
                entry['places'] = len(json.load(f).get('places', []))
            entry['curated'] = True
        else:
            names = FALLBACK_PLACES.get(raw_slug) or extract_repo_landmarks(repo_dir, city_name)
            entry['places'] = len(names)
        entries.append(entry)

    # Countries documented in slop-cities-by-country.md whose repos were not cloned
    # (no public git source). Map their coordinates into the shared generic runtime
    # so every one of the 34 countries is immediately playable.
    documented_extras = [
        ('Paris', 'France', '48.8566, 2.3522', 'right'),
        ('Dubai', 'UAE', '25.1972, 55.2744', 'right'),
    ]
    for cname, country, coords, side in documented_extras:
        cid = slug(cname)
        if cid in seen_ids:
            continue
        seen_ids.add(cid)
        cc, flag, region, _ = COUNTRY_META[country]
        lat, lon = [p.strip() for p in coords.split(',')]
        entries.append({
            'id': cid, 'name': cname, 'short': short_code(cname, cid),
            'country': country, 'countryCode': cc, 'flag': flag, 'region': region,
            'driveSide': side, 'engine': 'generic',
            'origin': {'lat': float(lat), 'lon': float(lon), 'label': cname},
            'coords': coords, 'repo': '-',
            'source': 'Slop Cities by Country (documented district)',
        })

    entries.sort(key=lambda e: (e['featured'] if 'featured' in e else 99, e['country'], e['name']))

    # Build per-city configs for all cities that do not yet have a curated city.json.
    for entry in entries:
        cid = entry['id']
        if cid == 'nyc' or entry.get('curated'):
            continue
        cdir = os.path.join(CITIES_DIR, cid)
        os.makedirs(cdir, exist_ok=True)
        out = os.path.join(cdir, 'city.json')
        if os.path.exists(out):
            continue
        slug_id = entry['repo']
        seed = 0
        for ch in cid:
            seed = (seed * 31 + ord(ch)) & 0xffffffff
        names = (FALLBACK_PLACES.get(slug_id) or FALLBACK_PLACES.get(cid)
                 or CUSTOM_PLACES.get(cid) or extract_repo_landmarks(os.path.join(REPOS, slug_id), entry['name']))
        places = make_places(seed, names, names[:4])
        districts = make_districts(names, seed % len(DISTRICT_STYLES))
        pal = PALETTE_HINTS.get(entry['region'], PALETTE_HINTS['Europe'])
        accent = [0xffc21a, 0xef7c3a, 0x4cc4d6, 0xe8b85b, 0x6fd48f][seed % 5]
        ground = [0x2a2f34, 0x352f2a, 0x28332e, 0x30323a][seed % 4]
        cfg = {
            'id': cid,
            'name': entry['name'],
            'short': entry['short'],
            'country': entry['country'],
            'countryCode': entry['countryCode'],
            'flag': entry['flag'],
            'region': entry['region'],
            'driveSide': entry['driveSide'],
            'engine': entry['engine'],
            'origin': entry['origin'],
            'bearingDeg': 0,
            'source': entry['source'],
            'repo': slug_id,
            'palette': {
                'ground': ground,
                'road': 0x15181c,
                'sidewalk': 0x565b61,
                'building': pal,
                'accent': accent,
            },
            'districts': districts,
            'places': places,
        }
        with open(out, 'w', encoding='utf-8') as f:
            json.dump(cfg, f, indent=2, ensure_ascii=False)
            f.write('\n')

    # Copy NYC-lineage geodata/config directly for the 20 forks.
    copied = 0
    for entry in entries:
        if entry['engine'] != 'nyc-fork':
            continue
        src = os.path.join(REPOS, entry['repo'], 'js')
        dst = os.path.join(CITIES_DIR, entry['id'])
        os.makedirs(dst, exist_ok=True)
        for fn in ('nyc-geodata.js', 'city-config.js'):
            s = os.path.join(src, fn)
            if os.path.exists(s):
                with open(s, 'rb') as rf, open(os.path.join(dst, fn), 'wb') as wf:
                    wf.write(rf.read())
                copied += 1

    countries = defaultdict(list)
    for e in entries:
        countries[e['country']].append(e['id'])
    country_list = [
        {'name': name, 'code': COUNTRY_META[name][0], 'flag': COUNTRY_META[name][1],
         'region': COUNTRY_META[name][2], 'cities': ids}
        for name, ids in sorted(countries.items(), key=lambda kv: (kv[0] != 'Bangladesh', kv[0]))
    ]
    registry = {
        'title': 'Racing Royale — World Edition',
        'version': '2.0.0',
        'default': 'dhaka',
        'featured': FEATURED,
        'counts': {'countries': len(country_list), 'cities': len(entries), 'clonedRepos': len(clone_log)},
        'countries': country_list,
        'cities': entries,
    }
    with open(os.path.join(CITIES_DIR, 'index.json'), 'w', encoding='utf-8') as f:
        json.dump(registry, f, indent=2, ensure_ascii=False)
        f.write('\n')

    # Optional Dhaka GLB manifest: avoids 404 network errors for optional models
    # while still allowing custom cng.glb / shaheed-minar.glb to be dropped in.
    model_dir = os.path.join(ROOT, 'public', 'models', 'dhaka')
    os.makedirs(model_dir, exist_ok=True)
    models = sorted(f for f in os.listdir(model_dir) if f.lower().endswith('.glb'))
    with open(os.path.join(model_dir, 'manifest.json'), 'w', encoding='utf-8') as f:
        json.dump({'models': models, 'generatedBy': 'dev-mcp/build-city-registry.py'}, f, indent=2)
        f.write('\n')

    print(f"Wrote registry: {len(country_list)} countries, {len(entries)} cities, {copied} NYC-lineage files copied")
    print('Dhaka GLB models:', models)
    print('Engine breakdown:', {eng: sum(1 for e in entries if e['engine'] == eng) for eng in ('dhaka', 'nyc', 'nyc-fork', 'generic')})
    print('NYC-lineage forks:', sum(1 for e in entries if e['engine'] == 'nyc-fork'))
    print('Open-city v2 forks:', sorted(open_city_v2))


if __name__ == '__main__':
    main()
