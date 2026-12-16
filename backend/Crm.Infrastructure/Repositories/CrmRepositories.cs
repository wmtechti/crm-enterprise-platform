using Crm.Core.Entities;
using Crm.Core.Interfaces;
using Crm.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Crm.Infrastructure.Repositories;

public class UserRepository : IUserRepository
{
    private readonly CrmDbContext _context;
    public UserRepository(CrmDbContext context) => _context = context;

    public async Task<User?> GetByIdAsync(Guid id) => await _context.Users.FindAsync(id);
    public async Task<User?> GetByEmailAsync(string email) =>
        await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
    public async Task<IEnumerable<User>> GetAllAsync() =>
        await _context.Users.Where(u => u.IsActive).ToListAsync();
    public async Task<User> CreateAsync(User user)
    {
        _context.Users.Add(user);
        await _context.SaveChangesAsync();
        return user;
    }
    public async Task<User> UpdateAsync(User user)
    {
        _context.Users.Update(user);
        await _context.SaveChangesAsync();
        return user;
    }
    public async Task<bool> DeleteAsync(Guid id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return false;
        _context.Users.Remove(user);
        await _context.SaveChangesAsync();
        return true;
    }
}

public class CompanyRepository : ICompanyRepository
{
    private readonly CrmDbContext _context;
    public CompanyRepository(CrmDbContext context) => _context = context;

    public async Task<Company?> GetByIdAsync(Guid id) => await _context.Companies.FindAsync(id);

    public async Task<IEnumerable<Company>> GetAllAsync(string? search = null)
    {
        var query = _context.Companies.AsQueryable();
        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(c => c.Name.Contains(search) || (c.Segment != null && c.Segment.Contains(search)));
        return await query.OrderBy(c => c.Name).ToListAsync();
    }

    public async Task<Company> CreateAsync(Company company)
    {
        _context.Companies.Add(company);
        await _context.SaveChangesAsync();
        return company;
    }
    public async Task<Company> UpdateAsync(Company company)
    {
        _context.Companies.Update(company);
        await _context.SaveChangesAsync();
        return company;
    }
    public async Task<bool> DeleteAsync(Guid id)
    {
        var company = await _context.Companies.FindAsync(id);
        if (company == null) return false;
        _context.Companies.Remove(company);
        await _context.SaveChangesAsync();
        return true;
    }
    public Task<int> CountAsync() => _context.Companies.CountAsync();
}

public class ContactRepository : IContactRepository
{
    private readonly CrmDbContext _context;
    public ContactRepository(CrmDbContext context) => _context = context;

    public async Task<Contact?> GetByIdAsync(Guid id) =>
        await _context.Contacts.Include(c => c.Company).FirstOrDefaultAsync(c => c.Id == id);

    public async Task<IEnumerable<Contact>> GetAllAsync(Guid? companyId = null, string? search = null)
    {
        var query = _context.Contacts.Include(c => c.Company).AsQueryable();
        if (companyId.HasValue)
            query = query.Where(c => c.CompanyId == companyId.Value);
        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(c => c.Name.Contains(search) || (c.Email != null && c.Email.Contains(search)));
        return await query.OrderBy(c => c.Name).ToListAsync();
    }

    public async Task<Contact> CreateAsync(Contact contact)
    {
        _context.Contacts.Add(contact);
        await _context.SaveChangesAsync();
        return contact;
    }
    public async Task<Contact> UpdateAsync(Contact contact)
    {
        _context.Contacts.Update(contact);
        await _context.SaveChangesAsync();
        return contact;
    }
    public async Task<bool> DeleteAsync(Guid id)
    {
        var contact = await _context.Contacts.FindAsync(id);
        if (contact == null) return false;
        _context.Contacts.Remove(contact);
        await _context.SaveChangesAsync();
        return true;
    }
    public Task<int> CountAsync() => _context.Contacts.CountAsync();
}

public class DealRepository : IDealRepository
{
    private readonly CrmDbContext _context;
    public DealRepository(CrmDbContext context) => _context = context;

    private IQueryable<Deal> WithRelations() =>
        _context.Deals.Include(d => d.Company).Include(d => d.Contact).Include(d => d.Owner);

    public async Task<Deal?> GetByIdAsync(Guid id) =>
        await WithRelations().FirstOrDefaultAsync(d => d.Id == id);

    public async Task<IEnumerable<Deal>> GetAllAsync(DealStage? stage = null, Guid? companyId = null, string? search = null)
    {
        var query = WithRelations();
        if (stage.HasValue)
            query = query.Where(d => d.Stage == stage.Value);
        if (companyId.HasValue)
            query = query.Where(d => d.CompanyId == companyId.Value);
        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(d => d.Title.Contains(search));
        return await query.OrderByDescending(d => d.CreatedAt).ToListAsync();
    }

    public async Task<IEnumerable<Deal>> GetByStageAsync(DealStage stage) =>
        await WithRelations().Where(d => d.Stage == stage).OrderByDescending(d => d.CreatedAt).ToListAsync();

    public async Task<Deal> CreateAsync(Deal deal)
    {
        _context.Deals.Add(deal);
        await _context.SaveChangesAsync();
        return deal;
    }
    public async Task<Deal> UpdateAsync(Deal deal)
    {
        deal.UpdatedAt = DateTime.UtcNow;
        _context.Deals.Update(deal);
        await _context.SaveChangesAsync();
        return deal;
    }
    public async Task<bool> DeleteAsync(Guid id)
    {
        var deal = await _context.Deals.FindAsync(id);
        if (deal == null) return false;
        _context.Deals.Remove(deal);
        await _context.SaveChangesAsync();
        return true;
    }
    public Task<int> CountAsync() => _context.Deals.CountAsync();
    public Task<int> CountByStageAsync(DealStage stage) => _context.Deals.CountAsync(d => d.Stage == stage);
    public async Task<decimal> SumValueByStageAsync(DealStage stage) =>
        await _context.Deals.Where(d => d.Stage == stage).SumAsync(d => d.Value);
}

public class ActivityRepository : IActivityRepository
{
    private readonly CrmDbContext _context;
    public ActivityRepository(CrmDbContext context) => _context = context;

    private IQueryable<Activity> WithRelations() =>
        _context.Activities.Include(a => a.Deal).Include(a => a.Contact);

    public async Task<Activity?> GetByIdAsync(Guid id) =>
        await WithRelations().FirstOrDefaultAsync(a => a.Id == id);

    public async Task<IEnumerable<Activity>> GetAllAsync(bool? completed = null, Guid? dealId = null, Guid? contactId = null)
    {
        var query = WithRelations();
        if (completed.HasValue)
            query = query.Where(a => a.Completed == completed.Value);
        if (dealId.HasValue)
            query = query.Where(a => a.DealId == dealId.Value);
        if (contactId.HasValue)
            query = query.Where(a => a.ContactId == contactId.Value);
        return await query.OrderBy(a => a.DueDate ?? DateTime.MaxValue).ThenByDescending(a => a.CreatedAt).ToListAsync();
    }

    public async Task<Activity> CreateAsync(Activity activity)
    {
        _context.Activities.Add(activity);
        await _context.SaveChangesAsync();
        return activity;
    }
    public async Task<Activity> UpdateAsync(Activity activity)
    {
        _context.Activities.Update(activity);
        await _context.SaveChangesAsync();
        return activity;
    }
    public async Task<bool> DeleteAsync(Guid id)
    {
        var activity = await _context.Activities.FindAsync(id);
        if (activity == null) return false;
        _context.Activities.Remove(activity);
        await _context.SaveChangesAsync();
        return true;
    }
    public Task<int> CountAsync() => _context.Activities.CountAsync();
    public Task<int> CountPendingAsync() => _context.Activities.CountAsync(a => !a.Completed);
    public Task<int> CountOverdueAsync()
    {
        var now = DateTime.UtcNow;
        return _context.Activities.CountAsync(a => !a.Completed && a.DueDate != null && a.DueDate < now);
    }
}
