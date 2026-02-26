
namespace API.Models;

public class User
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string Email { get; set; }
    public required string Password { get; set; } // In production, hash this!
    public string Role { get; set; } = "user"; // Default role is user
}

public record LoginRequest(string Email, string Password);
public record RegisterRequest(string Name, string Email, string Password, string ConfirmPassword);
public record LoginResponse(string Token, User User);
public record UpdatePasswordRequest(string CurrentPassword, string NewPassword);
public record UpdateProfileRequest(string Name, string? Email = null);
