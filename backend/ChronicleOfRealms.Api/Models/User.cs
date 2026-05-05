namespace ChronicleOfRealms.Api.Models;

public class User
{
    public int    Id           { get; set; }
    public string Username     { get; set; } = "";
    public string Email        { get; set; } = "";
    public string PasswordHash { get; set; } = "";

    // Navigation
    public ICollection<Character> Characters { get; set; } = [];
}