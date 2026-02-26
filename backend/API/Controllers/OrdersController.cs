using API.Data;
using API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly AppDbContext _context;

    public OrdersController(AppDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Retrieves all orders for the authenticated user, including order items and game details.
    /// </summary>
    /// <returns>A list of orders with their associated items and games.</returns>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Order>>> GetUserOrders()
    {
        var userId = User.FindFirst("sub")?.Value;
        if (userId == null) return Unauthorized();

        var userIdInt = int.Parse(userId);
        var orders = await _context.Orders
            .Include(o => o.OrderItems)
            .ThenInclude(oi => oi.Game)
            .Where(o => o.UserId == userIdInt)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync();

        return Ok(orders);
    }

    [HttpPost("checkout")]
    public async Task<ActionResult<Order>> Checkout()
    {
        var userId = User.FindFirst("sub")?.Value;
        if (userId == null) return Unauthorized();

        var userIdInt = int.Parse(userId);
        var user = await _context.Users.FindAsync(userIdInt);
        if (user == null) return NotFound("User not found");

        var cartItems = await _context.Carts
            .Include(c => c.Game)
            .Where(c => c.UserId == userIdInt)
            .ToListAsync();

        if (!cartItems.Any()) return BadRequest("Cart is empty");

        var order = new Order
        {
            UserId = userIdInt,
            User = user,
            OrderItems = cartItems.Select(c => new OrderItem
            {
                GameId = c.GameId,
                Game = c.Game,
                Quantity = c.Quantity,
                Price = c.Game.Price,
                Order = null
            }).ToList(),
            TotalAmount = cartItems.Sum(c => c.Game.Price * c.Quantity),
            Status = "Pending"
        };

        _context.Orders.Add(order);
        _context.Carts.RemoveRange(cartItems);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetUserOrders), new { id = order.Id }, order);
    }

    /// <summary>
    /// Retrieves a specific order by ID for the authenticated user, including order items and game details.
    /// </summary>
    /// <param name="id">The ID of the order to retrieve.</param>
    /// <returns>The order with its associated items and games.</returns>
    [HttpGet("{id}")]
    public async Task<ActionResult<Order>> GetOrder(int id)
    {
        var userId = User.FindFirst("sub")?.Value;
        if (userId == null) return Unauthorized();

        var userIdInt = int.Parse(userId);
        var order = await _context.Orders
            .Include(o => o.OrderItems)
            .ThenInclude(oi => oi.Game)
            .FirstOrDefaultAsync(o => o.Id == id && o.UserId == userIdInt);

        if (order == null) return NotFound();

        return Ok(order);
    }
}
