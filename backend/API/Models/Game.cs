
namespace API.Models;

public class Game
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public decimal Price { get; set; }
    public required string Description { get; set; }
    public required string ImageUrl { get; set; }
    public double Rating { get; set; }
    public required string Genre { get; set; }
    public DateTime ReleaseDate { get; set; }
    public bool IsAvailable { get; set; } = true;
}
