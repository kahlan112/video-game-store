
using API.Data;
using API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using BCrypt.Net;

var builder = WebApplication.CreateBuilder(args);

builder.WebHost.UseUrls("http://localhost:5001");

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// JWT Authentication setup for securing API endpoints
builder.Services.AddAuthentication("Bearer")
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new Microsoft.IdentityModel.Tokens.TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new Microsoft.IdentityModel.Tokens.SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"] ?? Environment.GetEnvironmentVariable("JWT_KEY") ?? "YourSuperSecretKeyHere12345678901234567890"))
        };
    });

// Database Context configuration using SQLite
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

// CORS configuration to allow requests from Angular frontend running on localhost:3000, 3001, 4200, 4201, 56254, 63876, or 61904
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular",
        policy => policy.AllowAnyOrigin()
                        .AllowAnyMethod()
                        .AllowAnyHeader());
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// app.UseHttpsRedirection(); // Disabled for development to avoid port issues

app.UseCors("AllowAngular");

app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

// Seed admin user and games
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    context.Database.Migrate();

    // Seed admin user
    if (!context.Users.Any(u => u.Email == "admin@gmail.com"))
    {
        var adminUser = new User
        {
            Name = "Admin",
            Email = "admin@gmail.com",
            Password = BCrypt.Net.BCrypt.HashPassword("admin123"),
            Role = "admin"
        };
        context.Users.Add(adminUser);
        context.SaveChanges();
    }

    // Seed games
    if (!context.Games.Any())
    {
        var games = new List<Game>
        {
            new Game
            {
                Name = "Cyberpunk 2077",
                Description = "Cyberpunk 2077 is an open-world, action-adventure RPG set in the megalopolis of Night City.",
                Genre = "RPG",
                Price = 59.99m,
                Rating = 4.5f,
                ReleaseDate = new DateTime(2020, 12, 10),
                ImageUrl = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/header.jpg",
                IsAvailable = true
            },
            new Game
            {
                Name = "Elden Ring",
                Description = "THE NEW FANTASY ACTION RPG. Rise, Tarnished, and be guided by grace.",
                Genre = "RPG",
                Price = 59.99m,
                Rating = 4.9f,
                ReleaseDate = new DateTime(2022, 2, 25),
                ImageUrl = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg",
                IsAvailable = true
            },
            new Game
            {
                Name = "Starfield",
                Description = "Starfield is the first new universe in over 25 years from Bethesda Game Studios.",
                Genre = "RPG",
                Price = 69.99m,
                Rating = 4.2f,
                ReleaseDate = new DateTime(2023, 9, 6),
                ImageUrl = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1716740/header.jpg",
                IsAvailable = true
            },
            new Game
            {
                Name = "God of War",
                Description = "Kratos now lives as a man in the realm of Norse Gods and monsters.",
                Genre = "Action",
                Price = 49.99m,
                Rating = 4.9f,
                ReleaseDate = new DateTime(2018, 4, 20),
                ImageUrl = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1593500/header.jpg",
                IsAvailable = true
            },
            new Game
            {
                Name = "Call of Duty®: Modern Warfare® III",
                Description = "Captain Price and Task Force 141 face off against the ultimate threat.",
                Genre = "Action",
                Price = 69.99m,
                Rating = 4.0f,
                ReleaseDate = new DateTime(2023, 11, 10),
                ImageUrl = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2519060/header.jpg",
                IsAvailable = true
            },
            new Game
            {
                Name = "Baldur's Gate 3",
                Description = "Baldur’s Gate 3 is a story-rich, party-based RPG set in the universe of Dungeons & Dragons.",
                Genre = "RPG",
                Price = 59.99m,
                Rating = 5.0f,
                ReleaseDate = new DateTime(2023, 8, 3),
                ImageUrl = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/header.jpg",
                IsAvailable = true
            },
            new Game
            {
                Name = "FINAL FANTASY VII REMAKE INTERGRADE",
                Description = "The story of this first, standalone game in the FINAL FANTASY VII REMAKE project.",
                Genre = "RPG",
                Price = 69.99m,
                Rating = 4.8f,
                ReleaseDate = new DateTime(2021, 6, 10),
                ImageUrl = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/775500/header.jpg",
                IsAvailable = true
            },
            new Game
            {
                Name = "Red Dead Redemption 2",
                Description = "Epic tale of outlaw Arthur Morgan and the infamous Van der Linde gang.",
                Genre = "Action",
                Price = 59.99m,
                Rating = 4.9f,
                ReleaseDate = new DateTime(2018, 10, 26),
                ImageUrl = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1174180/header.jpg",
                IsAvailable = true
            }
        };
        context.Games.AddRange(games);
        context.SaveChanges();
    }
}

app.Run();
