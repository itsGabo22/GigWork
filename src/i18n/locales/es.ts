/**
 * Spanish (es-CO) — default language and source of truth for keys.
 * Vocabulary (AGENTS.md): Cliente / Profesional · contactar / elegir / ofrecer tu servicio.
 * Never: empleador, empleado, postulado, "Postularme", "garantizado", "los mejores".
 */
const es = {
  common: {
    appName: 'GigWork',
    next: 'Siguiente',
    skip: 'Omitir',
    start: 'Empezar',
    back: 'Volver',
    close: 'Cerrar',
    loading: 'Cargando…',
    seeAll: 'Ver todo',
    mockBadge: 'Datos de ejemplo',
    city: 'Ciudad',
  },
  roles: {
    client: 'Cliente',
    professional: 'Profesional',
  },
  intro: {
    tagline: 'Conecta con profesionales de tu ciudad',
    skipHint: 'Toca para continuar',
    a11yLabel: 'Animación de bienvenida de GigWork. Toca para continuar.',
  },
  onboarding: {
    a11yProgress: 'Paso {{current}} de {{total}}',
    slides: {
      what: {
        title: 'Un punto de encuentro en {{city}}',
        body: 'GigWork conecta a Clientes que necesitan un servicio con Profesionales independientes de tu ciudad.',
      },
      findOrOffer: {
        title: 'Busca u ofrece servicios',
        body: 'Encuentra Profesionales por oficio, o ofrece tu servicio con tus propias tarifas y tu propia disponibilidad.',
      },
      safe: {
        title: 'Acuerden con tranquilidad',
        body: 'El precio, la forma y los tiempos del servicio se acuerdan entre Cliente y Profesional. Comparte solo lo necesario.',
      },
    },
  },
  tabs: {
    home: 'Inicio',
    explore: 'Explorar',
    requests: 'Solicitudes',
    profile: 'Perfil',
  },
  home: {
    greeting: 'Hola',
    subtitle: '¿Qué necesitas hoy en {{city}}?',
    opportunitiesTitle: 'Oportunidades cerca de ti',
    tradesTitle: 'Oficios populares',
    offerService: 'Ofrecer mi servicio',
    payPerDay: 'Pago por día',
    payPerJob: 'Pago por trabajo',
    payPerHour: 'Pago por hora',
    postedAgo: 'Hace {{count}} h',
    neutralNote: 'El valor lo propone el Cliente y se acuerda directamente con el Profesional.',
  },
  explore: {
    title: 'Explorar',
    searchLabel: 'Buscar',
    searchPlaceholder: 'Busca un oficio o un Profesional',
    professionalsTitle: 'Profesionales en {{city}}',
    approxZone: 'Zona aprox.: {{zone}}',
    viewProfile: 'Ver perfil',
    contactHidden: 'Los datos de contacto se muestran después de elegir al Profesional.',
    rate: 'Tarifa propia: {{amount}}',
  },
  requests: {
    title: 'Solicitudes',
    emptyTitle: 'Aún no tienes solicitudes',
    emptyBody:
      'Cuando publiques lo que necesitas, aquí verás a los Profesionales que te ofrezcan su servicio.',
    publish: 'Publicar una solicitud',
  },
  profile: {
    title: 'Perfil',
    guest: 'Invitado',
    guestBody: 'Podrás crear tu cuenta en una próxima versión.',
    settings: 'Ajustes',
    designSystem: 'Sistema de diseño (desarrollo)',
  },
  settings: {
    title: 'Ajustes',
    appearance: 'Apariencia',
    theme: {
      label: 'Tema',
      system: 'Sistema',
      light: 'Claro',
      dark: 'Oscuro',
    },
    language: {
      label: 'Idioma',
      es: 'Español',
      en: 'English',
    },
    about: 'Acerca de',
    aboutBody:
      'GigWork es un portal de contacto: no fija precios, no dirige cómo se hace el trabajo y no cobra comisión sobre el pago del servicio.',
    version: 'Versión {{version}}',
  },
  trades: {
    electrician: 'Electricista',
    plumber: 'Plomero',
    webDeveloper: 'Desarrollador web',
    cleaning: 'Limpieza',
    photographer: 'Fotógrafo',
    constructionHelper: 'Ayudante de construcción',
    painter: 'Pintor',
    tutor: 'Profesor particular',
  },
  zones: {
    centro: 'Centro',
    norte: 'Norte',
    sur: 'Sur',
    oriente: 'Oriente',
  },
  mocks: {
    jobs: {
      constructionHelper: 'Ayudante de construcción',
      houseCleaning: 'Limpieza de apartamento',
      landingPage: 'Página web para tienda local',
    },
  },
  a11y: {
    rating: 'Calificación: {{value}} de 5',
    avatar: 'Foto de perfil de {{name}}',
    themeToggle: 'Cambiar tema. Actual: {{mode}}',
    languageSwitch: 'Cambiar idioma. Actual: {{language}}',
    selected: 'seleccionado',
  },
  designSystem: {
    title: 'Sistema de diseño',
    buttons: 'Botones',
    primary: 'Principal',
    action: 'Acción',
    ghost: 'Secundario',
    loading: 'Cargando',
    disabled: 'Deshabilitado',
    inputs: 'Campos',
    nameLabel: 'Nombre',
    namePlaceholder: 'Tu nombre',
    phoneLabel: 'Teléfono',
    phoneError: 'Revisa el número: debe tener 10 dígitos.',
    chips: 'Chips y etiquetas',
    badgeNew: 'Nuevo',
    badgeVerified: 'Verificado',
    badgePending: 'Pendiente',
    cards: 'Tarjetas',
    cardTitle: 'Tarjeta de ejemplo',
    cardBody: 'Superficie con borde suave y elevación baja.',
    feedback: 'Estados',
    emptyTitle: 'Nada por aquí',
    emptyBody: 'Este es un estado vacío de ejemplo.',
    colors: 'Colores',
    typography: 'Tipografía',
    sample: 'Conecta con profesionales de tu ciudad',
    currency: 'Moneda',
  },
} as const;

export default es;
