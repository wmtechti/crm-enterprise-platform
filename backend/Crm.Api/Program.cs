using System.Text;
using Crm.Core.Interfaces;
using Crm.Infrastructure.Data;
using Crm.Infrastructure.Repositories;
using Crm.Infrastructure.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// CORS — the SPA (Vite dev server on :5173, or the nginx-served build in
// Docker) is a different origin from this API (:5000), so without this every
// browser call is blocked. Origins come from CORS_ALLOWED_ORIGINS
// (comma-separated) / Cors:AllowedOrigins; the local dev origins are always
// allowed. Set CORS_ALLOWED_ORIGINS="*" only for local demo — never in prod,
// where the real frontend origin(s) must be listed explicitly.
var corsOrigins = new List<string> { "http://localhost:5173", "http://localhost:3000" };
var corsConfig = builder.Configuration["CORS_ALLOWED_ORIGINS"]
    ?? builder.Configuration["Cors:AllowedOrigins"];
if (!string.IsNullOrWhiteSpace(corsConfig))
{
    corsOrigins.AddRange(corsConfig.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries));
}
var allowAnyOrigin = corsOrigins.Contains("*");

builder.Services.AddCors(options =>
{
    options.AddPolicy("CrmCors", policy =>
    {
        if (allowAnyOrigin)
            policy.AllowAnyOrigin();
        else
            policy.WithOrigins(corsOrigins.Distinct().ToArray());
        policy.AllowAnyHeader().AllowAnyMethod();
    });
});

// Swagger/OpenAPI — habilitado em todos os ambientes, serializado como
// OpenAPI 2.0 (SerializeAsV2) seguindo o padrão do portfólio.
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "CRM API",
        Version = "v1",
        Description = "API para Gestão de Relacionamento com o Cliente / CRM"
    });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "Informe apenas o token JWT obtido em /api/Auth/login (o prefixo Bearer é adicionado automaticamente).",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// Database
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? builder.Configuration["DATABASE_URL"]
    ?? "Host=localhost;Port=5432;Database=crm;Username=crm;Password=crm_dev_password";

builder.Services.AddDbContext<CrmDbContext>(options =>
    options.UseNpgsql(connectionString));

// JWT Authentication
var jwtSecret = builder.Configuration["Jwt:Secret"] ?? "your-super-secret-jwt-key-change-in-production-min-32-chars";
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "CrmAPI";
var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "CrmClient";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
            ValidateIssuer = true,
            ValidIssuer = jwtIssuer,
            ValidateAudience = true,
            ValidAudience = jwtAudience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

// Dependency Injection
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<ICompanyRepository, CompanyRepository>();
builder.Services.AddScoped<IContactRepository, ContactRepository>();
builder.Services.AddScoped<IDealRepository, DealRepository>();
builder.Services.AddScoped<IActivityRepository, ActivityRepository>();

builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ICompanyService, CompanyService>();
builder.Services.AddScoped<IContactService, ContactService>();
builder.Services.AddScoped<IDealService, DealService>();
builder.Services.AddScoped<IActivityService, ActivityService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();
builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();
builder.Services.AddScoped<IPasswordHasher, PasswordHasher>();

// Health Checks
builder.Services.AddHealthChecks()
    .AddNpgSql(connectionString);

var app = builder.Build();

// Configure the HTTP request pipeline
var enableSwagger = app.Environment.IsDevelopment()
    || !string.Equals(Environment.GetEnvironmentVariable("ENABLE_SWAGGER"), "false", StringComparison.OrdinalIgnoreCase);

if (enableSwagger)
{
    app.UseSwagger(c =>
    {
        c.SerializeAsV2 = true;
    });
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "CRM API v1");
        c.RoutePrefix = "swagger";
    });
}

// Only redirect in Development: in the Docker container the app is behind
// plain HTTP (ASPNETCORE_ENVIRONMENT=Production), where UseHttpsRedirection
// would 307 every request and break /health. TLS termination is the
// reverse proxy's job in production.
if (app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

// Fase 1 pragmatism: no EF migrations yet, so EnsureCreated() creates the
// tables (idempotent) and applies HasData seeds at startup. Compose gates
// this on the db healthcheck (pg_isready). Migrations arrive in Fase 2+.
//
// EnsureCreated is a no-op when tables already exist — on a pre-existing
// database the HasData seed (admin user) may be missing (e.g. a volume
// created by an older schema), so backfill it idempotently here.
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<CrmDbContext>();
    try
    {
        db.Database.EnsureCreated();
        EnsureAdminSeed(db);
    }
    catch (Exception ex)
    {
        app.Logger.LogError(ex, "EnsureCreated failed -- database may not be ready yet");
    }
}

// CORS must run before auth so preflight (OPTIONS) requests from the SPA
// are answered without requiring a JWT.
app.UseCors("CrmCors");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Health check endpoint
app.MapHealthChecks("/health");

app.Run();

static void EnsureAdminSeed(CrmDbContext db)
{
    const string adminEmail = "admin@maldonadopro.com";
    if (!db.Users.Any(u => u.Email == adminEmail))
    {
        db.Users.Add(new Crm.Core.Entities.User
        {
            Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
            Email = adminEmail,
            FullName = "System Administrator",
            // Hash BCrypt (cost 11) de "Admin@123!" — mesmo valor do HasData.
            PasswordHash = "$2a$11$5im2guUmU1YjtYid36CT1OqP.RA010NsBvUyj7MGiFcgtLa5BWkx6",
            Role = "Admin",
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        });
        db.SaveChanges();
    }
}
