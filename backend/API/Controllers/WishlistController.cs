using API.Data;
using API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class WishlistController : ControllerBase
{
    private readonly AppDbContext _context;

    public WishlistController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Wishlist>>> GetWishlist()
    {
        var userId = GetUserIdFromToken();
        var wishlist = await _context.Wishlists
            .Include(w => w.Game)
            .Where(w => w.UserId == userId)
            .ToListAsync();
        return Ok(wishlist);
    }

    [HttpPost]
    public async Task<ActionResult<Wishlist>> AddToWishlist(AddToWishlistRequest request)
    {
        var userId = GetUserIdFromToken();

        // Check if already in wishlist
        var existingItem = await _context.Wishlists
            .FirstOrDefaultAsync(w => w.UserId == userId && w.GameId == request.GameId);

        if (existingItem != null)
            return BadRequest("Game already in wishlist");

        var wishlistItem = new Wishlist
        {
            UserId = userId,
            GameId = request.GameId
        };

        _context.Wishlists.Add(wishlistItem);
        await _context.SaveChangesAsync();
        return Ok(wishlistItem);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> RemoveFromWishlist(int id)
    {
        var userId = GetUserIdFromToken();
        var wishlistItem = await _context.Wishlists
            .FirstOrDefaultAsync(w => w.Id == id && w.UserId == userId);

        if (wishlistItem == null)
            return NotFound();

        _context.Wishlists.Remove(wishlistItem);
        await _context.SaveChangesAsync();
        return Ok();
    }

    private int GetUserIdFromToken()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userIdClaim == null)
        {
            throw new UnauthorizedAccessException("Invalid token: user ID not found.");
        }
        return int.Parse(userIdClaim);
    }
}

public record AddToWishlistRequest(int GameId);
