using Crm.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace Crm.Tests;

public static class TestHelpers
{
    public static CrmDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<CrmDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        var context = new CrmDbContext(options);
        context.Database.EnsureCreated();
        return context;
    }

    public static IConfiguration CreateConfiguration() =>
        new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Jwt:Secret"] = "test-secret-key-for-testing-purposes-only-32-chars",
                ["Jwt:Issuer"] = "CrmAPI",
                ["Jwt:Audience"] = "CrmClient",
                ["Jwt:ExpiryMinutes"] = "60"
            })
            .Build();

    // EnsureCreated aplica o HasData (admin) no InMemory também.
    public static Guid AdminId => Guid.Parse("11111111-1111-1111-1111-111111111111");
}
