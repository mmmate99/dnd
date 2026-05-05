namespace ChronicleOfRealms.Api.Models;

public class Guild
{
    public int     Id          { get; set; }
    public string  Name        { get; set; } = "";
    public string  Description { get; set; } = "";
    public DateOnly FoundedDate { get; set; }
    public int     MaxMembers  { get; set; }

    // Navigation
    public ICollection<Character> Characters { get; set; } = [];
}