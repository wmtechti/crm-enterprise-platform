using Crm.Core.Entities;

namespace Crm.Core.DTOs;

// Auth
public record LoginDto(string Email, string Password);
public record RegisterDto(string Email, string Password, string FullName);
public record AuthResponseDto(string Token, DateTime ExpiresAt, UserDto User);
public record UserDto(Guid Id, string Email, string FullName, string Role);

// Companies
public record CreateCompanyDto(string Name, string? Segment = null, string? Website = null, string? Phone = null);
public record UpdateCompanyDto(string? Name = null, string? Segment = null, string? Website = null, string? Phone = null);
public record CompanyResponseDto(Guid Id, string Name, string? Segment, string? Website, string? Phone, DateTime CreatedAt);

// Contacts
public record CreateContactDto(string Name, string? Email = null, string? Phone = null, string? Role = null, Guid? CompanyId = null, string? Source = null);
public record UpdateContactDto(string? Name = null, string? Email = null, string? Phone = null, string? Role = null, Guid? CompanyId = null, string? Source = null);
public record ContactResponseDto(Guid Id, string Name, string? Email, string? Phone, string? Role, Guid? CompanyId, string? CompanyName, string? Source, DateTime CreatedAt);

// Deals
public record CreateDealDto(string Title, decimal Value = 0, DealStage Stage = DealStage.Lead, int Probability = 0, Guid? CompanyId = null, Guid? ContactId = null, Guid? OwnerId = null);
public record UpdateDealDto(string? Title = null, decimal? Value = null, DealStage? Stage = null, int? Probability = null, Guid? CompanyId = null, Guid? ContactId = null, Guid? OwnerId = null);
public record UpdateDealStageDto(DealStage Stage);
public record DealResponseDto(Guid Id, string Title, decimal Value, DealStage Stage, int Probability, Guid? CompanyId, string? CompanyName, Guid? ContactId, string? ContactName, Guid? OwnerId, DateTime CreatedAt, DateTime UpdatedAt);

// Activities
public record CreateActivityDto(string Subject, ActivityType Type = ActivityType.Task, string? Notes = null, DateTime? DueDate = null, Guid? DealId = null, Guid? ContactId = null);
public record UpdateActivityDto(string? Subject = null, ActivityType? Type = null, string? Notes = null, DateTime? DueDate = null, bool? Completed = null, Guid? DealId = null, Guid? ContactId = null);
public record ActivityResponseDto(Guid Id, ActivityType Type, string Subject, string? Notes, DateTime? DueDate, bool Completed, Guid? DealId, string? DealTitle, Guid? ContactId, string? ContactName, DateTime CreatedAt);

// Dashboard
public record DealByStageDto(DealStage Stage, int Count, decimal TotalValue);
public record DashboardSummaryDto(
    int TotalCompanies,
    int TotalContacts,
    int TotalDeals,
    int OpenDeals,
    int WonDeals,
    int LostDeals,
    decimal PipelineValue,
    decimal WonValue,
    decimal WeightedPipelineValue,
    int TotalActivities,
    int PendingActivities,
    int OverdueActivities,
    IEnumerable<DealByStageDto> ByStage);

public record PagedResult<T>(
    IEnumerable<T> Items,
    int TotalCount,
    int Page,
    int PageSize,
    int TotalPages);
