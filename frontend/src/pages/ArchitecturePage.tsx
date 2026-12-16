import { useI18n } from '../i18n/I18nContext';
import { API_BASE } from '../services/api';

interface CopyBlock {
  title: string;
  subtitle: string;
  pitchTitle: string;
  pitchBody: string;
  diagramTitle: string;
  diagramSub: string;
  cloudTitle: string;
  cloudSub: string;
  finopsNote: string;
  aiTitle: string;
  aiSub: string;
  reposTitle: string;
  reposSub: string;
}

const COPY: Record<'pt' | 'en' | 'es', CopyBlock> = {
  pt: {
    title: 'Arquitetura & Bastidores',
    subtitle: 'Engenharia de Software Assistida por IA · Portabilidade Multi-Cloud (Azure, AWS, GCP) · FinOps',
    pitchTitle: 'Visão Executiva para Avaliação Técnica',
    pitchBody:
      'Este CRM corporativo foi construído em .NET 8 + React 19 + PostgreSQL 16 como um monorepo portável, sem vendor lock-in. A mesma base de código roda em Azure Container Apps, AWS ECS Fargate, Google Cloud Run ou Docker Swarm via Terraform e Docker, com alternância de custo em banco de dados pela flag enable_managed_db.',
    diagramTitle: 'Arquitetura da Solução (Fluxo End-to-End)',
    diagramSub: 'Separação limpa em camadas (Api → Core → Infrastructure), proxy same-origin e entrega contínua.',
    cloudTitle: 'Portabilidade Multi-Cloud & FinOps (Azure · AWS · GCP · VPS)',
    cloudSub: 'Módulos Terraform independentes em infra/azure, infra/aws e infra/gcp prontos para provisionamento.',
    finopsNote:
      'Flag FinOps enable_managed_db: false usa container PostgreSQL econômico em demos/homologação; true ativa banco gerenciado (Flexible Server / RDS / Cloud SQL) com backups e alta disponibilidade.',
    aiTitle: 'Engenharia de Software Assistida por IA (Bastidores)',
    aiSub: 'Como agentes especializados, validação automatizada e governança aceleraram a entrega com qualidade.',
    reposTitle: 'Ecossistema Multi-Repo no GitHub & APIs ao Vivo',
    reposSub: 'Repositórios públicos preparados para auditoria técnica de código, Terraform e CI/CD.',
  },
  en: {
    title: 'Architecture & Behind the Scenes',
    subtitle: 'AI-Assisted Software Engineering · Multi-Cloud Portability (Azure, AWS, GCP) · FinOps',
    pitchTitle: 'Executive Overview for Technical Evaluators',
    pitchBody:
      'This enterprise CRM was built with .NET 8 + React 19 + PostgreSQL 16 as a portable monorepo with zero vendor lock-in. The exact same codebase deploys to Azure Container Apps, AWS ECS Fargate, Google Cloud Run, or Docker Swarm via Terraform and Docker, toggling managed database cost through enable_managed_db.',
    diagramTitle: 'Solution Architecture (End-to-End Flow)',
    diagramSub: 'Clean layered backend (Api → Core → Infrastructure), same-origin Nginx proxy, and automated CI/CD.',
    cloudTitle: 'Multi-Cloud Portability & FinOps (Azure · AWS · GCP · VPS)',
    cloudSub: 'Dedicated Terraform stacks in infra/azure, infra/aws, and infra/gcp validated on every commit.',
    finopsNote:
      'FinOps flag enable_managed_db: false runs a low-cost containerized PostgreSQL for demos; true provisions managed databases (Flexible Server / RDS / Cloud SQL) for production.',
    aiTitle: 'AI-Assisted Software Engineering (How It Was Built)',
    aiSub: 'How specialized AI agents, automated quality gates, and portfolio governance delivered production-ready code.',
    reposTitle: 'Multi-Repo GitHub Ecosystem & Live APIs',
    reposSub: 'Public repositories ready for technical inspection of source code, Terraform modules, and CI/CD pipelines.',
  },
  es: {
    title: 'Arquitectura y Bastidores',
    subtitle: 'Ingeniería de Software Asistida por IA · Portabilidad Multi-Cloud (Azure, AWS, GCP) · FinOps',
    pitchTitle: 'Visión Ejecutiva para Evaluación Técnica',
    pitchBody:
      'Este CRM corporativo fue construido en .NET 8 + React 19 + PostgreSQL 16 como un monorepo portable sin vendor lock-in. El mismo código se despliega en Azure Container Apps, AWS ECS Fargate, Google Cloud Run o Docker Swarm mediante Terraform y Docker, controlando costos con la variable enable_managed_db.',
    diagramTitle: 'Arquitectura de la Solución (Flujo End-to-End)',
    diagramSub: 'Arquitectura limpia en capas (Api → Core → Infrastructure), proxy same-origin y entrega continua.',
    cloudTitle: 'Portabilidad Multi-Cloud y FinOps (Azure · AWS · GCP · VPS)',
    cloudSub: 'Módulos Terraform independientes en infra/azure, infra/aws e infra/gcp validados en cada commit.',
    finopsNote:
      'Flag FinOps enable_managed_db: false usa PostgreSQL en contenedor para demos; true activa base gestionada (Flexible Server / RDS / Cloud SQL) en producción.',
    aiTitle: 'Ingeniería de Software Asistida por IA',
    aiSub: 'Cómo agentes especializados, pruebas automatizadas y gobernanza aceleraron la entrega con calidad.',
    reposTitle: 'Ecosistema Multi-Repo en GitHub y APIs en Vivo',
    reposSub: 'Repositorios públicos listos para revisión técnica de código, Terraform y CI/CD.',
  },
};

export default function ArchitecturePage() {
  const { lang } = useI18n();
  const c = lang.startsWith('pt') ? COPY.pt : lang.startsWith('es') ? COPY.es : COPY.en;
  const isPt = lang.startsWith('pt');

  const clouds = [
    {
      name: 'Microsoft Azure',
      path: 'infra/azure/',
      badge: 'Container Apps',
      stripe: 'stat-stripe-blue',
      items: [
        isPt ? 'Compute: Azure Container Apps' : 'Compute: Azure Container Apps',
        'Registry: Azure Container Registry (ACR)',
        'Secrets: Azure Key Vault + Managed Identity',
        'DB: PostgreSQL Flexible Server (enable_managed_db)',
      ],
    },
    {
      name: 'Amazon Web Services',
      path: 'infra/aws/',
      badge: 'ECS Fargate',
      stripe: 'stat-stripe-orange',
      items: [
        'Compute: ECS Fargate + Application Load Balancer',
        'Registry: Amazon ECR',
        'Secrets: AWS Secrets Manager + IAM Roles',
        'DB: Amazon RDS PostgreSQL (enable_managed_db)',
      ],
    },
    {
      name: 'Google Cloud Platform',
      path: 'infra/gcp/',
      badge: 'Cloud Run v2',
      stripe: 'stat-stripe-purple',
      items: [
        'Compute: Cloud Run v2 (serverless containers)',
        'Registry: Artifact Registry',
        'Secrets: GCP Secret Manager + Service Account',
        'DB: Cloud SQL PostgreSQL (enable_managed_db)',
      ],
    },
    {
      name: 'VPS Demo (FinOps)',
      path: 'deploy/stack-vps.yaml',
      badge: 'Docker Swarm',
      stripe: 'stat-stripe-accent',
      items: [
        'Compute: Docker Swarm + Traefik Reverse Proxy',
        'TLS: HTTPS automático (Let’s Encrypt)',
        'Network: crm_internal overlay isolada',
        isPt ? 'DB: PostgreSQL 16 dedicado (custo zero cloud)' : 'DB: Dedicated PostgreSQL 16 (zero cloud idle cost)',
      ],
    },
  ];

  const costTitle = isPt
    ? 'Painel de Custo / Benefício & FinOps'
    : lang.startsWith('es')
      ? 'Panel de Costo / Beneficio y FinOps'
      : 'Cost / Benefit & FinOps Panel';
  const costSub = isPt
    ? 'Comparativo de custo estimado mensal por cenário e retorno técnico/financeiro da arquitetura Multi-Cloud.'
    : lang.startsWith('es')
      ? 'Comparativa de costo mensual estimado por escenario y retorno técnico/financiero.'
      : 'Estimated monthly cost comparison per scenario and technical/financial ROI.';

  const costScenarios = [
    {
      scenario: isPt ? 'Demo / Portfólio (VPS Swarm)' : 'Demo / Portfolio (VPS Swarm)',
      flag: 'Container DB',
      compute: 'Docker Swarm + Traefik',
      database: 'PostgreSQL 16 (container)',
      cost: isPt ? '~$0 extra / mês' : '~$0 extra / mo',
      bestFor: isPt ? 'Demos ao vivo, entrevistas e validação funcional' : 'Live demos, interviews and functional QA',
    },
    {
      scenario: isPt ? 'Cloud Econômico (Dev / Homolog)' : 'Cost-Optimized Cloud (Dev / Staging)',
      flag: 'enable_managed_db = false',
      compute: 'Container Apps / Fargate / Cloud Run',
      database: isPt ? 'PostgreSQL em container' : 'Containerized PostgreSQL',
      cost: isPt ? '~$15 – $30 / mês' : '~$15 – $30 / mo',
      bestFor: isPt ? 'Ambientes de teste com escala sob demanda (scale-to-zero)' : 'Test environments with scale-to-zero',
    },
    {
      scenario: isPt ? 'Cloud Produção (Enterprise)' : 'Production Cloud (Enterprise)',
      flag: 'enable_managed_db = true',
      compute: isPt ? 'Compute gerenciado + Autoscaling' : 'Managed compute + Autoscaling',
      database: 'Flexible Server / RDS / Cloud SQL',
      cost: isPt ? '~$65 – $120 / mês' : '~$65 – $120 / mo',
      bestFor: isPt ? 'Produção com backups automáticos, SSL e alta disponibilidade' : 'Production with automated backups, SSL and HA',
    },
  ];

  const roiCards = [
    {
      title: 'Zero Vendor Lock-in',
      value: isPt ? '3 Nuvens + VPS' : '3 Clouds + VPS',
      desc: isPt
        ? 'Mesma imagem Docker e mesma API .NET 8 rodando em Azure, AWS, GCP ou Swarm sem reescrever código.'
        : 'Same Docker image and .NET 8 API running on Azure, AWS, GCP or Swarm without code rewrites.',
    },
    {
      title: isPt ? 'Economia FinOps em Demo/Dev' : 'FinOps Savings in Demo/Dev',
      value: isPt ? 'até 80%' : 'up to 80%',
      desc: isPt
        ? 'Alternando enable_managed_db=false, elimina-se o custo fixo de banco gerenciado fora de produção.'
        : 'Setting enable_managed_db=false removes fixed managed DB cost outside production.',
    },
    {
      title: isPt ? 'Velocidade de Entrega (AI-SDD)' : 'Delivery Speed (AI-SDD)',
      value: isPt ? 'Fases curtas' : 'Short phases',
      desc: isPt
        ? 'Especificação por fases + validação automática (27 xUnit, Vite, Terraform) reduzem semanas para horas.'
        : 'Phased specs + automated gates (27 xUnit, Vite, Terraform) compress weeks into hours.',
    },
    {
      title: isPt ? 'Segurança por Padrão' : 'Security by Default',
      value: isPt ? 'Zero segredos' : 'Zero secrets',
      desc: isPt
        ? 'Credenciais isoladas em Key Vault / Secrets Manager / Secret Manager + autenticação JWT Bearer.'
        : 'Credentials isolated in Key Vault / Secrets Manager / Secret Manager + JWT Bearer auth.',
    },
  ];

  const aiPillars = [
    {
      title: isPt ? '1. Arquitetura Orientada a Especificação (AI-SDD)' : '1. Spec-Driven AI Engineering',
      desc: isPt
        ? 'Desenvolvimento dividido em fases sequenciais verificáveis (Backend .NET 8 → Frontend React → Multi-Cloud Terraform → Deploy VPS), evitando geração monolítica sem testes.'
        : 'Built in verifiable sequential phases (.NET 8 Backend → React Frontend → Multi-Cloud Terraform → VPS Deploy) with strict test gates.',
    },
    {
      title: isPt ? '2. Orquestração & Roteamento Multi-LLM' : '2. Multi-LLM Routing & FinOps',
      desc: isPt
        ? 'Uso de gateway local (OmniRoute) + observabilidade central (HubLLM) com fallback automático entre modelos, telemetria de tokens e estimativa de economia.'
        : 'Local LLM gateway (OmniRoute) paired with central observability (HubLLM) tracking token usage, automatic fallback, and cost savings.',
    },
    {
      title: isPt ? '3. Trava de Qualidade & CI/CD (6 Jobs)' : '3. Automated Quality Gates & CI/CD',
      desc: isPt
        ? 'Todo push dispara 6 validações no GitHub Actions: 27 testes xUnit (.NET 8), TypeScript + Vite build, Docker Buildx e terraform fmt/validate para Azure, AWS e GCP.'
        : 'Every push triggers 6 GitHub Actions jobs: 27 xUnit tests (.NET 8), TypeScript + Vite build, Docker Buildx, and terraform fmt/validate across Azure, AWS, and GCP.',
    },
    {
      title: isPt ? '4. Padrão Dia 0 & Socialização entre IAs' : '4. Day-0 Standards & AI Context',
      desc: isPt
        ? 'Nasce pronto para múltiplos idiomas (i18n nativo) e mantém documentação viva de arquitetura e diário de desenvolvimento.'
        : 'Ships with native multi-language i18n readiness and living architecture documentation.',
    },
  ];

  const repos = [
    {
      name: 'wmtechti/crm-enterprise-platform',
      tag: 'Monorepo CRM · Multi-Cloud',
      url: 'https://github.com/wmtechti/crm-enterprise-platform',
      desc: isPt
        ? 'Este projeto: .NET 8 + React 19 + PostgreSQL + Terraform (Azure, AWS, GCP) + Docker Swarm.'
        : 'This project: .NET 8 + React 19 + PostgreSQL + Terraform (Azure, AWS, GCP) + Docker Swarm.',
    },
    {
      name: 'wmtechti/azure-enterprise-platform',
      tag: 'Service Desk · Azure',
      url: 'https://github.com/wmtechti/azure-enterprise-platform',
      desc: isPt
        ? 'Referência Azure Container Apps + PostgreSQL Flexible Server (ao vivo em servicedesk.maldonadopro.com).'
        : 'Azure Container Apps + PostgreSQL Flexible Server reference implementation.',
    },
    {
      name: 'wmtechti/aws-enterprise-platform',
      tag: 'Service Desk · AWS',
      url: 'https://github.com/wmtechti/aws-enterprise-platform',
      desc: isPt
        ? 'Mesma arquitetura portada para AWS ECS Fargate + ALB + RDS PostgreSQL.'
        : 'Same architecture ported to AWS ECS Fargate + ALB + RDS PostgreSQL.',
    },
    {
      name: 'wmtechti/gcp-enterprise-platform',
      tag: 'Service Desk · GCP',
      url: 'https://github.com/wmtechti/gcp-enterprise-platform',
      desc: isPt
        ? 'Mesma arquitetura portada para Google Cloud Run + Cloud SQL PostgreSQL.'
        : 'Same architecture ported to Google Cloud Run + Cloud SQL PostgreSQL.',
    },
  ];

  return (
    <div className="arch-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{c.title}</h1>
          <p className="page-sub">{c.subtitle}</p>
        </div>
        <div className="page-actions">
          <a
            href="https://github.com/wmtechti/crm-enterprise-platform"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            GitHub Monorepo ↗
          </a>
          <a
            href={`${API_BASE}/swagger`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
          >
            Swagger API ↗
          </a>
        </div>
      </div>

      {/* Pitch Executivo */}
      <article className="ws-card arch-pitch">
        <div className="ws-card-stripe stat-stripe-accent" />
        <div className="ws-card-body">
          <div className="arch-badges-row">
            <span className="arch-pill">.NET 8 Web API</span>
            <span className="arch-pill">React 19 + TypeScript</span>
            <span className="arch-pill">PostgreSQL 16</span>
            <span className="arch-pill">Terraform Multi-Cloud</span>
            <span className="arch-pill">27 xUnit Tests</span>
            <span className="arch-pill">PT-BR · EN · ES (i18n)</span>
          </div>
          <h2 className="ws-name" style={{ marginTop: 10 }}>{c.pitchTitle}</h2>
          <p className="arch-lead">{c.pitchBody}</p>
        </div>
      </article>

      {/* Diagrama Visual SVG da Solução */}
      <section className="arch-section">
        <h2 className="section-heading">{c.diagramTitle}</h2>
        <p className="section-sub">{c.diagramSub}</p>
        <div className="arch-diagram-card">
          <svg viewBox="0 0 920 220" className="arch-svg" role="img" aria-label={c.diagramTitle}>
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#58a6ff" />
              </marker>
            </defs>

            {/* Box 1: Browser / React */}
            <rect x="16" y="34" width="185" height="96" rx="10" fill="#0d1117" stroke="#58a6ff" strokeWidth="1.5" />
            <text x="108" y="64" textAnchor="middle" fill="#e6edf3" fontSize="13" fontWeight="700">React 19 SPA</text>
            <text x="108" y="84" textAnchor="middle" fill="#8b949e" fontSize="11">Dashboard Shell + Kanban</text>
            <text x="108" y="102" textAnchor="middle" fill="#3fb950" fontSize="10.5">i18n PT/EN/ES · JWT</text>

            <line x1="201" y1="82" x2="245" y2="82" stroke="#58a6ff" strokeWidth="2" markerEnd="url(#arrow)" />

            {/* Box 2: Edge / Nginx + Traefik */}
            <rect x="249" y="34" width="185" height="96" rx="10" fill="#0d1117" stroke="#a371f7" strokeWidth="1.5" />
            <text x="341" y="64" textAnchor="middle" fill="#e6edf3" fontSize="13" fontWeight="700">Edge &amp; Proxy</text>
            <text x="341" y="84" textAnchor="middle" fill="#8b949e" fontSize="11">Traefik TLS + Nginx</text>
            <text x="341" y="102" textAnchor="middle" fill="#a371f7" fontSize="10.5">/api · /swagger · /health</text>

            <line x1="434" y1="82" x2="478" y2="82" stroke="#58a6ff" strokeWidth="2" markerEnd="url(#arrow)" />

            {/* Box 3: .NET 8 API */}
            <rect x="482" y="34" width="200" height="96" rx="10" fill="#0d1117" stroke="#3fb950" strokeWidth="1.5" />
            <text x="582" y="64" textAnchor="middle" fill="#e6edf3" fontSize="13" fontWeight="700">.NET 8 Web API</text>
            <text x="582" y="84" textAnchor="middle" fill="#8b949e" fontSize="11">Api → Core → Infrastructure</text>
            <text x="582" y="102" textAnchor="middle" fill="#3fb950" fontSize="10.5">OAS 2.0 · 27 xUnit Tests</text>

            <line x1="682" y1="82" x2="726" y2="82" stroke="#58a6ff" strokeWidth="2" markerEnd="url(#arrow)" />

            {/* Box 4: PostgreSQL */}
            <rect x="730" y="34" width="174" height="96" rx="10" fill="#0d1117" stroke="#f0883e" strokeWidth="1.5" />
            <text x="817" y="64" textAnchor="middle" fill="#e6edf3" fontSize="13" fontWeight="700">PostgreSQL 16</text>
            <text x="817" y="84" textAnchor="middle" fill="#8b949e" fontSize="11">EF Core + Npgsql</text>
            <text x="817" y="102" textAnchor="middle" fill="#f0883e" fontSize="10.5">enable_managed_db</text>

            {/* Bottom bar: Multi-Cloud Targets */}
            <rect x="16" y="156" width="888" height="46" rx="8" fill="#0d1117" stroke="#30363d" strokeWidth="1" />
            <text x="460" y="184" textAnchor="middle" fill="#c9d1d9" fontSize="11.5">
              GitHub Actions CI/CD (6 Jobs)  →  Azure Container Apps  |  AWS ECS Fargate  |  GCP Cloud Run  |  Docker Swarm VPS
            </text>
          </svg>
        </div>
      </section>

      {/* Multi-Cloud & FinOps */}
      <section className="arch-section">
        <h2 className="section-heading">{c.cloudTitle}</h2>
        <p className="section-sub">{c.cloudSub}</p>
        <div className="arch-grid-4">
          {clouds.map((cl) => (
            <article key={cl.name} className="ws-card">
              <div className={`ws-card-stripe ${cl.stripe}`} />
              <div className="ws-card-body">
                <div className="arch-card-head">
                  <h3 className="ws-name">{cl.name}</h3>
                  <span className="arch-pill">{cl.badge}</span>
                </div>
                <code className="arch-path">{cl.path}</code>
                <ul className="arch-list">
                  {cl.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
        <div className="arch-finops-banner">
          <strong>FinOps:</strong> {c.finopsNote}
        </div>
      </section>

      {/* Painel de Custo / Benefício & FinOps */}
      <section className="arch-section">
        <h2 className="section-heading">{costTitle}</h2>
        <p className="section-sub">{costSub}</p>
        <div className="arch-grid-4">
          {roiCards.map((rc) => (
            <article key={rc.title} className="ws-card">
              <div className="ws-card-stripe stat-stripe-accent" />
              <div className="ws-card-body">
                <div className="stat-label">{rc.title}</div>
                <div className="arch-roi-val">{rc.value}</div>
                <p className="arch-desc">{rc.desc}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="table-wrap">
          <table className="tickets-table">
            <thead>
              <tr>
                <th>{isPt ? 'Cenário' : 'Scenario'}</th>
                <th>{isPt ? 'Flag FinOps' : 'FinOps Flag'}</th>
                <th>Compute</th>
                <th>{isPt ? 'Banco de Dados' : 'Database'}</th>
                <th>{isPt ? 'Custo Estimado' : 'Estimated Cost'}</th>
                <th>{isPt ? 'Indicação' : 'Best For'}</th>
              </tr>
            </thead>
            <tbody>
              {costScenarios.map((cs) => (
                <tr key={cs.scenario}>
                  <td>
                    <strong>{cs.scenario}</strong>
                  </td>
                  <td>
                    <code>{cs.flag}</code>
                  </td>
                  <td>{cs.compute}</td>
                  <td>{cs.database}</td>
                  <td>
                    <strong style={{ color: '#3fb950' }}>{cs.cost}</strong>
                  </td>
                  <td>{cs.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Engenharia Assistida por IA */}
      <section className="arch-section">
        <h2 className="section-heading">{c.aiTitle}</h2>
        <p className="section-sub">{c.aiSub}</p>
        <div className="arch-grid-2">
          {aiPillars.map((p) => (
            <article key={p.title} className="ws-card">
              <div className="ws-card-stripe stat-stripe-blue" />
              <div className="ws-card-body">
                <h3 className="ws-name">{p.title}</h3>
                <p className="arch-desc">{p.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Multi-Repo GitHub */}
      <section className="arch-section">
        <h2 className="section-heading">{c.reposTitle}</h2>
        <p className="section-sub">{c.reposSub}</p>
        <div className="arch-grid-2">
          {repos.map((r) => (
            <a
              key={r.name}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ws-card arch-repo-link"
            >
              <div className="ws-card-stripe stat-stripe-purple" />
              <div className="ws-card-body">
                <div className="arch-card-head">
                  <h3 className="ws-name">{r.name} ↗</h3>
                  <span className="arch-pill">{r.tag}</span>
                </div>
                <p className="arch-desc">{r.desc}</p>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
