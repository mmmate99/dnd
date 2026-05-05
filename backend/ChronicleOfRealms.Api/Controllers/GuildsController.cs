using ChronicleOfRealms.Api.Data;
using ChronicleOfRealms.Api.DTOs;
using ChronicleOfRealms.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ChronicleOfRealms.Api.Controllers;

[ApiController]
[Route("api/guilds")]
public class GuildsController(AppDbContext db) : ControllerBase
{
    // GET /api/guilds  — public
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var guilds = await db.Guilds
            .Include(g => g.Characters)
            .OrderBy(g => g.Name)
            .Select(g => ToDto(g))
            .ToListAsync();
        return Ok(guilds);
    }

    // GET /api/guilds/{id}  — public
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetOne(int id)
    {
        var g = await db.Guilds.Include(g => g.Characters).FirstOrDefaultAsync(g => g.Id == id);
        if (g is null) return NotFound(new { message = "Klán nem található." });
        return Ok(ToDto(g));
    }

    // POST /api/guilds  — auth required
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Create([FromBody] GuildCreateRequest req)
    {
        if (!DateOnly.TryParse(req.FoundedDate, out var date))
            return BadRequest(new { message = "Érvénytelen dátum formátum." });

        var guild = new Guild
        {
            Name        = req.Name,
            Description = req.Description,
            FoundedDate = date,
            MaxMembers  = req.MaxMembers,
        };
        db.Guilds.Add(guild);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetOne), new { id = guild.Id }, ToDto(guild));
    }

    // PUT /api/guilds/{id}  — auth required
    [HttpPut("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Update(int id, [FromBody] GuildUpdateRequest req)
    {
        var guild = await db.Guilds.Include(g => g.Characters).FirstOrDefaultAsync(g => g.Id == id);
        if (guild is null) return NotFound(new { message = "Klán nem található." });

        if (!DateOnly.TryParse(req.FoundedDate, out var date))
            return BadRequest(new { message = "Érvénytelen dátum formátum." });

        guild.Name        = req.Name;
        guild.Description = req.Description;
        guild.FoundedDate = date;
        guild.MaxMembers  = req.MaxMembers;

        await db.SaveChangesAsync();
        return Ok(ToDto(guild));
    }

    // DELETE /api/guilds/{id}  — auth required
    [HttpDelete("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Delete(int id)
    {
        var guild = await db.Guilds.FindAsync(id);
        if (guild is null) return NotFound(new { message = "Klán nem található." });

        db.Guilds.Remove(guild);
        await db.SaveChangesAsync();
        return NoContent();
    }

    // GET /api/guilds/{id}/characters  — public
    [HttpGet("{id:int}/characters")]
    public async Task<IActionResult> GetCharacters(int id)
    {
        if (!await db.Guilds.AnyAsync(g => g.Id == id))
            return NotFound(new { message = "Klán nem található." });

        var chars = await db.Characters
            .Include(c => c.Guild)
            .Where(c => c.GuildId == id)
            .Select(c => CharToDto(c))
            .ToListAsync();
        return Ok(chars);
    }

    // ── Helpers ──────────────────────────────────────────────
    private static GuildDto ToDto(Guild g) => new(
        g.Id, g.Name, g.Description,
        g.FoundedDate.ToString("yyyy-MM-dd"),
        g.MaxMembers,
        g.Characters.Count
    );

    private static CharacterDto CharToDto(Character c) => new(
        c.Id, c.Name, c.CharClass, c.Level, c.SkillPoints,
        c.Strength, c.Intelligence, c.Dexterity, c.Vitality, c.Wisdom, c.Luck,
        c.UserId, c.GuildId, c.Guild?.Name
    );
}