using ChronicleOfRealms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace ChronicleOfRealms.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User>      Users      => Set<User>();
    public DbSet<Guild>     Guilds     => Set<Guild>();
    public DbSet<Character> Characters => Set<Character>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        // Guild → Characters (1:N), no cascade delete
        mb.Entity<Character>()
            .HasOne(c => c.Guild)
            .WithMany(g => g.Characters)
            .HasForeignKey(c => c.GuildId)
            .OnDelete(DeleteBehavior.SetNull);

        // User → Characters
        mb.Entity<Character>()
            .HasOne(c => c.User)
            .WithMany(u => u.Characters)
            .HasForeignKey(c => c.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        // ── Seed ─────────────────────────────────────────────
        // BCrypt hashes for "admin123" and "hero123"
        mb.Entity<User>().HasData(
            new User { Id = 1, Username = "admin",    Email = "admin@realm.hu",  PasswordHash = "$2a$11$CUuuZ8x6gN/6j9Nb7Koa/.2m5c3LO.g1eGf.Fjj08xnLO690SESE." },
            new User { Id = 2, Username = "kalandor", Email = "hero@realm.hu",   PasswordHash = "$2a$11$8KxEyCb42/aVeo5vwKdJN.MORjf9m5ypaqMtob44GMrBDNJwnv8jm" }
        );

        mb.Entity<Guild>().HasData(
            new Guild { Id = 1, Name = "Ezüst Sárkány",  Description = "A birodalom legrégebbi kalandozó szövetsége. Büszkék vagyunk arra, hogy minden kaszt képviselői megtalálják nálunk a helyüket.", FoundedDate = new DateOnly(1342, 3, 15), MaxMembers = 50 },
            new Guild { Id = 2, Name = "Hollóköpeny",    Description = "Titkos információk gyűjtői és árulói. Nem kérdezzük, mit akarsz tudni – csak fizess.",                                          FoundedDate = new DateOnly(1389,11,  1), MaxMembers = 20 },
            new Guild { Id = 3, Name = "Arany Gárda",    Description = "A törvény és rend őrzői. A gyengék védelmezői, a zsarnokok rémálma.",                                                            FoundedDate = new DateOnly(1200, 6, 21), MaxMembers = 100 }
        );

        mb.Entity<Character>().HasData(
            new Character { Id = 1, Name = "Thorn Ashblade",      CharClass = "Harcos", Level = 23, UserId = 1, GuildId = 1, Strength = 42, Intelligence = 15, Dexterity = 28, Vitality = 35, Wisdom = 10, Luck = 18 },
            new Character { Id = 2, Name = "Sylara Moonwhisper",  CharClass = "Mágus",  Level = 31, UserId = 2, GuildId = 1, Strength =  8, Intelligence = 67, Dexterity = 22, Vitality = 20, Wisdom = 55, Luck = 12 },
            new Character { Id = 3, Name = "Dusk",                CharClass = "Tolvaj", Level = 15, UserId = 2, GuildId = 2, Strength = 18, Intelligence = 24, Dexterity = 51, Vitality = 18, Wisdom = 14, Luck = 33 },
            new Character { Id = 4, Name = "Brother Aldric",      CharClass = "Papi",   Level =  8, UserId = 1, GuildId = 3, Strength = 20, Intelligence = 30, Dexterity = 12, Vitality = 28, Wisdom = 40, Luck =  8 },
            new Character { Id = 5, Name = "Fern Wildwalker",     CharClass = "Druida", Level = 19, UserId = 2, GuildId = null, Strength = 22, Intelligence = 35, Dexterity = 30, Vitality = 25, Wisdom = 45, Luck = 20 }
        );
    }
}