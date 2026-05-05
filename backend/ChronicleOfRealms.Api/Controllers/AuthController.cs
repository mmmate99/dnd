using ChronicleOfRealms.Api.Data;
using ChronicleOfRealms.Api.DTOs;
using ChronicleOfRealms.Api.Models;
using ChronicleOfRealms.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ChronicleOfRealms.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(AppDbContext db, JwtService jwt) : ControllerBase
{
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Username == req.Username);
        if (user is null || !BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
            return Unauthorized(new { message = "Hibás felhasználónév vagy jelszó." });

        var token = jwt.GenerateToken(user);
        return Ok(new AuthResponse(token, new UserDto(user.Id, user.Username, user.Email)));
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest req)
    {
        if (await db.Users.AnyAsync(u => u.Username == req.Username))
            return Conflict(new { message = "Ez a felhasználónév már foglalt." });

        if (await db.Users.AnyAsync(u => u.Email == req.Email))
            return Conflict(new { message = "Ez az e-mail cím már regisztrált." });

        var user = new User
        {
            Username     = req.Username,
            Email        = req.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
        };
        db.Users.Add(user);
        await db.SaveChangesAsync();

        var token = jwt.GenerateToken(user);
        return CreatedAtAction(nameof(Me), new AuthResponse(token, new UserDto(user.Id, user.Username, user.Email)));
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me()
    {
        var id = jwt.GetUserIdFromToken(User);
        if (id is null) return Unauthorized();

        var user = await db.Users.FindAsync(id);
        if (user is null) return NotFound();

        return Ok(new UserDto(user.Id, user.Username, user.Email));
    }
}