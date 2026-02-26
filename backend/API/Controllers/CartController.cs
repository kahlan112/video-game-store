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
public class CartController : ControllerBase
{
    private readonly AppDbContext _context;

    public CartController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Cart>>> GetCart()
    {
        var userId = GetUserIdFromToken();
        var cartItems = await _context.Carts
            .Include(c => c.Game)
            .Where(c => c.UserId == userId)
            .ToListAsync();
        return Ok(cartItems);
    }

    [HttpPost]
    public async Task<ActionResult<Cart>> AddToCart(AddToCartRequest request)
    {
        var userId = GetUserIdFromToken();
        var existingItem = await _context.Carts
            .FirstOrDefaultAsync(c => c.UserId == userId && c.GameId == request.GameId);

        if (existingItem != null)
        {
            existingItem.Quantity += request.Quantity;
            _context.Carts.Update(existingItem);
        }
        else
        {
            var cartItem = new Cart
            {
                UserId = userId,
                GameId = request.GameId,
                Quantity = request.Quantity
            };
            _context.Carts.Add(cartItem);
        }

        await _context.SaveChangesAsync();
        return Ok();
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateCartItem(int id, UpdateCartRequest request)
    {
        var userId = GetUserIdFromToken();
        var cartItem = await _context.Carts.FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

        if (cartItem == null)
            return NotFound();

        cartItem.Quantity = request.Quantity;
        _context.Carts.Update(cartItem);
        await _context.SaveChangesAsync();
        return Ok();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> RemoveFromCart(int id)
    {
        var userId = GetUserIdFromToken();
        var cartItem = await _context.Carts.FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

        if (cartItem == null)
            return NotFound();

        _context.Carts.Remove(cartItem);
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

public record AddToCartRequest(int GameId, int Quantity);
public record UpdateCartRequest(int Quantity);
