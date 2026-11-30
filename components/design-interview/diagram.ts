import { Flags, Lang } from './types';

export interface DNode {
  id: string;
  label: string;
  sub?: string;
  kind: 'client' | 'service' | 'store';
}

/** Rows of boxes, drawn top to bottom with requests flowing down. */
export function buildDiagram(f: Flags, lang: Lang): DNode[][] {
  const t = (en: string, es: string) => (lang === 'es' ? es : en);
  const rows: DNode[][] = [];

  rows.push([
    { id: 'rider', label: t('Rider app', 'App del pasajero'), kind: 'client' },
    {
      id: 'driver',
      label: t('Driver app', 'App del conductor'),
      sub: f.zones === 'multi' ? t('GPS every 4 s, saves offline', 'GPS cada 4 s, guarda sin señal') : t('GPS every 4 s', 'GPS cada 4 s'),
      kind: 'client',
    },
  ]);

  if (f.cityPartition) {
    rows.push([{ id: 'lb', label: t('Load balancer', 'Balanceador de carga'), sub: t('spreads requests', 'reparte peticiones'), kind: 'service' }]);
  }

  const apiNotes = [
    f.apiFleet ? t('identical copies', 'copias idénticas') : '',
    f.access === 'login' ? t('login required', 'pide iniciar sesión') : '',
    f.access === 'check' ? t('checks who is asking', 'revisa quién pregunta') : '',
  ].filter(Boolean);
  const apiRow: DNode[] = [
    { id: 'api', label: f.apiFleet ? t('Ride API ×10', 'API de viajes ×10') : t('Ride API', 'API de viajes'), sub: apiNotes.join(' · ') || undefined, kind: 'service' },
  ];
  if (f.geoIndex) apiRow.push({ id: 'loc', label: t('Location service', 'Servicio de ubicación'), kind: 'service' });
  if (f.access === 'random') apiRow.push({ id: 'links', label: t('Receipt links', 'Enlaces de recibo'), sub: t('random IDs', 'IDs aleatorios'), kind: 'service' });
  rows.push(apiRow);

  if (f.cityPartition) {
    rows.push(
      f.hotCells
        ? [
            { id: 'match-hot', label: t('Matcher ×3', 'Emparejador ×3'), sub: t('Lisbon, busy cells', 'Lisboa, celdas llenas'), kind: 'service' },
            { id: 'match-a', label: t('Matcher', 'Emparejador'), sub: t('Lisbon, other cells', 'Lisboa, otras celdas'), kind: 'service' },
            { id: 'match-b', label: t('Matcher', 'Emparejador'), sub: 'Porto', kind: 'service' },
          ]
        : [
            { id: 'match-a', label: t('Matcher', 'Emparejador'), sub: t('Lisbon', 'Lisboa'), kind: 'service' },
            { id: 'match-b', label: t('Matcher', 'Emparejador'), sub: 'Porto', kind: 'service' },
          ]
    );
  }

  if (f.mapCache) rows.push([{ id: 'cache', label: t('Map cache', 'Caché del mapa'), sub: t('up to 60 s old', 'hasta 60 s de antigüedad'), kind: 'store' }]);

  const mid: DNode[] = [];
  if (f.match === 'copies') mid.push({ id: 'copies', label: t('Driver list ×2', 'Lista de conductores ×2'), sub: t('one copy per matcher', 'una copia por emparejador'), kind: 'store' });
  if (f.match === 'cityLock') mid.push({ id: 'lock', label: t('City lock', 'Candado de la ciudad'), sub: t('one decision at a time', 'una decisión a la vez'), kind: 'store' });
  if (f.match === 'claim') mid.push({ id: 'status', label: t('Driver status', 'Estado del conductor'), sub: t('15 s reservations', 'reservas de 15 s'), kind: 'store' });
  if (f.pay) {
    const sub = {
      button: t('button locks after a tap', 'botón se bloquea al tocarlo'),
      noRetry: t('never retries', 'nunca reintenta'),
      key: t('one key per trip', 'una llave por viaje'),
    }[f.pay];
    mid.push({ id: 'pay', label: t('Payments', 'Pagos'), sub, kind: 'service' });
  }
  if (f.pricing) {
    const map = {
      checklist: [t('Pricing ×3', 'Precios ×3'), t('app + API + payments', 'app + API + pagos')],
      forks: [t('Pricing ×3', 'Precios ×3'), t('one copy per city', 'una copia por ciudad')],
      module: [t('Pricing', 'Precios'), t('one owner, rules per city', 'un dueño, reglas por ciudad')],
    }[f.pricing];
    mid.push({ id: 'pricing', label: map[0], sub: map[1], kind: 'service' });
  }
  if (mid.length) rows.push(mid);

  const stores: DNode[] = [];
  const dbName = `${f.db === 'big' ? t('Big database', 'Base de datos grande') : t('Database', 'Base de datos')}${f.shardByRider ? ' ×16' : ''}`;
  const dbWhat = [
    f.geoIndex ? t('trips only', 'solo viajes') : t('trips + locations', 'viajes + ubicaciones'),
    f.shardByRider ? t('split by rider', 'dividida por pasajero') : '',
  ]
    .filter(Boolean)
    .join(', ');
  if (f.zones === 'multi') {
    stores.push({ id: 'db', label: dbName, sub: t('zone 1', 'zona 1') + ', ' + dbWhat, kind: 'store' });
    stores.push({ id: 'db-2', label: dbName, sub: t('zone 2, live copy', 'zona 2, copia en vivo'), kind: 'store' });
  } else if (f.zones === 'sameBuilding') {
    stores.push({ id: 'db', label: dbName, sub: dbWhat, kind: 'store' });
    stores.push({ id: 'db-2', label: dbName, sub: t('copy, same building', 'copia, mismo edificio'), kind: 'store' });
  } else {
    stores.push({ id: 'db', label: dbName, sub: dbWhat, kind: 'store' });
  }
  if (f.geoIndex) {
    if (f.cityPartition) {
      stores.push({ id: 'geo-a', label: t('Geo index', 'Índice geográfico'), sub: f.hotCells ? t('Lisbon, by cell', 'Lisboa, por celda') : t('Lisbon', 'Lisboa'), kind: 'store' });
      stores.push({ id: 'geo-b', label: t('Geo index', 'Índice geográfico'), sub: 'Porto', kind: 'store' });
    } else {
      stores.push({ id: 'geo', label: t('Geo index', 'Índice geográfico'), sub: t('in memory, map cells', 'en memoria, celdas'), kind: 'store' });
    }
  }
  if (f.zones === 'backup') stores.push({ id: 'backup', label: t('Nightly backup', 'Respaldo nocturno'), kind: 'store' });
  rows.push(stores);

  return rows;
}

/** Ids of boxes that are new or changed between two diagrams. */
export function changedNodes(before: DNode[][], after: DNode[][]): Set<string> {
  const prev = new Map(before.flat().map((n) => [n.id, n.label + '|' + (n.sub ?? '')]));
  return new Set(after.flat().filter((n) => prev.get(n.id) !== n.label + '|' + (n.sub ?? '')).map((n) => n.id));
}
