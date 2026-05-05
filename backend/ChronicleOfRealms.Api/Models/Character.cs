namespace ChronicleOfRealms.Api.Models;

public class Character
{
    public int    Id           { get; set; }
    public string Name         { get; set; } = "";
    public string CharClass    { get; set; } = "";   // Harcos, Mágus, stb.
    public int    Level        { get; set; } = 1;
    public int    SkillPoints  { get; set; } = 0;

    // 6 skill stats
    public int    Strength     { get; set; } = 10;
    public int    Intelligence { get; set; } = 10;
    public int    Dexterity    { get; set; } = 10;
    public int    Vitality     { get; set; } = 10;
    public int    Wisdom       { get; set; } = 10;
    public int    Luck         { get; set; } = 10;

    // FK - User (required)
    public int    UserId       { get; set; }
    public User   User         { get; set; } = null!;

    // FK - Guild (optional, 1:N)
    public int?   GuildId      { get; set; }
    public Guild? Guild        { get; set; }
}