using Crm.Core.DTOs;
using Crm.Core.Entities;
using Crm.Infrastructure.Repositories;
using Crm.Infrastructure.Services;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;

namespace Crm.Tests;

public class DealServiceTests
{
    private static DealService CreateDealService(Crm.Infrastructure.Data.CrmDbContext context) =>
        new(new DealRepository(context));

    private static (CompanyResponseDto Company, ContactResponseDto Contact) SeedCompanyAndContact(
        Crm.Infrastructure.Data.CrmDbContext context)
    {
        var company = new Company { Name = "Acme Ltda", Segment = "Tecnologia" };
        context.Companies.Add(company);
        context.SaveChanges();

        var contact = new Contact
        {
            Name = "Ana Silva",
            Email = "ana@acme.example.com",
            CompanyId = company.Id,
            Source = "Website"
        };
        context.Contacts.Add(contact);
        context.SaveChanges();

        return (
            new CompanyResponseDto(company.Id, company.Name, company.Segment, null, null, company.CreatedAt),
            new ContactResponseDto(contact.Id, contact.Name, contact.Email, contact.Phone, contact.Role, contact.CompanyId, company.Name, contact.Source, contact.CreatedAt));
    }

    [Fact]
    public async Task CreateAsync_ShouldCreateDealInLeadWithDefaultProbability()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateDealService(context);
        var ownerId = Guid.NewGuid();

        var result = await service.CreateAsync(
            new CreateDealDto("Novo negócio", Value: 10000m, Stage: DealStage.Lead), ownerId);

        result.Title.Should().Be("Novo negócio");
        result.Stage.Should().Be(DealStage.Lead);
        result.Probability.Should().Be(10);
        result.OwnerId.Should().Be(ownerId);
        result.Id.Should().NotBeEmpty();
    }

    [Fact]
    public async Task CreateAsync_ShouldLinkCompanyAndContact()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateDealService(context);
        var (company, contact) = SeedCompanyAndContact(context);

        var result = await service.CreateAsync(
            new CreateDealDto("Contrato anual", Value: 50000m, Stage: DealStage.Proposal,
                CompanyId: company.Id, ContactId: contact.Id),
            Guid.NewGuid());

        result.CompanyId.Should().Be(company.Id);
        result.CompanyName.Should().Be("Acme Ltda");
        result.ContactId.Should().Be(contact.Id);
        result.ContactName.Should().Be("Ana Silva");
        result.Probability.Should().Be(50);
    }

    [Fact]
    public async Task UpdateStageAsync_ShouldMoveDealThroughKanbanStages()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateDealService(context);
        var created = await service.CreateAsync(
            new CreateDealDto("Pipeline", Value: 20000m, Stage: DealStage.Lead), Guid.NewGuid());

        var qualification = await service.UpdateStageAsync(created.Id, DealStage.Qualification);
        qualification!.Stage.Should().Be(DealStage.Qualification);
        qualification.Probability.Should().Be(25);

        var proposal = await service.UpdateStageAsync(created.Id, DealStage.Proposal);
        proposal!.Stage.Should().Be(DealStage.Proposal);
        proposal.Probability.Should().Be(50);

        var negotiation = await service.UpdateStageAsync(created.Id, DealStage.Negotiation);
        negotiation!.Stage.Should().Be(DealStage.Negotiation);
        negotiation.Probability.Should().Be(75);

        var won = await service.UpdateStageAsync(created.Id, DealStage.Won);
        won!.Stage.Should().Be(DealStage.Won);
        won.Probability.Should().Be(100);

        // Persisted?
        var persisted = await context.Deals.AsNoTracking().FirstAsync(d => d.Id == created.Id);
        persisted.Stage.Should().Be(DealStage.Won);
    }

    [Fact]
    public async Task UpdateStageAsync_ShouldMarkLostWithZeroProbability()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateDealService(context);
        var created = await service.CreateAsync(
            new CreateDealDto("Perdido", Value: 9000m, Stage: DealStage.Negotiation), Guid.NewGuid());

        var lost = await service.UpdateStageAsync(created.Id, DealStage.Lost);

        lost.Should().NotBeNull();
        lost!.Stage.Should().Be(DealStage.Lost);
        lost.Probability.Should().Be(0);
    }

    [Fact]
    public async Task UpdateStageAsync_ShouldReturnNull_WhenDealNotExists()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateDealService(context);

        var result = await service.UpdateStageAsync(Guid.NewGuid(), DealStage.Won);

        result.Should().BeNull();
    }

    [Fact]
    public async Task GetByStageAsync_ShouldReturnOnlyDealsInStage()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateDealService(context);
        var ownerId = Guid.NewGuid();
        await service.CreateAsync(new CreateDealDto("Lead 1", 1000m, DealStage.Lead), ownerId);
        await service.CreateAsync(new CreateDealDto("Lead 2", 2000m, DealStage.Lead), ownerId);
        await service.CreateAsync(new CreateDealDto("Won 1", 3000m, DealStage.Won), ownerId);

        var leads = (await service.GetByStageAsync(DealStage.Lead)).ToList();
        var won = (await service.GetByStageAsync(DealStage.Won)).ToList();

        leads.Should().HaveCount(2);
        won.Should().ContainSingle().Which.Title.Should().Be("Won 1");
    }

    [Fact]
    public void DefaultProbability_ShouldMapEachStage()
    {
        DealService.DefaultProbability(DealStage.Lead).Should().Be(10);
        DealService.DefaultProbability(DealStage.Qualification).Should().Be(25);
        DealService.DefaultProbability(DealStage.Proposal).Should().Be(50);
        DealService.DefaultProbability(DealStage.Negotiation).Should().Be(75);
        DealService.DefaultProbability(DealStage.Won).Should().Be(100);
        DealService.DefaultProbability(DealStage.Lost).Should().Be(0);
    }

    [Fact]
    public async Task UpdateAsync_ShouldChangeTitleAndValue()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateDealService(context);
        var created = await service.CreateAsync(
            new CreateDealDto("Original", 1000m, DealStage.Lead), Guid.NewGuid());

        var updated = await service.UpdateAsync(created.Id,
            new UpdateDealDto(Title: "Atualizado", Value: 1500m));

        updated!.Title.Should().Be("Atualizado");
        updated.Value.Should().Be(1500m);
    }

    [Fact]
    public async Task DeleteAsync_ShouldRemoveDeal()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateDealService(context);
        var created = await service.CreateAsync(
            new CreateDealDto("Remover", 1000m, DealStage.Lead), Guid.NewGuid());

        var deleted = await service.DeleteAsync(created.Id);
        var after = await service.GetByIdAsync(created.Id);

        deleted.Should().BeTrue();
        after.Should().BeNull();
    }
}
