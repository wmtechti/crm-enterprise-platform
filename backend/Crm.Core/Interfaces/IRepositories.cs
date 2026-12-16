using Crm.Core.Entities;

namespace Crm.Core.Interfaces;

public interface IUserRepository
{
    Task<User?> GetByIdAsync(Guid id);
    Task<User?> GetByEmailAsync(string email);
    Task<IEnumerable<User>> GetAllAsync();
    Task<User> CreateAsync(User user);
    Task<User> UpdateAsync(User user);
    Task<bool> DeleteAsync(Guid id);
}

public interface ICompanyRepository
{
    Task<Company?> GetByIdAsync(Guid id);
    Task<IEnumerable<Company>> GetAllAsync(string? search = null);
    Task<Company> CreateAsync(Company company);
    Task<Company> UpdateAsync(Company company);
    Task<bool> DeleteAsync(Guid id);
    Task<int> CountAsync();
}

public interface IContactRepository
{
    Task<Contact?> GetByIdAsync(Guid id);
    Task<IEnumerable<Contact>> GetAllAsync(Guid? companyId = null, string? search = null);
    Task<Contact> CreateAsync(Contact contact);
    Task<Contact> UpdateAsync(Contact contact);
    Task<bool> DeleteAsync(Guid id);
    Task<int> CountAsync();
}

public interface IDealRepository
{
    Task<Deal?> GetByIdAsync(Guid id);
    Task<IEnumerable<Deal>> GetAllAsync(DealStage? stage = null, Guid? companyId = null, string? search = null);
    Task<IEnumerable<Deal>> GetByStageAsync(DealStage stage);
    Task<Deal> CreateAsync(Deal deal);
    Task<Deal> UpdateAsync(Deal deal);
    Task<bool> DeleteAsync(Guid id);
    Task<int> CountAsync();
    Task<int> CountByStageAsync(DealStage stage);
    Task<decimal> SumValueByStageAsync(DealStage stage);
}

public interface IActivityRepository
{
    Task<Activity?> GetByIdAsync(Guid id);
    Task<IEnumerable<Activity>> GetAllAsync(bool? completed = null, Guid? dealId = null, Guid? contactId = null);
    Task<Activity> CreateAsync(Activity activity);
    Task<Activity> UpdateAsync(Activity activity);
    Task<bool> DeleteAsync(Guid id);
    Task<int> CountAsync();
    Task<int> CountPendingAsync();
    Task<int> CountOverdueAsync();
}
