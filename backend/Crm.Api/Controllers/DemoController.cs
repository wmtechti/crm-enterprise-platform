using System.Security.Claims;
using Crm.Core.Entities;
using Crm.Infrastructure.Data;
using Crm.Infrastructure.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Crm.Api.Controllers;

public record DemoByStageSummary(int Lead, int Qualification, int Proposal, int Negotiation, int Won, int Lost);
public record DemoSeedResponse(int CreatedCompanies, int CreatedContacts, int CreatedDeals, int CreatedActivities, DemoByStageSummary ByStage);
public record DemoClearResponse(int ClearedCompanies, int ClearedContacts, int ClearedDeals, int ClearedActivities);

[ApiController]
[Route("api/[controller]")]
[Authorize]
[Produces("application/json")]
public class DemoController : ControllerBase
{
    private readonly CrmDbContext _context;

    public DemoController(CrmDbContext context)
    {
        _context = context;
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("sub")?.Value;
        return Guid.TryParse(userIdClaim, out var userId) ? userId : Guid.Empty;
    }

    [HttpPost("seed")]
    [ProducesResponseType(typeof(DemoSeedResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<DemoSeedResponse>> Seed()
    {
        var userId = GetCurrentUserId();
        if (userId == Guid.Empty)
            return Unauthorized();

        var now = DateTime.UtcNow;

        // --- Empresas (4) ---
        var companyDefs = new (string Name, string Segment, string Website, string Phone)[]
        {
            ("TechBrasil Sistemas", "Tecnologia", "https://techbrasil.example.com", "+55 11 4000-1001"),
            ("Varejo Sul Distribuidora", "Varejo", "https://varejosul.example.com", "+55 41 4000-1002"),
            ("Clínica Vitta Saúde", "Saúde", "https://clinicavitta.example.com", "+55 21 4000-1003"),
            ("Construtora Horizonte", "Construção", "https://horizonte.example.com", "+55 31 4000-1004")
        };

        var companies = new List<Company>();
        foreach (var def in companyDefs)
        {
            var company = new Company
            {
                Name = def.Name,
                Segment = def.Segment,
                Website = def.Website,
                Phone = def.Phone,
                CreatedAt = now.AddDays(-30)
            };
            companies.Add(company);
            _context.Companies.Add(company);
        }
        await _context.SaveChangesAsync();

        // --- Contatos (6) ---
        var contactDefs = new (string Name, string Email, string Phone, string Role, int CompanyIndex, string Source)[]
        {
            ("Mariana Costa", "mariana.costa@techbrasil.example.com", "+55 11 91000-2001", "CTO", 0, "Indicação"),
            ("Rafael Almeida", "rafael.almeida@techbrasil.example.com", "+55 11 91000-2002", "Gerente de TI", 0, "Website"),
            ("Juliana Ferreira", "juliana.ferreira@varejosul.example.com", "+55 41 91000-2003", "Diretora Comercial", 1, "Evento"),
            ("Carlos Mendes", "carlos.mendes@clinicavitta.example.com", "+55 21 91000-2004", "Administrador", 2, "Indicação"),
            ("Fernanda Rocha", "fernanda.rocha@horizonte.example.com", "+55 31 91000-2005", "Gerente de Compras", 3, "LinkedIn"),
            ("Paulo Andrade", "paulo.andrade@horizonte.example.com", "+55 31 91000-2006", "Diretor de Obras", 3, "Evento")
        };

        var contacts = new List<Contact>();
        foreach (var def in contactDefs)
        {
            var contact = new Contact
            {
                Name = def.Name,
                Email = def.Email,
                Phone = def.Phone,
                Role = def.Role,
                CompanyId = companies[def.CompanyIndex].Id,
                Source = def.Source,
                CreatedAt = now.AddDays(-25)
            };
            contacts.Add(contact);
            _context.Contacts.Add(contact);
        }
        await _context.SaveChangesAsync();

        // --- Oportunidades (12): 2 por estágio ---
        var dealDefs = new (string Title, decimal Value, DealStage Stage, int CompanyIndex, int ContactIndex, int DaysAgo)[]
        {
            ("Implantação CRM corporativo", 85000m, DealStage.Lead, 0, 0, 2),
            ("Licenças anuais plataforma de vendas", 42000m, DealStage.Lead, 1, 2, 4),
            ("Migração para nuvem privada", 126000m, DealStage.Qualification, 0, 1, 9),
            ("Sistema de agendamento online", 38000m, DealStage.Qualification, 2, 3, 12),
            ("Renovação contrato de suporte N2", 64000m, DealStage.Proposal, 0, 0, 15),
            ("Expansão rede de lojas – PDV", 98000m, DealStage.Proposal, 1, 2, 18),
            ("Projeto telemedicina integrada", 210000m, DealStage.Negotiation, 2, 3, 22),
            ("ERP obras e orçamentos", 175000m, DealStage.Negotiation, 3, 4, 26),
            ("Automação de atendimento WhatsApp", 56000m, DealStage.Won, 1, 2, 35),
            ("Infraestrutura de rede filial Norte", 73000m, DealStage.Won, 3, 5, 40),
            ("Treinamento comercial equipe externa", 25000m, DealStage.Lost, 2, 3, 45),
            ("Consultoria LGPD e compliance", 31000m, DealStage.Lost, 0, 1, 50)
        };

        var deals = new List<Deal>();
        foreach (var def in dealDefs)
        {
            var createdAt = now.AddDays(-def.DaysAgo);
            var deal = new Deal
            {
                Title = def.Title,
                Value = def.Value,
                Stage = def.Stage,
                Probability = DealService.DefaultProbability(def.Stage),
                CompanyId = companies[def.CompanyIndex].Id,
                ContactId = contacts[def.ContactIndex].Id,
                OwnerId = userId,
                CreatedAt = createdAt,
                UpdatedAt = createdAt.AddDays(1)
            };
            deals.Add(deal);
            _context.Deals.Add(deal);
        }
        await _context.SaveChangesAsync();

        // --- Atividades (8) ligadas às oportunidades/contatos ---
        var activities = new List<Activity>
        {
            new() { Type = ActivityType.Call, Subject = "Qualificar lead TechBrasil", Notes = "Confirmar orçamento e decisor.", DueDate = now.AddDays(-1), Completed = true, DealId = deals[0].Id, ContactId = contacts[0].Id, CreatedAt = now.AddDays(-2) },
            new() { Type = ActivityType.Meeting, Subject = "Reunião de discovery Varejo Sul", Notes = "Apresentar roadmap do CRM.", DueDate = now.AddDays(2), Completed = false, DealId = deals[1].Id, ContactId = contacts[2].Id, CreatedAt = now.AddDays(-2) },
            new() { Type = ActivityType.Email, Subject = "Enviar proposta migração nuvem", Notes = "Anexar escopo técnico e SLA.", DueDate = now.AddDays(1), Completed = false, DealId = deals[2].Id, ContactId = contacts[1].Id, CreatedAt = now.AddDays(-3) },
            new() { Type = ActivityType.Task, Subject = "Revisar contrato suporte N2", Notes = "Validar cláusulas de renovação.", DueDate = now.AddDays(-3), Completed = false, DealId = deals[4].Id, ContactId = contacts[0].Id, CreatedAt = now.AddDays(-5) },
            new() { Type = ActivityType.Call, Subject = "Follow-up proposta PDV", Notes = "Reagendar com diretoria comercial.", DueDate = now.AddDays(3), Completed = false, DealId = deals[5].Id, ContactId = contacts[2].Id, CreatedAt = now.AddDays(-4) },
            new() { Type = ActivityType.Meeting, Subject = "Negociação telemedicina", Notes = "Revisar preços e cronograma.", DueDate = now.AddDays(4), Completed = false, DealId = deals[6].Id, ContactId = contacts[3].Id, CreatedAt = now.AddDays(-6) },
            new() { Type = ActivityType.Note, Subject = "Registro pós-venda WhatsApp", Notes = "Cliente validou fluxo de atendimento.", DueDate = now.AddDays(-10), Completed = true, DealId = deals[8].Id, ContactId = contacts[2].Id, CreatedAt = now.AddDays(-10) },
            new() { Type = ActivityType.Task, Subject = "Mapear motivos de perda LGPD", Notes = "Registrar lições aprendidas.", DueDate = now.AddDays(5), Completed = false, DealId = deals[11].Id, ContactId = contacts[1].Id, CreatedAt = now.AddDays(-7) }
        };

        _context.Activities.AddRange(activities);
        await _context.SaveChangesAsync();

        var summary = new DemoByStageSummary(
            Lead: deals.Count(d => d.Stage == DealStage.Lead),
            Qualification: deals.Count(d => d.Stage == DealStage.Qualification),
            Proposal: deals.Count(d => d.Stage == DealStage.Proposal),
            Negotiation: deals.Count(d => d.Stage == DealStage.Negotiation),
            Won: deals.Count(d => d.Stage == DealStage.Won),
            Lost: deals.Count(d => d.Stage == DealStage.Lost)
        );

        return Ok(new DemoSeedResponse(companies.Count, contacts.Count, deals.Count, activities.Count, summary));
    }

    [HttpPost("load")]
    [ProducesResponseType(typeof(DemoSeedResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<DemoSeedResponse>> Load([FromQuery] int perStatus = 5)
    {
        var userId = GetCurrentUserId();
        if (userId == Guid.Empty)
            return Unauthorized();

        var countPerStatus = Math.Clamp(perStatus, 1, 50);
        var now = DateTime.UtcNow;

        var segments = new[] { "Tecnologia", "Varejo", "Saúde", "Construção", "Agronegócio" };
        var companies = new List<Company>();
        for (var i = 1; i <= countPerStatus; i++)
        {
            var seg = segments[(i - 1) % segments.Length];
            var company = new Company
            {
                Name = $"Empresa Carga {i:00} ({seg})",
                Segment = seg,
                Website = $"https://carga{i:00}.example.com",
                Phone = $"+55 11 4100-{1000 + i:0000}",
                CreatedAt = now.AddDays(-30 + i)
            };
            companies.Add(company);
            _context.Companies.Add(company);
        }
        await _context.SaveChangesAsync();

        var roles = new[] { "CTO", "Diretor Comercial", "Gerente de TI", "Head de Operações", "Comprador Sênior" };
        var sources = new[] { "Indicação", "Website", "LinkedIn", "Evento", "WhatsApp" };
        var contacts = new List<Contact>();
        for (var i = 1; i <= countPerStatus * 2; i++)
        {
            var company = companies[(i - 1) % companies.Count];
            var contact = new Contact
            {
                Name = $"Contato Carga {i:00}",
                Email = $"contato.carga{i:00}@example.com",
                Phone = $"+55 11 92000-{2000 + i:0000}",
                Role = roles[(i - 1) % roles.Length],
                CompanyId = company.Id,
                Source = sources[(i - 1) % sources.Length],
                CreatedAt = now.AddDays(-25 + (i % 20))
            };
            contacts.Add(contact);
            _context.Contacts.Add(contact);
        }
        await _context.SaveChangesAsync();

        var stages = Enum.GetValues<DealStage>();
        var deals = new List<Deal>();
        foreach (var stage in stages)
        {
            for (var i = 1; i <= countPerStatus; i++)
            {
                var idx = deals.Count;
                var company = companies[idx % companies.Count];
                var contact = contacts[idx % contacts.Count];
                var createdAt = now.AddDays(-45 + (idx % 40));
                var deal = new Deal
                {
                    Title = $"[{stage}] Oportunidade Carga {i:00} - {company.Segment}",
                    Value = 25000m + (i * 15000m) + ((int)stage * 10000m),
                    Stage = stage,
                    Probability = DealService.DefaultProbability(stage),
                    CompanyId = company.Id,
                    ContactId = contact.Id,
                    OwnerId = userId,
                    CreatedAt = createdAt,
                    UpdatedAt = createdAt.AddDays(1)
                };
                deals.Add(deal);
                _context.Deals.Add(deal);
            }
        }
        await _context.SaveChangesAsync();

        var activityTypes = Enum.GetValues<ActivityType>();
        var activities = new List<Activity>();
        foreach (var actType in activityTypes)
        {
            for (var i = 1; i <= countPerStatus; i++)
            {
                var idx = activities.Count;
                var deal = deals[idx % deals.Count];
                var contact = contacts[idx % contacts.Count];
                activities.Add(new Activity
                {
                    Type = actType,
                    Subject = $"[{actType}] Atividade Carga {i:00} - {deal.Stage}",
                    Notes = $"Registro automático de carga #{i} para {actType}.",
                    DueDate = now.AddDays((i % 2 == 0) ? i : -i),
                    Completed = i % 2 == 0,
                    DealId = deal.Id,
                    ContactId = contact.Id,
                    CreatedAt = now.AddDays(-10 + i)
                });
            }
        }
        _context.Activities.AddRange(activities);
        await _context.SaveChangesAsync();

        var summary = new DemoByStageSummary(
            Lead: deals.Count(d => d.Stage == DealStage.Lead),
            Qualification: deals.Count(d => d.Stage == DealStage.Qualification),
            Proposal: deals.Count(d => d.Stage == DealStage.Proposal),
            Negotiation: deals.Count(d => d.Stage == DealStage.Negotiation),
            Won: deals.Count(d => d.Stage == DealStage.Won),
            Lost: deals.Count(d => d.Stage == DealStage.Lost)
        );

        return Ok(new DemoSeedResponse(companies.Count, contacts.Count, deals.Count, activities.Count, summary));
    }

    [HttpPost("clear")]
    [ProducesResponseType(typeof(DemoClearResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<DemoClearResponse>> Clear()
    {
        // Preserva Users para manter autenticação/login funcionando após limpeza.
        // Ordem: Activities -> Deals -> Contacts -> Companies (FKs).
        var activities = await _context.Activities.ToListAsync();
        var deals = await _context.Deals.ToListAsync();
        var contacts = await _context.Contacts.ToListAsync();
        var companies = await _context.Companies.ToListAsync();

        if (activities.Count > 0)
            _context.Activities.RemoveRange(activities);
        if (deals.Count > 0)
            _context.Deals.RemoveRange(deals);
        if (contacts.Count > 0)
            _context.Contacts.RemoveRange(contacts);
        if (companies.Count > 0)
            _context.Companies.RemoveRange(companies);

        await _context.SaveChangesAsync();

        return Ok(new DemoClearResponse(companies.Count, contacts.Count, deals.Count, activities.Count));
    }
}
