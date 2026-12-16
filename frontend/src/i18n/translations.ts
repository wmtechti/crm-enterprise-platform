/**
 * Dicionários do i18n Dia 0. Completo em pt-BR (default), es e en;
 * os demais 17 idiomas caem no fallback (pt-BR) até tradução dedicada —
 * o seletor os expõe desde o Dia 0, conforme `i18n-kit-hub/INTEGRATION.md`
 * (JS resolve "qual idioma está ativo"; as strings traduzidas são do produto).
 * Interpolação com `{{param}}`, compatível com o formato do kit.
 */
import type { DealStageValue, ActivityTypeValue } from '../types/api';

export type TranslationKey =
  | 'nav.dashboard' | 'nav.pipeline' | 'nav.companiesContacts' | 'nav.activities'
  | 'nav.swagger' | 'nav.architecture' | 'nav.reference' | 'nav.navigation' | 'nav.views' | 'common.signIn'
  | 'common.signOut' | 'common.loading' | 'common.search' | 'common.searchPlaceholder'
  | 'common.create' | 'common.cancel' | 'common.save' | 'common.delete' | 'common.back'
  | 'common.advance' | 'common.backStage' | 'common.currency'
  | 'health.checking' | 'health.ok' | 'health.offline' | 'health.hint'
  | 'login.title' | 'login.subtitle' | 'login.email' | 'login.password'
  | 'login.emailPlaceholder' | 'login.passwordPlaceholder' | 'login.submit'
  | 'login.demoHintTitle' | 'login.demoHint' | 'login.demoButton' | 'login.demoAuto'
  | 'login.errorFallback' | 'login.register' | 'login.fullName'
  | 'dashboard.title' | 'dashboard.subtitle' | 'dashboard.companies' | 'dashboard.contacts'
  | 'dashboard.openPipeline' | 'dashboard.won' | 'dashboard.pendingActivities'
  | 'dashboard.byStage' | 'dashboard.stage' | 'dashboard.count' | 'dashboard.totalValue'
  | 'dashboard.seed' | 'dashboard.clear' | 'dashboard.seeding' | 'dashboard.clearing'
  | 'dashboard.seedDone' | 'dashboard.clearDone' | 'dashboard.seedConfirm' | 'dashboard.clearConfirm'
  | 'dashboard.loadError' | 'dashboard.needLogin' | 'dashboard.needLoginDesc'
  | 'dashboard.legendaPipeline' | 'dashboard.legendaWon'
  | 'pipeline.title' | 'pipeline.subtitle' | 'pipeline.newOpportunity'
  | 'pipeline.newTitle' | 'pipeline.titleField' | 'pipeline.value' | 'pipeline.probability'
  | 'pipeline.company' | 'pipeline.contact' | 'pipeline.stage'
  | 'pipeline.noCompany' | 'pipeline.noContact' | 'pipeline.emptyColumn' | 'pipeline.loadError'
  | 'pipeline.createError' | 'pipeline.moveError' | 'pipeline.createSuccess'
  | 'stage.Lead' | 'stage.Qualification' | 'stage.Proposal' | 'stage.Negotiation' | 'stage.Won' | 'stage.Lost'
  | 'companies.title' | 'companies.subtitle' | 'companies.tabCompanies' | 'companies.tabContacts'
  | 'companies.newCompany' | 'companies.newContact' | 'companies.name' | 'companies.segment'
  | 'companies.website' | 'companies.phone' | 'companies.email' | 'companies.role'
  | 'companies.source' | 'companies.createdAt' | 'companies.loadError' | 'companies.createError'
  | 'companies.emptyCompanies' | 'companies.emptyContacts' | 'companies.searchHint'
  | 'companies.createSuccess'
  | 'activities.title' | 'activities.subtitle' | 'activities.newActivity' | 'activities.subject'
  | 'activities.type' | 'activities.notes' | 'activities.dueDate' | 'activities.status'
  | 'activities.pending' | 'activities.completed' | 'activities.all'
  | 'activities.toggleDone' | 'activities.togglePending' | 'activities.empty' | 'activities.loadError'
  | 'activities.createError' | 'activities.toggleError' | 'activities.createSuccess'
  | 'activityType.Call' | 'activityType.Meeting' | 'activityType.Email' | 'activityType.Note' | 'activityType.Task'
  | 'footer.version' | 'footer.stack' | 'footer.contact' | 'footer.swagger'
  | 'language.label' | 'api.offlineHint' | 'form.required';

const ptBR: Record<TranslationKey, string> = {
  'nav.dashboard': 'Painel', 'nav.pipeline': 'Pipeline', 'nav.companiesContacts': 'Empresas & Contatos',
  'nav.activities': 'Atividades', 'nav.swagger': 'Swagger API', 'nav.architecture': 'Arquitetura & Bastidores', 'nav.reference': 'Referência',
  'nav.navigation': 'Navegação', 'nav.views': 'Visões', 'common.signIn': 'Entrar', 'common.signOut': 'Sair',
  'common.loading': 'Carregando…', 'common.search': 'Buscar', 'common.searchPlaceholder': 'Buscar…',
  'common.create': 'Criar', 'common.cancel': 'Cancelar', 'common.save': 'Salvar', 'common.delete': 'Excluir',
  'common.back': 'Voltar', 'common.advance': 'Avançar', 'common.backStage': 'Voltar estágio',
  'common.currency': 'BRL',
  'health.checking': 'API…', 'health.ok': 'API Healthy', 'health.offline': 'API offline',
  'health.hint': 'API respondendo em /health',
  'login.title': 'Entrar no CRM Enterprise', 'login.subtitle': 'Acesse o painel comercial com seu e-mail e senha.',
  'login.email': 'E-mail', 'login.password': 'Senha', 'login.emailPlaceholder': 'voce@empresa.com',
  'login.passwordPlaceholder': 'Sua senha', 'login.submit': 'Entrar', 'login.demoHintTitle': 'Acesso rápido para demonstração',
  'login.demoHint': 'Usuário administrador já semeado no banco:',
  'login.demoButton': 'Entrar como Demo', 'login.demoAuto': 'Entrando como demo…',
  'login.errorFallback': 'Não foi possível entrar. Confira o e-mail e a senha.',
  'login.register': 'Criar conta', 'login.fullName': 'Nome completo',
  'dashboard.title': 'Painel do CRM', 'dashboard.subtitle': 'Visão comercial · Multi-Cloud · API em',
  'dashboard.companies': 'Empresas', 'dashboard.contacts': 'Contatos', 'dashboard.openPipeline': 'Pipeline Ativo ($)',
  'dashboard.won': 'Negócios Ganhos ($)', 'dashboard.pendingActivities': 'Atividades Pendentes',
  'dashboard.byStage': 'Resumo por estágio', 'dashboard.stage': 'Estágio', 'dashboard.count': 'Qtd.',
  'dashboard.totalValue': 'Valor total', 'dashboard.seed': 'Popular Demo', 'dashboard.clear': 'Limpar Demo',
  'dashboard.seeding': 'Populando…', 'dashboard.clearing': 'Limpando…',
  'dashboard.seedDone': 'Demo populado: {{companies}} empresas, {{contacts}} contatos, {{deals}} oportunidades, {{activities}} atividades.',
  'dashboard.clearDone': 'Demo limpo: {{companies}} empresas, {{contacts}} contatos, {{deals}} oportunidades, {{activities}} atividades removidas.',
  'dashboard.seedConfirm': 'Popular os dados de demonstração?', 'dashboard.clearConfirm': 'Limpar todos os dados de demonstração? Isso remove empresas, contatos, oportunidades e atividades.',
  'dashboard.loadError': 'Não foi possível carregar o resumo.',
  'dashboard.needLogin': 'Autenticação necessária para consultar o CRM',
  'dashboard.needLoginDesc': 'Entre com as credenciais de demonstração para visualizar métricas em tempo real, gerenciar o pipeline e acompanhar atividades.',
  'dashboard.legendaPipeline': 'Oportunidades abertas ponderadas', 'dashboard.legendaWon': 'Valor em negócios ganhos',
  'pipeline.title': 'Pipeline Comercial', 'pipeline.subtitle': 'Quadro Kanban · {{count}} oportunidades',
  'pipeline.newOpportunity': '+ Nova Oportunidade', 'pipeline.newTitle': 'Nova oportunidade',
  'pipeline.titleField': 'Título', 'pipeline.value': 'Valor ($)', 'pipeline.probability': 'Probabilidade (%)',
  'pipeline.company': 'Empresa', 'pipeline.contact': 'Contato',
  'pipeline.stage': 'Estágio', 'pipeline.noCompany': 'Sem empresa', 'pipeline.noContact': 'Sem contato',
  'pipeline.emptyColumn': 'Nenhuma oportunidade', 'pipeline.loadError': 'Não foi possível carregar o pipeline.',
  'pipeline.createError': 'Não foi possível criar a oportunidade.', 'pipeline.moveError': 'Não foi possível mover a oportunidade.',
  'pipeline.createSuccess': 'Oportunidade criada.',
  'stage.Lead': 'Lead', 'stage.Qualification': 'Qualification', 'stage.Proposal': 'Proposal',
  'stage.Negotiation': 'Negotiation', 'stage.Won': 'Won', 'stage.Lost': 'Lost',
  'companies.title': 'Empresas & Contatos', 'companies.subtitle': 'Cadastros comerciais e relacionamento',
  'companies.tabCompanies': 'Empresas', 'companies.tabContacts': 'Contatos',
  'companies.newCompany': '+ Nova Empresa', 'companies.newContact': '+ Novo Contato',
  'companies.name': 'Nome', 'companies.segment': 'Segmento', 'companies.website': 'Website',
  'companies.phone': 'Telefone', 'companies.email': 'E-mail', 'companies.role': 'Cargo',
  'companies.source': 'Origem', 'companies.createdAt': 'Criado em',
  'companies.loadError': 'Não foi possível carregar os cadastros.', 'companies.createError': 'Não foi possível criar o cadastro.',
  'companies.emptyCompanies': 'Nenhuma empresa encontrada.', 'companies.emptyContacts': 'Nenhum contato encontrado.',
  'companies.searchHint': 'Busque por nome, segmento ou e-mail…', 'companies.createSuccess': 'Cadastro criado.',
  'activities.title': 'Atividades', 'activities.subtitle': 'Tarefas, ligações, reuniões e e-mails vinculados ao pipeline',
  'activities.newActivity': '+ Nova Atividade', 'activities.subject': 'Assunto', 'activities.type': 'Tipo',
  'activities.notes': 'Notas', 'activities.dueDate': 'Vencimento', 'activities.status': 'Status',
  'activities.pending': 'Pendentes', 'activities.completed': 'Concluídas', 'activities.all': 'Todas',
  'activities.toggleDone': 'Marcar concluída', 'activities.togglePending': 'Reabrir', 'activities.empty': 'Nenhuma atividade.',
  'activities.loadError': 'Não foi possível carregar as atividades.', 'activities.createError': 'Não foi possível criar a atividade.',
  'activities.toggleError': 'Não foi possível atualizar a atividade.', 'activities.createSuccess': 'Atividade criada.',
  'activityType.Call': 'Ligação', 'activityType.Meeting': 'Reunião', 'activityType.Email': 'E-mail',
  'activityType.Note': 'Nota', 'activityType.Task': 'Tarefa',
  'footer.version': 'CRM Enterprise Platform v0.1.0', 'footer.stack': 'Multi-Cloud (.NET 8 + React + PostgreSQL)',
  'footer.contact': 'contato@maldonadopro.com', 'footer.swagger': 'Swagger API ↗',
  'language.label': 'Idioma', 'api.offlineHint': 'Não foi possível conectar à API. Verifique se o backend está no ar e tente novamente.',
  'form.required': 'Preencha os campos obrigatórios.',
};

const en: Record<TranslationKey, string> = {
  'nav.dashboard': 'Dashboard', 'nav.pipeline': 'Pipeline', 'nav.companiesContacts': 'Companies & Contacts',
  'nav.activities': 'Activities', 'nav.swagger': 'Swagger API', 'nav.architecture': 'Architecture & Tech', 'nav.reference': 'Reference',
  'nav.navigation': 'Navigation', 'nav.views': 'Views', 'common.signIn': 'Sign in', 'common.signOut': 'Sign out',
  'common.loading': 'Loading…', 'common.search': 'Search', 'common.searchPlaceholder': 'Search…',
  'common.create': 'Create', 'common.cancel': 'Cancel', 'common.save': 'Save', 'common.delete': 'Delete',
  'common.back': 'Back', 'common.advance': 'Advance', 'common.backStage': 'Back a stage',
  'common.currency': 'USD',
  'health.checking': 'API…', 'health.ok': 'API Healthy', 'health.offline': 'API offline',
  'health.hint': 'API responding at /health',
  'login.title': 'Sign in to CRM Enterprise', 'login.subtitle': 'Access the sales dashboard with your email and password.',
  'login.email': 'Email', 'login.password': 'Password', 'login.emailPlaceholder': 'you@company.com',
  'login.passwordPlaceholder': 'Your password', 'login.submit': 'Sign in', 'login.demoHintTitle': 'Quick demo access',
  'login.demoHint': 'Admin user already seeded in the database:',
  'login.demoButton': 'Sign in as Demo', 'login.demoAuto': 'Signing in as demo…',
  'login.errorFallback': 'Could not sign in. Check your email and password.',
  'login.register': 'Create account', 'login.fullName': 'Full name',
  'dashboard.title': 'CRM Dashboard', 'dashboard.subtitle': 'Sales overview · Multi-Cloud · API at',
  'dashboard.companies': 'Companies', 'dashboard.contacts': 'Contacts', 'dashboard.openPipeline': 'Open Pipeline ($)',
  'dashboard.won': 'Won Deals ($)', 'dashboard.pendingActivities': 'Pending Activities',
  'dashboard.byStage': 'Summary by stage', 'dashboard.stage': 'Stage', 'dashboard.count': 'Count',
  'dashboard.totalValue': 'Total value', 'dashboard.seed': 'Seed Demo', 'dashboard.clear': 'Clear Demo',
  'dashboard.seeding': 'Seeding…', 'dashboard.clearing': 'Clearing…',
  'dashboard.seedDone': 'Demo seeded: {{companies}} companies, {{contacts}} contacts, {{deals}} deals, {{activities}} activities.',
  'dashboard.clearDone': 'Demo cleared: {{companies}} companies, {{contacts}} contacts, {{deals}} deals, {{activities}} activities removed.',
  'dashboard.seedConfirm': 'Seed demo data?', 'dashboard.clearConfirm': 'Clear all demo data? This removes companies, contacts, deals and activities.',
  'dashboard.loadError': 'Could not load the summary.',
  'dashboard.needLogin': 'Authentication required to view the CRM',
  'dashboard.needLoginDesc': 'Sign in with the demo credentials to view live metrics, manage the pipeline and track activities.',
  'dashboard.legendaPipeline': 'Weighted open opportunities', 'dashboard.legendaWon': 'Won deals value',
  'pipeline.title': 'Sales Pipeline', 'pipeline.subtitle': 'Kanban board · {{count}} deals',
  'pipeline.newOpportunity': '+ New Opportunity', 'pipeline.newTitle': 'New opportunity',
  'pipeline.titleField': 'Title', 'pipeline.value': 'Value ($)', 'pipeline.probability': 'Probability (%)',
  'pipeline.company': 'Company', 'pipeline.contact': 'Contact',
  'pipeline.stage': 'Stage', 'pipeline.noCompany': 'No company', 'pipeline.noContact': 'No contact',
  'pipeline.emptyColumn': 'No opportunities', 'pipeline.loadError': 'Could not load the pipeline.',
  'pipeline.createError': 'Could not create the opportunity.', 'pipeline.moveError': 'Could not move the opportunity.',
  'pipeline.createSuccess': 'Opportunity created.',
  'stage.Lead': 'Lead', 'stage.Qualification': 'Qualification', 'stage.Proposal': 'Proposal',
  'stage.Negotiation': 'Negotiation', 'stage.Won': 'Won', 'stage.Lost': 'Lost',
  'companies.title': 'Companies & Contacts', 'companies.subtitle': 'Business records and relationships',
  'companies.tabCompanies': 'Companies', 'companies.tabContacts': 'Contacts',
  'companies.newCompany': '+ New Company', 'companies.newContact': '+ New Contact',
  'companies.name': 'Name', 'companies.segment': 'Segment', 'companies.website': 'Website',
  'companies.phone': 'Phone', 'companies.email': 'Email', 'companies.role': 'Role',
  'companies.source': 'Source', 'companies.createdAt': 'Created at',
  'companies.loadError': 'Could not load the records.', 'companies.createError': 'Could not create the record.',
  'companies.emptyCompanies': 'No companies found.', 'companies.emptyContacts': 'No contacts found.',
  'companies.searchHint': 'Search by name, segment or email…', 'companies.createSuccess': 'Record created.',
  'activities.title': 'Activities', 'activities.subtitle': 'Tasks, calls, meetings and emails linked to the pipeline',
  'activities.newActivity': '+ New Activity', 'activities.subject': 'Subject', 'activities.type': 'Type',
  'activities.notes': 'Notes', 'activities.dueDate': 'Due date', 'activities.status': 'Status',
  'activities.pending': 'Pending', 'activities.completed': 'Completed', 'activities.all': 'All',
  'activities.toggleDone': 'Mark done', 'activities.togglePending': 'Reopen', 'activities.empty': 'No activities.',
  'activities.loadError': 'Could not load activities.', 'activities.createError': 'Could not create the activity.',
  'activities.toggleError': 'Could not update the activity.', 'activities.createSuccess': 'Activity created.',
  'activityType.Call': 'Call', 'activityType.Meeting': 'Meeting', 'activityType.Email': 'Email',
  'activityType.Note': 'Note', 'activityType.Task': 'Task',
  'footer.version': 'CRM Enterprise Platform v0.1.0', 'footer.stack': 'Multi-Cloud (.NET 8 + React + PostgreSQL)',
  'footer.contact': 'contato@maldonadopro.com', 'footer.swagger': 'Swagger API ↗',
  'language.label': 'Language', 'api.offlineHint': 'Could not connect to the API. Check the backend is up and try again.',
  'form.required': 'Please fill in the required fields.',
};

const es: Record<TranslationKey, string> = {
  'nav.dashboard': 'Panel', 'nav.pipeline': 'Pipeline', 'nav.companiesContacts': 'Empresas y Contactos',
  'nav.activities': 'Actividades', 'nav.swagger': 'Swagger API', 'nav.architecture': 'Arquitectura y Tech', 'nav.reference': 'Referencia',
  'nav.navigation': 'Navegación', 'nav.views': 'Vistas', 'common.signIn': 'Iniciar sesión', 'common.signOut': 'Salir',
  'common.loading': 'Cargando…', 'common.search': 'Buscar', 'common.searchPlaceholder': 'Buscar…',
  'common.create': 'Crear', 'common.cancel': 'Cancelar', 'common.save': 'Guardar', 'common.delete': 'Eliminar',
  'common.back': 'Atrás', 'common.advance': 'Avanzar', 'common.backStage': 'Retroceder etapa',
  'common.currency': 'USD',
  'health.checking': 'API…', 'health.ok': 'API Healthy', 'health.offline': 'API sin conexión',
  'health.hint': 'API respondiendo en /health',
  'login.title': 'Ingresar al CRM Enterprise', 'login.subtitle': 'Accede al panel comercial con tu correo y contraseña.',
  'login.email': 'Correo', 'login.password': 'Contraseña', 'login.emailPlaceholder': 'tu@empresa.com',
  'login.passwordPlaceholder': 'Tu contraseña', 'login.submit': 'Ingresar', 'login.demoHintTitle': 'Acceso rápido de demostración',
  'login.demoHint': 'Usuario administrador ya creado en la base:',
  'login.demoButton': 'Entrar como Demo', 'login.demoAuto': 'Ingresando como demo…',
  'login.errorFallback': 'No se pudo ingresar. Verifica tu correo y contraseña.',
  'login.register': 'Crear cuenta', 'login.fullName': 'Nombre completo',
  'dashboard.title': 'Panel del CRM', 'dashboard.subtitle': 'Vista comercial · Multi-Cloud · API en',
  'dashboard.companies': 'Empresas', 'dashboard.contacts': 'Contactos', 'dashboard.openPipeline': 'Pipeline Activo ($)',
  'dashboard.won': 'Negocios Ganados ($)', 'dashboard.pendingActivities': 'Actividades Pendientes',
  'dashboard.byStage': 'Resumen por etapa', 'dashboard.stage': 'Etapa', 'dashboard.count': 'Cant.',
  'dashboard.totalValue': 'Valor total', 'dashboard.seed': 'Cargar Demo', 'dashboard.clear': 'Limpiar Demo',
  'dashboard.seeding': 'Cargando…', 'dashboard.clearing': 'Limpiando…',
  'dashboard.seedDone': 'Demo cargado: {{companies}} empresas, {{contacts}} contactos, {{deals}} oportunidades, {{activities}} actividades.',
  'dashboard.clearDone': 'Demo limpiado: {{companies}} empresas, {{contacts}} contactos, {{deals}} oportunidades, {{activities}} actividades eliminadas.',
  'dashboard.seedConfirm': '¿Cargar los datos de demostración?', 'dashboard.clearConfirm': '¿Limpiar todos los datos de demostración? Se eliminan empresas, contactos, oportunidades y actividades.',
  'dashboard.loadError': 'No se pudo cargar el resumen.',
  'dashboard.needLogin': 'Autenticación necesaria para consultar el CRM',
  'dashboard.needLoginDesc': 'Ingresa con las credenciales de demostración para ver métricas en tiempo real, gestionar el pipeline y seguir las actividades.',
  'dashboard.legendaPipeline': 'Oportunidades abiertas ponderadas', 'dashboard.legendaWon': 'Valor en negocios ganados',
  'pipeline.title': 'Pipeline Comercial', 'pipeline.subtitle': 'Tablero Kanban · {{count}} oportunidades',
  'pipeline.newOpportunity': '+ Nueva Oportunidad', 'pipeline.newTitle': 'Nueva oportunidad',
  'pipeline.titleField': 'Título', 'pipeline.value': 'Valor ($)', 'pipeline.probability': 'Probabilidad (%)',
  'pipeline.company': 'Empresa', 'pipeline.contact': 'Contacto',
  'pipeline.stage': 'Etapa', 'pipeline.noCompany': 'Sin empresa', 'pipeline.noContact': 'Sin contacto',
  'pipeline.emptyColumn': 'Sin oportunidades', 'pipeline.loadError': 'No se pudo cargar el pipeline.',
  'pipeline.createError': 'No se pudo crear la oportunidad.', 'pipeline.moveError': 'No se pudo mover la oportunidad.',
  'pipeline.createSuccess': 'Oportunidad creada.',
  'stage.Lead': 'Lead', 'stage.Qualification': 'Qualification', 'stage.Proposal': 'Proposal',
  'stage.Negotiation': 'Negotiation', 'stage.Won': 'Won', 'stage.Lost': 'Lost',
  'companies.title': 'Empresas y Contactos', 'companies.subtitle': 'Registros comerciales y relaciones',
  'companies.tabCompanies': 'Empresas', 'companies.tabContacts': 'Contactos',
  'companies.newCompany': '+ Nueva Empresa', 'companies.newContact': '+ Nuevo Contacto',
  'companies.name': 'Nombre', 'companies.segment': 'Segmento', 'companies.website': 'Sitio web',
  'companies.phone': 'Teléfono', 'companies.email': 'Correo', 'companies.role': 'Cargo',
  'companies.source': 'Origen', 'companies.createdAt': 'Creado el',
  'companies.loadError': 'No se pudieron cargar los registros.', 'companies.createError': 'No se pudo crear el registro.',
  'companies.emptyCompanies': 'No se encontraron empresas.', 'companies.emptyContacts': 'No se encontraron contactos.',
  'companies.searchHint': 'Busca por nombre, segmento o correo…', 'companies.createSuccess': 'Registro creado.',
  'activities.title': 'Actividades', 'activities.subtitle': 'Tareas, llamadas, reuniones y correos vinculados al pipeline',
  'activities.newActivity': '+ Nueva Actividad', 'activities.subject': 'Asunto', 'activities.type': 'Tipo',
  'activities.notes': 'Notas', 'activities.dueDate': 'Vencimiento', 'activities.status': 'Estado',
  'activities.pending': 'Pendientes', 'activities.completed': 'Completadas', 'activities.all': 'Todas',
  'activities.toggleDone': 'Marcar completada', 'activities.togglePending': 'Reabrir', 'activities.empty': 'Sin actividades.',
  'activities.loadError': 'No se pudieron cargar las actividades.', 'activities.createError': 'No se pudo crear la actividad.',
  'activities.toggleError': 'No se pudo actualizar la actividad.', 'activities.createSuccess': 'Actividad creada.',
  'activityType.Call': 'Llamada', 'activityType.Meeting': 'Reunión', 'activityType.Email': 'Correo',
  'activityType.Note': 'Nota', 'activityType.Task': 'Tarea',
  'footer.version': 'CRM Enterprise Platform v0.1.0', 'footer.stack': 'Multi-Cloud (.NET 8 + React + PostgreSQL)',
  'footer.contact': 'contato@maldonadopro.com', 'footer.swagger': 'Swagger API ↗',
  'language.label': 'Idioma', 'api.offlineHint': 'No se pudo conectar a la API. Verifica que el backend esté activo e inténtalo de nuevo.',
  'form.required': 'Completa los campos obligatorios.',
};

/** Dicionários completos; os demais códigos resolvem via fallback pt-BR. */
export const TRANSLATIONS: Partial<Record<string, Record<TranslationKey, string>>> = {
  'pt-BR': ptBR,
  en,
  es,
};

export function interpolate(template: string, params: Record<string, string | number> = {}): string {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (whole, name: string) =>
    name in params ? String(params[name]) : whole,
  );
}

export function translate(
  lang: string,
  key: TranslationKey,
  params: Record<string, string | number> = {},
): string {
  const dict = TRANSLATIONS[lang] ?? TRANSLATIONS[lang.split('-')[0]];
  const template = dict?.[key] ?? ptBR[key] ?? key;
  return interpolate(template, params);
}

const STAGE_KEYS: Record<DealStageValue, TranslationKey> = {
  1: 'stage.Lead', 2: 'stage.Qualification', 3: 'stage.Proposal',
  4: 'stage.Negotiation', 5: 'stage.Won', 6: 'stage.Lost',
};

const ACTIVITY_TYPE_KEYS: Record<ActivityTypeValue, TranslationKey> = {
  1: 'activityType.Call', 2: 'activityType.Meeting', 3: 'activityType.Email',
  4: 'activityType.Note', 5: 'activityType.Task',
};

export function stageKey(stage: DealStageValue): TranslationKey {
  return STAGE_KEYS[stage];
}

export function activityTypeKey(type: ActivityTypeValue): TranslationKey {
  return ACTIVITY_TYPE_KEYS[type];
}
