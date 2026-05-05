namespace ChronicleOfRealms.Api.DTOs;

// ── Auth ──────────────────────────────────────────────────────
public record LoginRequest(string Username, string Password);

public record RegisterRequest(string Username, string Email, string Password);

public record AuthResponse(string Token, UserDto User);

public record UserDto(int Id, string Username, string Email);

// ── Guild ─────────────────────────────────────────────────────
public record GuildDto(
    int     Id,
    string  Name,
    string  Description,
    string  FoundedDate,
    int     MaxMembers,
    int     MemberCount
);

public record GuildCreateRequest(
    string  Name,
    string  Description,
    string  FoundedDate,
    int     MaxMembers
);

public record GuildUpdateRequest(
    string  Name,
    string  Description,
    string  FoundedDate,
    int     MaxMembers
);

// ── Character ─────────────────────────────────────────────────
public record CharacterDto(
    int     Id,
    string  Name,
    string  CharClass,
    int     Level,
    int     SkillPoints,
    int     Strength,
    int     Intelligence,
    int     Dexterity,
    int     Vitality,
    int     Wisdom,
    int     Luck,
    int     UserId,
    int?    GuildId,
    string? GuildName
);

public record CharacterCreateRequest(
    string  Name,
    string  CharClass,
    int?    GuildId
);

public record CharacterUpdateRequest(
    string  Name,
    string  CharClass,
    int?    GuildId
);

public record DistributeRequest(
    int Strength,
    int Intelligence,
    int Dexterity,
    int Vitality,
    int Wisdom,
    int Luck
);