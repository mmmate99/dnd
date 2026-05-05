using ChronicleOfRealms.Api.Data;
using ChronicleOfRealms.Api.DTOs;
using ChronicleOfRealms.Api.Models;
using ChronicleOfRealms.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ChronicleOfRealms.Api.Controllers;

[ApiController]
[Route("api/characters")]
public class CharactersController(AppDbContext db, JwtService jwt) : ControllerBase
{
    // GET /api/characters?userId=x&guildId=y  — public
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? userId, [FromQuery] int? guildId)
    {
        var query = db.Characters.Include(c => c.Guild).AsQueryable();

        if (userId.HasValue)  query = query.Where(c => c.UserId  == userId);
        if (guildId.HasValue) query = query.Where(c => c.GuildId == guildId);

        var result = await query.OrderByDescending(c => c.Level)
                                .Select(c => ToDto(c))
                                .ToListAsync();
        return Ok(result);
    }

    // GET /api/characters/{id}  — public
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetOne(int id)
    {
        var c = await db.Characters.Include(c => c.Guild).FirstOrDefaultAsync(c => c.Id == id);
        if (c is null) return NotFound(new { message = "Karakter nem található." });
        return Ok(ToDto(c));
    }

    // POST /api/characters  — auth required
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Create([FromBody] CharacterCreateRequest req)
    {
        var userId = jwt.GetUserIdFromToken(User);
        if (userId is null) return Unauthorized();

        if (req.GuildId.HasValue && !await db.Guilds.AnyAsync(g => g.Id == req.GuildId))
            return BadRequest(new { message = "A megadott klán nem létezik." });

        var character = new Character
        {
            Name      = req.Name,
            CharClass = req.CharClass,
            GuildId   = req.GuildId,
            UserId    = userId.Value,
        };
        db.Characters.Add(character);
        await db.SaveChangesAsync();

        await db.Entry(character).Reference(c => c.Guild).LoadAsync();
        return CreatedAtAction(nameof(GetOne), new { id = character.Id }, ToDto(character));
    }

    // PUT /api/characters/{id}  — auth required, own character only
    [HttpPut("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Update(int id, [FromBody] CharacterUpdateRequest req)
    {
        var userId = jwt.GetUserIdFromToken(User);
        var c = await db.Characters.Include(c => c.Guild).FirstOrDefaultAsync(c => c.Id == id);
        if (c is null) return NotFound(new { message = "Karakter nem található." });
        if (c.UserId != userId) return Forbid();

        if (req.GuildId.HasValue && !await db.Guilds.AnyAsync(g => g.Id == req.GuildId))
            return BadRequest(new { message = "A megadott klán nem létezik." });

        c.Name      = req.Name;
        c.CharClass = req.CharClass;
        c.GuildId   = req.GuildId;

        await db.SaveChangesAsync();
        await db.Entry(c).Reference(c => c.Guild).LoadAsync();
        return Ok(ToDto(c));
    }

    // DELETE /api/characters/{id}  — auth required, own character only
    [HttpDelete("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Delete(int id)
    {
        var userId = jwt.GetUserIdFromToken(User);
        var c = await db.Characters.FindAsync(id);
        if (c is null) return NotFound(new { message = "Karakter nem található." });
        if (c.UserId != userId) return Forbid();

        db.Characters.Remove(c);
        await db.SaveChangesAsync();
        return NoContent();
    }

    // POST /api/characters/{id}/levelup  — auth required, own character only
    // Business logic: +1 level, +5 skill points
    [HttpPost("{id:int}/levelup")]
    [Authorize]
    public async Task<IActionResult> LevelUp(int id)
    {
        var userId = jwt.GetUserIdFromToken(User);
        var c = await db.Characters.Include(c => c.Guild).FirstOrDefaultAsync(c => c.Id == id);
        if (c is null) return NotFound(new { message = "Karakter nem található." });
        if (c.UserId != userId) return Forbid();
        if (c.Level >= 100) return BadRequest(new { message = "A karakter már elérte a maximális szintet (100)!" });

        c.Level       += 1;
        c.SkillPoints += 5;
        await db.SaveChangesAsync();
        return Ok(ToDto(c));
    }

    // POST /api/characters/{id}/distribute  — auth required, own character only
    // Business logic: spend skill points across 6 stats
    [HttpPost("{id:int}/distribute")]
    [Authorize]
    public async Task<IActionResult> Distribute(int id, [FromBody] DistributeRequest req)
    {
        var userId = jwt.GetUserIdFromToken(User);
        var c = await db.Characters.Include(c => c.Guild).FirstOrDefaultAsync(c => c.Id == id);
        if (c is null) return NotFound(new { message = "Karakter nem található." });
        if (c.UserId != userId) return Forbid();

        var total = req.Strength + req.Intelligence + req.Dexterity +
                    req.Vitality + req.Wisdom + req.Luck;

        if (total <= 0)
            return BadRequest(new { message = "Legalább 1 pontot el kell osztani." });
        if (total > c.SkillPoints)
            return BadRequest(new { message = $"Nincs elég skill pontod. Szabad: {c.SkillPoints}, kért: {total}." });
        if (req.Strength < 0 || req.Intelligence < 0 || req.Dexterity < 0 ||
            req.Vitality < 0 || req.Wisdom < 0 || req.Luck < 0)
            return BadRequest(new { message = "A pontok nem lehetnek negatívak." });

        c.Strength     += req.Strength;
        c.Intelligence += req.Intelligence;
        c.Dexterity    += req.Dexterity;
        c.Vitality     += req.Vitality;
        c.Wisdom       += req.Wisdom;
        c.Luck         += req.Luck;
        c.SkillPoints  -= total;

        await db.SaveChangesAsync();
        return Ok(ToDto(c));
    }

    // ── Helper ───────────────────────────────────────────────
    private static CharacterDto ToDto(Character c) => new(
        c.Id, c.Name, c.CharClass, c.Level, c.SkillPoints,
        c.Strength, c.Intelligence, c.Dexterity, c.Vitality, c.Wisdom, c.Luck,
        c.UserId, c.GuildId, c.Guild?.Name
    );
}