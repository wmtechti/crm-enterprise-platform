using Crm.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace Crm.Infrastructure.Data;

public class CrmDbContext : DbContext
{
    public CrmDbContext(DbContextOptions<CrmDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Company> Companies => Set<Company>();
    public DbSet<Contact> Contacts => Set<Contact>();
    public DbSet<Deal> Deals => Set<Deal>();
    public DbSet<Activity> Activities => Set<Activity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(255);
            entity.Property(e => e.FullName).IsRequired().HasMaxLength(200);
            entity.Property(e => e.PasswordHash).IsRequired().HasMaxLength(500);
            entity.Property(e => e.Role).IsRequired().HasMaxLength(50);
            entity.HasIndex(e => e.Email).IsUnique();
            entity.HasIndex(e => e.IsActive);
        });

        modelBuilder.Entity<Company>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(255);
            entity.Property(e => e.Segment).HasMaxLength(120);
            entity.Property(e => e.Website).HasMaxLength(500);
            entity.Property(e => e.Phone).HasMaxLength(50);
            entity.HasIndex(e => e.Name);
        });

        modelBuilder.Entity<Contact>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(255);
            entity.Property(e => e.Email).HasMaxLength(255);
            entity.Property(e => e.Phone).HasMaxLength(50);
            entity.Property(e => e.Role).HasMaxLength(120);
            entity.Property(e => e.Source).HasMaxLength(120);
            entity.HasIndex(e => e.CompanyId);
            entity.HasIndex(e => e.Email);
            entity.HasOne(e => e.Company)
                .WithMany(c => c.Contacts)
                .HasForeignKey(e => e.CompanyId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<Deal>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(300);
            entity.Property(e => e.Value).HasPrecision(18, 2);
            entity.Property(e => e.Stage).HasConversion<int>();
            entity.HasIndex(e => e.Stage);
            entity.HasIndex(e => e.CompanyId);
            entity.HasIndex(e => e.ContactId);
            entity.HasIndex(e => e.OwnerId);
            entity.HasIndex(e => e.CreatedAt);
            entity.HasOne(e => e.Company)
                .WithMany(c => c.Deals)
                .HasForeignKey(e => e.CompanyId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(e => e.Contact)
                .WithMany(c => c.Deals)
                .HasForeignKey(e => e.ContactId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(e => e.Owner)
                .WithMany()
                .HasForeignKey(e => e.OwnerId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<Activity>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Subject).IsRequired().HasMaxLength(300);
            entity.Property(e => e.Type).HasConversion<int>();
            entity.HasIndex(e => e.Type);
            entity.HasIndex(e => e.DealId);
            entity.HasIndex(e => e.ContactId);
            entity.HasIndex(e => e.DueDate);
            entity.HasOne(e => e.Deal)
                .WithMany(d => d.Activities)
                .HasForeignKey(e => e.DealId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(e => e.Contact)
                .WithMany(c => c.Activities)
                .HasForeignKey(e => e.ContactId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // Seed idempotente do admin (EnsureCreated aplica HasData).
        // Hash BCrypt (cost 11, prefixo 2a) de "Admin@123!" — verificado
        // com bcrypt.checkpw antes do commit.
        modelBuilder.Entity<User>().HasData(
            new User
            {
                Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                Email = "admin@maldonadopro.com",
                FullName = "System Administrator",
                PasswordHash = "$2a$11$5im2guUmU1YjtYid36CT1OqP.RA010NsBvUyj7MGiFcgtLa5BWkx6",
                Role = "Admin",
                IsActive = true,
                CreatedAt = new DateTime(2026, 12, 15, 0, 0, 0, DateTimeKind.Utc)
            }
        );
    }
}
