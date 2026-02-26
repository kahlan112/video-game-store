using System.ComponentModel.DataAnnotations;

namespace API.Models;

public class Order
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public required User User { get; set; }
    public required List<OrderItem> OrderItems { get; set; } = new();
    public decimal TotalAmount { get; set; }
    public DateTime OrderDate { get; set; } = DateTime.UtcNow;
    public required string Status { get; set; } = "Pending"; // Pending, Processing, Shipped, Delivered
}

public class OrderItem
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public Order? Order { get; set; }
    public int GameId { get; set; }
    public required Game Game { get; set; }
    public int Quantity { get; set; }
    public decimal Price { get; set; }
}
