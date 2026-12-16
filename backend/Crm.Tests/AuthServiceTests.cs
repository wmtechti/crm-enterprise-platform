using Crm.Core.DTOs;
using Crm.Infrastructure.Repositories;
using Crm.Infrastructure.Services;
using FluentAssertions;

namespace Crm.Tests;

public class AuthServiceTests
{
    private static IAuthService CreateService(Crm.Infrastructure.Data.CrmDbContext context)
    {
        var userRepo = new UserRepository(context);
        var passwordHasher = new PasswordHasher();
        var jwtTokenService = new JwtTokenService(TestHelpers.CreateConfiguration());
        return new AuthService(userRepo, passwordHasher, jwtTokenService);
    }

    [Fact]
    public async Task RegisterAsync_ShouldCreateUserAndReturnToken()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateService(context);
        var dto = new RegisterDto("test@example.com", "Password123", "Test User");

        var result = await service.RegisterAsync(dto);

        result.Should().NotBeNull();
        result!.Token.Should().NotBeNullOrEmpty();
        result.User.Email.Should().Be("test@example.com");
        result.User.FullName.Should().Be("Test User");
        result.User.Role.Should().Be("User");
        result.ExpiresAt.Should().BeAfter(DateTime.UtcNow);
    }

    [Fact]
    public async Task RegisterAsync_ShouldReturnNull_WhenEmailExists()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateService(context);
        var dto = new RegisterDto("test@example.com", "Password123", "Test User");
        await service.RegisterAsync(dto);

        var result = await service.RegisterAsync(dto);

        result.Should().BeNull();
    }

    [Fact]
    public async Task LoginAsync_ShouldReturnToken_WhenCredentialsValid()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateService(context);
        await service.RegisterAsync(new RegisterDto("test@example.com", "Password123", "Test User"));

        var result = await service.LoginAsync(new LoginDto("test@example.com", "Password123"));

        result.Should().NotBeNull();
        result!.Token.Should().NotBeNullOrEmpty();
        result.User.Email.Should().Be("test@example.com");
    }

    [Fact]
    public async Task LoginAsync_ShouldReturnNull_WhenPasswordInvalid()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateService(context);
        await service.RegisterAsync(new RegisterDto("test@example.com", "Password123", "Test User"));

        var result = await service.LoginAsync(new LoginDto("test@example.com", "WrongPassword"));

        result.Should().BeNull();
    }

    [Fact]
    public async Task LoginAsync_ShouldReturnNull_WhenUserNotExists()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateService(context);

        var result = await service.LoginAsync(new LoginDto("nonexistent@example.com", "Password123"));

        result.Should().BeNull();
    }

    [Fact]
    public async Task LoginAsync_ShouldAuthenticateSeedAdmin()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateService(context);

        var result = await service.LoginAsync(new LoginDto("admin@maldonadopro.com", "Admin@123!"));

        result.Should().NotBeNull();
        result!.User.Email.Should().Be("admin@maldonadopro.com");
        result.User.Role.Should().Be("Admin");
        result.User.Id.Should().Be(TestHelpers.AdminId);
    }

    [Fact]
    public async Task GetUserByIdAsync_ShouldReturnUser_WhenExists()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateService(context);
        var registerResult = await service.RegisterAsync(new RegisterDto("test@example.com", "Password123", "Test User"));

        var result = await service.GetUserByIdAsync(registerResult!.User.Id);

        result.Should().NotBeNull();
        result!.Id.Should().Be(registerResult.User.Id);
        result.Email.Should().Be("test@example.com");
    }

    [Fact]
    public async Task GetUserByIdAsync_ShouldReturnNull_WhenNotExists()
    {
        using var context = TestHelpers.CreateContext();
        var service = CreateService(context);

        var result = await service.GetUserByIdAsync(Guid.NewGuid());

        result.Should().BeNull();
    }
}
