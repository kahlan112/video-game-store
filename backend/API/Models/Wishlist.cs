namespace API.Models;

public class Wishlist
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int GameId { get; set; }
    public DateTime AddedDate { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public User? User { get; set; }
    public Game? Game { get; set; }
}
