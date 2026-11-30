import { Lang } from './types';

export interface Entry {
  term: string;
  plain: string;
}

/**
 * Plain-language explanations for every technical word in the interview.
 * Readers may be very junior or not technical at all, so each one avoids other jargon.
 */
export const GLOSSARY: Record<Lang, Record<string, Entry>> = {
  en: {
    server: {
      term: 'server',
      plain: 'A computer in a big warehouse that runs the app behind the scenes. Phones send it questions; it sends back answers.',
    },
    database: {
      term: 'database',
      plain: 'Where an app keeps its records, like a huge, very organized spreadsheet that is kept safe even when machines restart.',
    },
    ping: {
      term: 'location update',
      plain: "A tiny automatic message the driver's phone sends every few seconds: \"I'm at this spot right now.\" Engineers often call it a ping.",
    },
    load: {
      term: 'load',
      plain: 'How much work is arriving at once: how many people are using the app right now, and how often they tap.',
    },
    write: {
      term: 'write',
      plain: 'Saving a piece of data. Reading is looking it up; writing is storing or changing it.',
    },
    index: {
      term: 'index',
      plain: 'Like the index at the back of a book: it lets you jump straight to what you need instead of reading every page.',
    },
    geoIndex: {
      term: 'map-grid index',
      plain: 'The map is cut into small tiles, and each tile keeps a list of the drivers inside it. "Who is near Maya?" becomes "look in her tile and the tiles around it", instead of checking every driver in the world.',
    },
    mapCell: {
      term: 'map cells',
      plain: 'The small tiles the map is cut into. Each one covers a few blocks.',
    },
    inMemory: {
      term: 'in memory',
      plain: "Kept in the computer's short-term memory, like a sticky note on the screen: very fast to check, and wiped if the machine restarts.",
    },
    cache: {
      term: 'cache',
      plain: 'A saved copy of an answer, so you do not have to work it out again. Fast, but it can be out of date.',
    },
    api: {
      term: 'API',
      plain: 'The app\'s front door on the server side. The phone sends requests like "find me a ride" to it, and it sends answers back.',
    },
    cpu: {
      term: 'CPU',
      plain: "The computer's brain. Its number says how busy that brain is: at 15% it is mostly idle, at 100% it has no time left for anything else.",
    },
    scale: {
      term: 'scale',
      plain: 'Handle more work, usually by adding more machines or splitting the work between them.',
    },
    loadBalancer: {
      term: 'load balancer',
      plain: 'A receptionist for requests: it spreads incoming requests across many identical servers so none of them gets swamped.',
    },
    stateless: {
      term: 'stateless',
      plain: 'A server that remembers nothing between requests, so any copy can answer any request. That makes copies easy to add.',
    },
    shard: {
      term: 'sharding',
      plain: 'Splitting data into pieces so different machines each hold a part. Like splitting a phone book into A to M and N to Z, with each half on its own shelf.',
    },
    partition: {
      term: 'partition',
      plain: 'One of the pieces you split data or work into, so each machine only handles its own piece. Sharding is the same idea.',
    },
    matcher: {
      term: 'matcher',
      plain: 'The part of the system that decides which driver gets which rider.',
    },
    lock: {
      term: 'lock',
      plain: 'A "busy, wait your turn" sign. While one part of the system holds it, everyone else who needs the same thing has to wait.',
    },
    reservation: {
      term: 'reservation',
      plain: 'A lock that expires by itself. If nothing happens in 15 seconds, the driver is free again, so a crash can never hold him forever. Engineers often call this a lease.',
    },
    atomic: {
      term: 'all-or-nothing',
      plain: 'Engineers call it atomic: "check that Carlos is free and reserve him" happens as one single step. Nobody can sneak in between the check and the reserve.',
    },
    dataCenter: {
      term: 'data center',
      plain: "A warehouse full of servers. Big cloud companies group them into zones: separate sites near each other, each with its own power and network, so one failure usually stays inside one zone.",
    },
    backup: {
      term: 'backup',
      plain: 'A copy of the data saved at one moment, to restore from if things go wrong. Anything that changed after that moment is lost, unless it was also saved somewhere else.',
    },
    failover: {
      term: 'failover',
      plain: "Switching to a standby copy when the main one dies, often automatically, like a hospital's backup generator kicking in.",
    },
    retry: {
      term: 'retry',
      plain: 'Sending the same request again because you never heard back. Phones and servers do this on their own.',
    },
    timeout: {
      term: 'timeout',
      plain: 'Giving up on waiting for an answer after a set time. It tells you that you did not hear back, not whether the thing happened.',
    },
    idempotencyKey: {
      term: 'idempotency key',
      plain: 'A unique label stuck on a request. The receiver remembers the labels it has already handled, so if the same label shows up again, it knows it is a repeat and does the work only once. Like a cheque number: the bank will not cash cheque 1042 twice.',
    },
    paymentProvider: {
      term: 'payment company',
      plain: 'The outside company that actually moves the money from Maya\'s card, such as Stripe or Adyen.',
    },
    authentication: {
      term: 'authentication',
      plain: 'Checking who someone is. Logging in is authentication.',
    },
    authorization: {
      term: 'authorization',
      plain: 'Checking what someone is allowed to see or do. Being logged in does not mean every receipt is yours.',
    },
    rulesAsData: {
      term: 'data',
      plain: 'Settings stored in a table or file, like "Seville airport fee: €3", instead of being written into the code. You can change them without rewriting the program.',
    },
    deploy: {
      term: 'deploy',
      plain: 'Putting a new version of the code live, on the real servers.',
    },
    p95: {
      term: 'p95',
      plain: 'Out of 100 people opening the map, 95 get their cars at least this fast. Only the unluckiest 5 wait longer. It shows the slow end that averages hide.',
    },
    nines: {
      term: 'nines',
      plain: 'How engineers talk about time working: 99.9% is "three nines", 99.99% is "four nines". Each extra nine cuts the time offline allowed per year by ten.',
    },
    functional: {
      term: 'functional requirements',
      plain: 'What the system must do: its features. "Riders can request a ride" is one.',
    },
    qualityAttribute: {
      term: 'quality attributes',
      plain: 'How well the system must do it: fast, under load, without going down, correctly, easy to change, safely. Also called non-functional requirements.',
    },
    owasp: {
      term: 'OWASP',
      plain: 'A non-profit that publishes lists of the most common web and API security mistakes.',
    },
  },
  es: {
    server: {
      term: 'servidor',
      plain: 'Una computadora en una gran bodega que corre la app detrás de escena. Los teléfonos le mandan preguntas y él les devuelve respuestas.',
    },
    database: {
      term: 'base de datos',
      plain: 'Donde una app guarda sus registros, como una hoja de cálculo enorme y muy ordenada que sigue a salvo aunque se reinicien las máquinas.',
    },
    ping: {
      term: 'actualización de ubicación',
      plain: 'Un mensaje automático chiquito que el teléfono del conductor manda cada pocos segundos: "estoy en este punto ahora mismo". En ingeniería suelen llamarlo ping.',
    },
    load: {
      term: 'carga',
      plain: 'Cuánto trabajo está llegando al mismo tiempo: cuánta gente está usando la app ahora mismo y qué tan seguido toca la pantalla.',
    },
    write: {
      term: 'escritura',
      plain: 'Guardar un dato. Leer es consultarlo; escribir es guardarlo o cambiarlo.',
    },
    index: {
      term: 'índice',
      plain: 'Como el índice al final de un libro: te deja saltar directo a lo que buscas en lugar de leer cada página.',
    },
    geoIndex: {
      term: 'índice de mapa en cuadrícula',
      plain: 'El mapa se corta en cuadros pequeños, y cada cuadro lleva la lista de los conductores dentro de él. "¿Quién está cerca de Maya?" se vuelve "mira su cuadro y los cuadros vecinos", en lugar de revisar a todos los conductores del mundo.',
    },
    mapCell: {
      term: 'celdas del mapa',
      plain: 'Los cuadros pequeños en los que se divide el mapa. Cada uno cubre unas cuantas cuadras.',
    },
    inMemory: {
      term: 'en memoria',
      plain: 'Guardado en la memoria de corto plazo de la computadora, como una nota adhesiva en la pantalla: rapidísimo de revisar, y se borra si la máquina se reinicia.',
    },
    cache: {
      term: 'caché',
      plain: 'Una copia guardada de una respuesta, para no tener que volver a calcularla. Es rápida, pero puede quedar desactualizada.',
    },
    api: {
      term: 'API',
      plain: 'La puerta de entrada de la app del lado del servidor. El teléfono le manda pedidos como "búscame un viaje", y ella devuelve respuestas.',
    },
    cpu: {
      term: 'CPU',
      plain: 'El cerebro de la computadora. Su número dice qué tan ocupado está: al 15% está casi libre; al 100% ya no le queda tiempo para nada más.',
    },
    scale: {
      term: 'escalar',
      plain: 'Manejar más trabajo, normalmente sumando más máquinas o repartiendo el trabajo entre ellas.',
    },
    loadBalancer: {
      term: 'balanceador de carga',
      plain: 'Un recepcionista de peticiones: reparte lo que llega entre muchos servidores idénticos para que ninguno se sature.',
    },
    stateless: {
      term: 'sin estado',
      plain: 'Un servidor que no recuerda nada entre una petición y la siguiente, así que cualquier copia puede atender a cualquiera. Eso hace fácil agregar copias.',
    },
    shard: {
      term: 'sharding',
      plain: 'Partir los datos en pedazos para que distintas máquinas guarden cada parte. Como dividir un directorio telefónico de la A a la M y de la N a la Z, cada mitad en su propio estante.',
    },
    partition: {
      term: 'partición',
      plain: 'Uno de los pedazos en los que divides los datos o el trabajo, para que cada máquina solo se encargue de su parte. El sharding es la misma idea.',
    },
    matcher: {
      term: 'asignador',
      plain: 'La parte del sistema que decide qué conductor le toca a qué pasajero.',
    },
    lock: {
      term: 'candado',
      plain: 'Un letrero de "ocupado, espera tu turno". Mientras una parte del sistema lo tiene, todos los demás que necesitan lo mismo tienen que esperar.',
    },
    reservation: {
      term: 'reserva',
      plain: 'Un candado que vence solo. Si no pasa nada en 15 segundos, el conductor queda libre otra vez, así que una caída nunca lo deja atrapado para siempre. En ingeniería suelen llamarlo lease.',
    },
    atomic: {
      term: 'todo o nada',
      plain: 'En ingeniería se llama atómico: "revisa si Carlos está libre y resérvalo" pasa como un solo paso. Nadie puede colarse entre la revisión y la reserva.',
    },
    dataCenter: {
      term: 'centro de datos',
      plain: 'Una bodega llena de servidores. Las grandes empresas de nube los agrupan en zonas: edificios separados cerca unos de otros, cada uno con su propia electricidad y red, para que una falla casi siempre quede dentro de una sola zona.',
    },
    backup: {
      term: 'respaldo',
      plain: 'Una copia de los datos guardada en un momento concreto, para restaurarla si algo sale mal. Todo lo que cambió después de ese momento se pierde, a menos que también se haya guardado en otro lado.',
    },
    failover: {
      term: 'cambio automático (failover)',
      plain: 'Pasar a una copia de respaldo cuando la principal falla, muchas veces en automático, como el generador de emergencia de un hospital que arranca solo.',
    },
    retry: {
      term: 'reintento',
      plain: 'Volver a mandar el mismo pedido porque nunca llegó respuesta. Los teléfonos y servidores hacen esto solos.',
    },
    timeout: {
      term: 'timeout',
      plain: 'Dejar de esperar una respuesta después de cierto tiempo. Te dice que no escuchaste nada de vuelta, no si la operación ocurrió o no.',
    },
    idempotencyKey: {
      term: 'clave de idempotencia',
      plain: 'Una etiqueta única pegada a una petición. Quien la recibe recuerda qué etiquetas ya atendió, así que si llega la misma otra vez, sabe que es repetida y hace el trabajo una sola vez. Como el número de un cheque: el banco no cobra el cheque 1042 dos veces.',
    },
    paymentProvider: {
      term: 'empresa de pagos',
      plain: 'La empresa externa que de verdad mueve el dinero desde la tarjeta de Maya, como Stripe o Adyen.',
    },
    authentication: {
      term: 'autenticación',
      plain: 'Comprobar quién es alguien. Iniciar sesión es autenticación.',
    },
    authorization: {
      term: 'autorización',
      plain: 'Comprobar qué tiene permiso de ver o hacer esa persona. Haber iniciado sesión no significa que todos los recibos sean tuyos.',
    },
    rulesAsData: {
      term: 'datos',
      plain: 'Ajustes guardados en una tabla o archivo, como "tarifa de aeropuerto en Sevilla: €3", en lugar de escritos dentro del código. Puedes cambiarlos sin reescribir el programa.',
    },
    deploy: {
      term: 'despliegue',
      plain: 'Subir una nueva versión del código para que corra en los servidores reales.',
    },
    p95: {
      term: 'p95',
      plain: 'De cada 100 personas que abren el mapa, 95 ven los autos al menos así de rápido. Solo las 5 con peor suerte esperan más. Muestra la parte lenta que los promedios esconden.',
    },
    nines: {
      term: 'nueves',
      plain: 'Cómo hablan los ingenieros del tiempo funcionando: 99,9% son "tres nueves", 99,99% son "cuatro nueves". Cada nueve extra reduce diez veces el tiempo fuera de servicio permitido al año.',
    },
    functional: {
      term: 'requisitos funcionales',
      plain: 'Lo que el sistema tiene que hacer: sus funciones. "Los pasajeros pueden pedir un viaje" es uno.',
    },
    qualityAttribute: {
      term: 'atributos de calidad',
      plain: 'Qué tan bien tiene que hacerlo el sistema: rápido, con mucha gente, sin caerse, sin errores, fácil de cambiar y de forma segura. También se llaman requisitos no funcionales.',
    },
    owasp: {
      term: 'OWASP',
      plain: 'Una organización sin fines de lucro que publica listas con los errores de seguridad más comunes en la web y en las API.',
    },
  },
};

export function lookup(lang: Lang, key: string): Entry | undefined {
  return GLOSSARY[lang][key] ?? GLOSSARY.en[key];
}
