using Crm.Core.DTOs;
using Crm.Core.Entities;
using Crm.Infrastructure.Repositories;
using Crm.Infrastructure.Services;
using FluentAssertions;

namespace Crm.Tests;

public class CrmServiceTests
{
    [Fact]
    public async Task CompanyService_CRUD_ShouldWork()
    {
        using var context = TestHelpers.CreateContext();
        var service = new CompanyService(new CompanyRepository(context));

        var created = await service.CreateAsync(
            new CreateCompanyDto("Gama ME", Segment: "Comércio", Website: "https://gama.example.com", Phone: "+55 11 4000-0000"));

        created.Name.Should().Be("Gama ME");
        created.Id.Should().NotBeEmpty();

        var fetched = await service.GetByIdAsync(created.Id);
        fetched!.Name.Should().Be("Gama ME");

        var updated = await service.UpdateAsync(created.Id, new UpdateCompanyDto(Segment: "Indústria"));
        updated!.Segment.Should().Be("Indústria");

        var deleted = await service.DeleteAsync(created.Id);
        deleted.Should().BeTrue();
        (await service.GetByIdAsync(created.Id)).Should().BeNull();
    }

    [Fact]
    public async Task ContactService_CRUD_ShouldWorkAndLinkCompany()
    {
        using var context = TestHelpers.CreateContext();
        var companyRepo = new CompanyRepository(context);
        var company = await companyRepo.CreateAsync(new Company { Name = "Delta SA" });

        var service = new ContactService(new ContactRepository(context));
        var created = await service.CreateAsync(new CreateContactDto(
            "Duda Lima", Email: "duda@delta.example.com", Role: "CFO", CompanyId: company.Id, Source: "Evento"));

        created.CompanyId.Should().Be(company.Id);
        created.CompanyName.Should().Be("Delta SA");

        var updated = await service.UpdateAsync(created.Id, new UpdateContactDto(Role: "CEO"));
        updated!.Role.Should().Be("CEO");

        (await service.DeleteAsync(created.Id)).Should().BeTrue();
    }

    [Fact]
    public async Task ActivityService_Toggle_ShouldFlipCompleted()
    {
        using var context = TestHelpers.CreateContext();
        var service = new ActivityService(new ActivityRepository(context));

        var created = await service.CreateAsync(new CreateActivityDto(
            "Ligar para cliente", Type: ActivityType.Call, DueDate: DateTime.UtcNow.AddDays(1)));

        created.Completed.Should().BeFalse();

        var toggled = await service.ToggleAsync(created.Id);
        toggled!.Completed.Should().BeTrue();

        var toggledBack = await service.ToggleAsync(created.Id);
        toggledBack!.Completed.Should().BeFalse();
    }

    [Fact]
    public async Task ActivityService_Toggle_ShouldReturnNull_WhenNotExists()
    {
        using var context = TestHelpers.CreateContext();
        var service = new ActivityService(new ActivityRepository(context));

        (await service.ToggleAsync(Guid.NewGuid())).Should().BeNull();
    }
}
