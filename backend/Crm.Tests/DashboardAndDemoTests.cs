using System.Security.Claims;
using Crm.Api.Controllers;
using Crm.Core.DTOs;
using Crm.Core.Entities;
using Crm.Infrastructure.Data;
using Crm.Infrastructure.Repositories;
using Crm.Infrastructure.Services;
using FluentAssertions;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Crm.Tests;

public class DashboardServiceTests
{
    private static DashboardService CreateService(CrmDbContext context) => new(
        new CompanyRepository(context),
        new ContactRepository(context),
        new DealRepository(context),
        new ActivityRepository(context));

    [Fact]
    public async Task GetSummaryAsync_ShouldReturnZeroedKpisOnEmptyDatabase()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateService(context);

        var summary = await service.GetSummaryAsync();

        summary.TotalCompanies.Should().Be(0);
        summary.TotalContacts.Should().Be(0);
        summary.TotalDeals.Should().Be(0);
        summary.OpenDeals.Should().Be(0);
        summary.PipelineValue.Should().Be(0);
        summary.ByStage.Should().HaveCount(6);
        summary.ByStage.Should().OnlyContain(b => b.Count == 0 && b.TotalValue == 0);
    }

    [Fact]
    public async Task GetSummaryAsync_ShouldAggregateByStageAndPipeline()
    {
        using var context = TestHelpers.CreateContext();
        var company = new Company { Name = "Beta SA" };
        context.Companies.Add(company);
        await context.SaveChangesAsync();

        var contact = new Contact { Name = "Bruno", CompanyId = company.Id };
        context.Contacts.Add(contact);
        await context.SaveChangesAsync();

        context.Deals.AddRange(
            new Deal { Title = "Lead A", Value = 10000m, Stage = DealStage.Lead, Probability = 10, CompanyId = company.Id, ContactId = contact.Id },
            new Deal { Title = "Proposta B", Value = 40000m, Stage = DealStage.Proposal, Probability = 50, CompanyId = company.Id },
            new Deal { Title = "Ganho C", Value = 30000m, Stage = DealStage.Won, Probability = 100, CompanyId = company.Id },
            new Deal { Title = "Perdido D", Value = 5000m, Stage = DealStage.Lost, Probability = 0, CompanyId = company.Id },
            new Deal { Title = "Lead E", Value = 20000m, Stage = DealStage.Lead, Probability = 10, CompanyId = company.Id });
        await context.SaveChangesAsync();

        var now = DateTime.UtcNow;
        context.Activities.AddRange(
            new Activity { Type = ActivityType.Call, Subject = "Concluída", Completed = true, DueDate = now.AddDays(-1) },
            new Activity { Type = ActivityType.Task, Subject = "Atrasada", Completed = false, DueDate = now.AddDays(-2) },
            new Activity { Type = ActivityType.Task, Subject = "Futura", Completed = false, DueDate = now.AddDays(2) });
        await context.SaveChangesAsync();

        var summary = await CreateService(context).GetSummaryAsync();

        summary.TotalCompanies.Should().Be(1);
        summary.TotalContacts.Should().Be(1);
        summary.TotalDeals.Should().Be(5);
        summary.OpenDeals.Should().Be(3);
        summary.WonDeals.Should().Be(1);
        summary.LostDeals.Should().Be(1);
        // Pipeline = Lead (30k) + Proposal (40k); Won/Lost fora.
        summary.PipelineValue.Should().Be(70000m);
        summary.WonValue.Should().Be(30000m);
        // Weighted: 30k*10% + 40k*50% = 3k + 20k.
        summary.WeightedPipelineValue.Should().Be(23000m);
        summary.TotalActivities.Should().Be(3);
        summary.PendingActivities.Should().Be(2);
        summary.OverdueActivities.Should().Be(1);

        summary.ByStage.Should().HaveCount(6);
        summary.ByStage.First(b => b.Stage == DealStage.Lead).Should().Match<DealByStageDto>(
            b => b.Count == 2 && b.TotalValue == 30000m);
        summary.ByStage.First(b => b.Stage == DealStage.Won).TotalValue.Should().Be(30000m);
        summary.ByStage.First(b => b.Stage == DealStage.Qualification).Count.Should().Be(0);
    }
}

public class DemoControllerTests
{
    private static DemoController CreateController(CrmDbContext context, Guid userId)
    {
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
            new Claim(ClaimTypes.Role, "Admin")
        };
        var principal = new ClaimsPrincipal(new ClaimsIdentity(claims, "TestAuth"));

        return new DemoController(context)
        {
            ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext { User = principal }
            }
        };
    }

    [Fact]
    public async Task Seed_ShouldCreateDemoDatasetAcrossAllStages()
    {
        using var context = TestHelpers.CreateContext();
        var controller = CreateController(context, TestHelpers.AdminId);

        var actionResult = await controller.Seed();

        var okResult = actionResult.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = okResult.Value.Should().BeOfType<DemoSeedResponse>().Subject;

        response.CreatedCompanies.Should().Be(4);
        response.CreatedContacts.Should().Be(6);
        response.CreatedDeals.Should().Be(12);
        response.CreatedActivities.Should().BeGreaterThan(0);
        response.ByStage.Lead.Should().Be(2);
        response.ByStage.Qualification.Should().Be(2);
        response.ByStage.Proposal.Should().Be(2);
        response.ByStage.Negotiation.Should().Be(2);
        response.ByStage.Won.Should().Be(2);
        response.ByStage.Lost.Should().Be(2);

        (await context.Companies.CountAsync()).Should().Be(4);
        (await context.Contacts.CountAsync()).Should().Be(6);
        (await context.Deals.CountAsync()).Should().Be(12);
        (await context.Activities.CountAsync()).Should().BeGreaterThan(0);

        var deals = await context.Deals.ToListAsync();
        deals.Should().OnlyContain(d => d.OwnerId == TestHelpers.AdminId);
        foreach (var stage in Enum.GetValues<DealStage>())
            deals.Count(d => d.Stage == stage).Should().Be(2);
    }

    [Fact]
    public async Task Clear_ShouldRemoveDemoData_WhilePreservingUsers()
    {
        using var context = TestHelpers.CreateContext();
        var controller = CreateController(context, TestHelpers.AdminId);
        await controller.Seed();

        var actionResult = await controller.Clear();

        var okResult = actionResult.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = okResult.Value.Should().BeOfType<DemoClearResponse>().Subject;

        response.ClearedDeals.Should().Be(12);
        response.ClearedCompanies.Should().Be(4);
        response.ClearedContacts.Should().Be(6);
        response.ClearedActivities.Should().BeGreaterThan(0);

        (await context.Deals.CountAsync()).Should().Be(0);
        (await context.Contacts.CountAsync()).Should().Be(0);
        (await context.Companies.CountAsync()).Should().Be(0);
        (await context.Activities.CountAsync()).Should().Be(0);

        // Admin (HasData) preservado para login continuar funcionando.
        var admin = await context.Users.FirstOrDefaultAsync(u => u.Email == "admin@maldonadopro.com");
        admin.Should().NotBeNull();
    }

    [Fact]
    public async Task Seed_ThenDashboardSummary_ShouldReflectSeededPipeline()
    {
        using var context = TestHelpers.CreateContext();
        var controller = CreateController(context, TestHelpers.AdminId);
        await controller.Seed();

        var dashboard = new DashboardService(
            new CompanyRepository(context),
            new ContactRepository(context),
            new DealRepository(context),
            new ActivityRepository(context));

        var summary = await dashboard.GetSummaryAsync();

        summary.TotalCompanies.Should().Be(4);
        summary.TotalContacts.Should().Be(6);
        summary.TotalDeals.Should().Be(12);
        summary.OpenDeals.Should().Be(8);
        summary.WonDeals.Should().Be(2);
        summary.LostDeals.Should().Be(2);
        summary.ByStage.Should().HaveCount(6);
        summary.PipelineValue.Should().BeGreaterThan(0);
        summary.WonValue.Should().BeGreaterThan(0);
    }

    [Fact]
    public async Task Load_ShouldCreateFiveRecordsPerStatus()
    {
        using var context = TestHelpers.CreateContext();
        var controller = CreateController(context, TestHelpers.AdminId);

        var result = await controller.Load();
        var ok = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = ok.Value.Should().BeOfType<DemoSeedResponse>().Subject;

        response.CreatedCompanies.Should().Be(5);
        response.CreatedContacts.Should().Be(10);
        response.CreatedDeals.Should().Be(30);
        response.CreatedActivities.Should().Be(25);
        response.ByStage.Lead.Should().Be(5);
        response.ByStage.Qualification.Should().Be(5);
        response.ByStage.Proposal.Should().Be(5);
        response.ByStage.Negotiation.Should().Be(5);
        response.ByStage.Won.Should().Be(5);
        response.ByStage.Lost.Should().Be(5);
    }
}
