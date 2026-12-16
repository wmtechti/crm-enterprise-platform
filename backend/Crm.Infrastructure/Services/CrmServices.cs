using Crm.Core.DTOs;
using Crm.Core.Entities;
using Crm.Core.Interfaces;

namespace Crm.Infrastructure.Services;

// ---------- Company ----------
public interface ICompanyService
{
    Task<CompanyResponseDto?> GetByIdAsync(Guid id);
    Task<IEnumerable<CompanyResponseDto>> GetAllAsync(string? search = null);
    Task<CompanyResponseDto> CreateAsync(CreateCompanyDto dto);
    Task<CompanyResponseDto?> UpdateAsync(Guid id, UpdateCompanyDto dto);
    Task<bool> DeleteAsync(Guid id);
}

public class CompanyService : ICompanyService
{
    private readonly ICompanyRepository _repo;
    public CompanyService(ICompanyRepository repo) => _repo = repo;

    private static CompanyResponseDto Map(Company c) =>
        new(c.Id, c.Name, c.Segment, c.Website, c.Phone, c.CreatedAt);

    public async Task<CompanyResponseDto?> GetByIdAsync(Guid id)
    {
        var company = await _repo.GetByIdAsync(id);
        return company == null ? null : Map(company);
    }

    public async Task<IEnumerable<CompanyResponseDto>> GetAllAsync(string? search = null)
    {
        var companies = await _repo.GetAllAsync(search);
        return companies.Select(Map);
    }

    public async Task<CompanyResponseDto> CreateAsync(CreateCompanyDto dto)
    {
        var company = new Company
        {
            Name = dto.Name,
            Segment = dto.Segment,
            Website = dto.Website,
            Phone = dto.Phone
        };
        var created = await _repo.CreateAsync(company);
        return Map(created);
    }

    public async Task<CompanyResponseDto?> UpdateAsync(Guid id, UpdateCompanyDto dto)
    {
        var company = await _repo.GetByIdAsync(id);
        if (company == null) return null;
        if (!string.IsNullOrWhiteSpace(dto.Name)) company.Name = dto.Name;
        if (dto.Segment != null) company.Segment = dto.Segment;
        if (dto.Website != null) company.Website = dto.Website;
        if (dto.Phone != null) company.Phone = dto.Phone;
        var updated = await _repo.UpdateAsync(company);
        return Map(updated);
    }

    public Task<bool> DeleteAsync(Guid id) => _repo.DeleteAsync(id);
}

// ---------- Contact ----------
public interface IContactService
{
    Task<ContactResponseDto?> GetByIdAsync(Guid id);
    Task<IEnumerable<ContactResponseDto>> GetAllAsync(Guid? companyId = null, string? search = null);
    Task<ContactResponseDto> CreateAsync(CreateContactDto dto);
    Task<ContactResponseDto?> UpdateAsync(Guid id, UpdateContactDto dto);
    Task<bool> DeleteAsync(Guid id);
}

public class ContactService : IContactService
{
    private readonly IContactRepository _repo;
    public ContactService(IContactRepository repo) => _repo = repo;

    private static ContactResponseDto Map(Contact c) =>
        new(c.Id, c.Name, c.Email, c.Phone, c.Role, c.CompanyId, c.Company?.Name, c.Source, c.CreatedAt);

    public async Task<ContactResponseDto?> GetByIdAsync(Guid id)
    {
        var contact = await _repo.GetByIdAsync(id);
        return contact == null ? null : Map(contact);
    }

    public async Task<IEnumerable<ContactResponseDto>> GetAllAsync(Guid? companyId = null, string? search = null)
    {
        var contacts = await _repo.GetAllAsync(companyId, search);
        return contacts.Select(Map);
    }

    public async Task<ContactResponseDto> CreateAsync(CreateContactDto dto)
    {
        var contact = new Contact
        {
            Name = dto.Name,
            Email = dto.Email,
            Phone = dto.Phone,
            Role = dto.Role,
            CompanyId = dto.CompanyId,
            Source = dto.Source
        };
        var created = await _repo.CreateAsync(contact);
        // Reload to populate Company navigation for the response.
        var loaded = await _repo.GetByIdAsync(created.Id);
        return Map(loaded ?? created);
    }

    public async Task<ContactResponseDto?> UpdateAsync(Guid id, UpdateContactDto dto)
    {
        var contact = await _repo.GetByIdAsync(id);
        if (contact == null) return null;
        if (!string.IsNullOrWhiteSpace(dto.Name)) contact.Name = dto.Name;
        if (dto.Email != null) contact.Email = dto.Email;
        if (dto.Phone != null) contact.Phone = dto.Phone;
        if (dto.Role != null) contact.Role = dto.Role;
        if (dto.CompanyId != null) contact.CompanyId = dto.CompanyId;
        if (dto.Source != null) contact.Source = dto.Source;
        await _repo.UpdateAsync(contact);
        contact.Company = null;
        var loaded = await _repo.GetByIdAsync(id);
        return loaded == null ? null : Map(loaded);
    }

    public Task<bool> DeleteAsync(Guid id) => _repo.DeleteAsync(id);
}

// ---------- Deal ----------
public interface IDealService
{
    Task<DealResponseDto?> GetByIdAsync(Guid id);
    Task<IEnumerable<DealResponseDto>> GetAllAsync(DealStage? stage = null, Guid? companyId = null, string? search = null);
    Task<IEnumerable<DealResponseDto>> GetByStageAsync(DealStage stage);
    Task<DealResponseDto> CreateAsync(CreateDealDto dto, Guid ownerId);
    Task<DealResponseDto?> UpdateAsync(Guid id, UpdateDealDto dto);
    Task<DealResponseDto?> UpdateStageAsync(Guid id, DealStage stage);
    Task<bool> DeleteAsync(Guid id);
    Task<int> CountAsync();
    Task<int> CountByStageAsync(DealStage stage);
}

public class DealService : IDealService
{
    private readonly IDealRepository _repo;
    public DealService(IDealRepository repo) => _repo = repo;

    public static int DefaultProbability(DealStage stage) => stage switch
    {
        DealStage.Lead => 10,
        DealStage.Qualification => 25,
        DealStage.Proposal => 50,
        DealStage.Negotiation => 75,
        DealStage.Won => 100,
        DealStage.Lost => 0,
        _ => 10
    };

    private static DealResponseDto Map(Deal d) =>
        new(d.Id, d.Title, d.Value, d.Stage, d.Probability, d.CompanyId, d.Company?.Name,
            d.ContactId, d.Contact?.Name, d.OwnerId, d.CreatedAt, d.UpdatedAt);

    public async Task<DealResponseDto?> GetByIdAsync(Guid id)
    {
        var deal = await _repo.GetByIdAsync(id);
        return deal == null ? null : Map(deal);
    }

    public async Task<IEnumerable<DealResponseDto>> GetAllAsync(DealStage? stage = null, Guid? companyId = null, string? search = null)
    {
        var deals = await _repo.GetAllAsync(stage, companyId, search);
        return deals.Select(Map);
    }

    public async Task<IEnumerable<DealResponseDto>> GetByStageAsync(DealStage stage)
    {
        var deals = await _repo.GetByStageAsync(stage);
        return deals.Select(Map);
    }

    public async Task<DealResponseDto> CreateAsync(CreateDealDto dto, Guid ownerId)
    {
        var deal = new Deal
        {
            Title = dto.Title,
            Value = dto.Value,
            Stage = dto.Stage,
            // Probability 0 (default do DTO) = usar o default do estágio.
            Probability = dto.Probability > 0 ? dto.Probability : DefaultProbability(dto.Stage),
            CompanyId = dto.CompanyId,
            ContactId = dto.ContactId,
            OwnerId = dto.OwnerId ?? (ownerId != Guid.Empty ? ownerId : null)
        };
        var created = await _repo.CreateAsync(deal);
        var loaded = await _repo.GetByIdAsync(created.Id);
        return Map(loaded ?? created);
    }

    public async Task<DealResponseDto?> UpdateAsync(Guid id, UpdateDealDto dto)
    {
        var deal = await _repo.GetByIdAsync(id);
        if (deal == null) return null;
        if (!string.IsNullOrWhiteSpace(dto.Title)) deal.Title = dto.Title;
        if (dto.Value.HasValue) deal.Value = dto.Value.Value;
        if (dto.Probability.HasValue) deal.Probability = dto.Probability.Value;
        if (dto.Stage.HasValue) deal.Stage = dto.Stage.Value;
        if (dto.CompanyId.HasValue) deal.CompanyId = dto.CompanyId;
        if (dto.ContactId.HasValue) deal.ContactId = dto.ContactId;
        if (dto.OwnerId.HasValue) deal.OwnerId = dto.OwnerId;
        await _repo.UpdateAsync(deal);
        var loaded = await _repo.GetByIdAsync(id);
        return loaded == null ? null : Map(loaded);
    }

    public async Task<DealResponseDto?> UpdateStageAsync(Guid id, DealStage stage)
    {
        var deal = await _repo.GetByIdAsync(id);
        if (deal == null) return null;
        deal.Stage = stage;
        deal.Probability = DefaultProbability(stage);
        await _repo.UpdateAsync(deal);
        var loaded = await _repo.GetByIdAsync(id);
        return loaded == null ? null : Map(loaded);
    }

    public Task<bool> DeleteAsync(Guid id) => _repo.DeleteAsync(id);
    public Task<int> CountAsync() => _repo.CountAsync();
    public Task<int> CountByStageAsync(DealStage stage) => _repo.CountByStageAsync(stage);
}

// ---------- Activity ----------
public interface IActivityService
{
    Task<ActivityResponseDto?> GetByIdAsync(Guid id);
    Task<IEnumerable<ActivityResponseDto>> GetAllAsync(bool? completed = null, Guid? dealId = null, Guid? contactId = null);
    Task<ActivityResponseDto> CreateAsync(CreateActivityDto dto);
    Task<ActivityResponseDto?> UpdateAsync(Guid id, UpdateActivityDto dto);
    Task<ActivityResponseDto?> ToggleAsync(Guid id);
    Task<bool> DeleteAsync(Guid id);
}

public class ActivityService : IActivityService
{
    private readonly IActivityRepository _repo;
    public ActivityService(IActivityRepository repo) => _repo = repo;

    private static ActivityResponseDto Map(Activity a) =>
        new(a.Id, a.Type, a.Subject, a.Notes, a.DueDate, a.Completed, a.DealId, a.Deal?.Title,
            a.ContactId, a.Contact?.Name, a.CreatedAt);

    public async Task<ActivityResponseDto?> GetByIdAsync(Guid id)
    {
        var activity = await _repo.GetByIdAsync(id);
        return activity == null ? null : Map(activity);
    }

    public async Task<IEnumerable<ActivityResponseDto>> GetAllAsync(bool? completed = null, Guid? dealId = null, Guid? contactId = null)
    {
        var activities = await _repo.GetAllAsync(completed, dealId, contactId);
        return activities.Select(Map);
    }

    public async Task<ActivityResponseDto> CreateAsync(CreateActivityDto dto)
    {
        var activity = new Activity
        {
            Subject = dto.Subject,
            Type = dto.Type,
            Notes = dto.Notes,
            DueDate = dto.DueDate,
            DealId = dto.DealId,
            ContactId = dto.ContactId
        };
        var created = await _repo.CreateAsync(activity);
        var loaded = await _repo.GetByIdAsync(created.Id);
        return Map(loaded ?? created);
    }

    public async Task<ActivityResponseDto?> UpdateAsync(Guid id, UpdateActivityDto dto)
    {
        var activity = await _repo.GetByIdAsync(id);
        if (activity == null) return null;
        if (!string.IsNullOrWhiteSpace(dto.Subject)) activity.Subject = dto.Subject;
        if (dto.Type.HasValue) activity.Type = dto.Type.Value;
        if (dto.Notes != null) activity.Notes = dto.Notes;
        if (dto.DueDate.HasValue) activity.DueDate = dto.DueDate;
        if (dto.Completed.HasValue) activity.Completed = dto.Completed.Value;
        if (dto.DealId.HasValue) activity.DealId = dto.DealId;
        if (dto.ContactId.HasValue) activity.ContactId = dto.ContactId;
        await _repo.UpdateAsync(activity);
        var loaded = await _repo.GetByIdAsync(id);
        return loaded == null ? null : Map(loaded);
    }

    public async Task<ActivityResponseDto?> ToggleAsync(Guid id)
    {
        var activity = await _repo.GetByIdAsync(id);
        if (activity == null) return null;
        activity.Completed = !activity.Completed;
        await _repo.UpdateAsync(activity);
        var loaded = await _repo.GetByIdAsync(id);
        return loaded == null ? null : Map(loaded);
    }

    public Task<bool> DeleteAsync(Guid id) => _repo.DeleteAsync(id);
}

// ---------- Dashboard ----------
public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync();
}

public class DashboardService : IDashboardService
{
    private readonly ICompanyRepository _companies;
    private readonly IContactRepository _contacts;
    private readonly IDealRepository _deals;
    private readonly IActivityRepository _activities;

    public DashboardService(
        ICompanyRepository companies,
        IContactRepository contacts,
        IDealRepository deals,
        IActivityRepository activities)
    {
        _companies = companies;
        _contacts = contacts;
        _deals = deals;
        _activities = activities;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync()
    {
        var stages = Enum.GetValues<DealStage>();
        var byStage = new List<DealByStageDto>();
        decimal pipelineValue = 0;
        decimal weighted = 0;

        foreach (var stage in stages)
        {
            var count = await _deals.CountByStageAsync(stage);
            var total = await _deals.SumValueByStageAsync(stage);
            byStage.Add(new DealByStageDto(stage, count, total));
            if (stage is not (DealStage.Won or DealStage.Lost))
                pipelineValue += total;
        }

        var openDeals = byStage.Where(b => b.Stage is not (DealStage.Won or DealStage.Lost)).Sum(b => b.Count);
        var wonValue = byStage.First(b => b.Stage == DealStage.Won).TotalValue;

        var openDealList = (await _deals.GetAllAsync()).Where(d => d.Stage is not (DealStage.Won or DealStage.Lost));
        weighted = openDealList.Sum(d => d.Value * d.Probability / 100m);

        return new DashboardSummaryDto(
            TotalCompanies: await _companies.CountAsync(),
            TotalContacts: await _contacts.CountAsync(),
            TotalDeals: await _deals.CountAsync(),
            OpenDeals: openDeals,
            WonDeals: byStage.First(b => b.Stage == DealStage.Won).Count,
            LostDeals: byStage.First(b => b.Stage == DealStage.Lost).Count,
            PipelineValue: pipelineValue,
            WonValue: wonValue,
            WeightedPipelineValue: weighted,
            TotalActivities: await _activities.CountAsync(),
            PendingActivities: await _activities.CountPendingAsync(),
            OverdueActivities: await _activities.CountOverdueAsync(),
            ByStage: byStage);
    }
}
