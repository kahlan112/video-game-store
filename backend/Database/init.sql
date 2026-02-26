
CREATE DATABASE GameStoreDb;
GO
USE GameStoreDb;
GO

CREATE TABLE Games (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(100) NOT NULL,
    Price DECIMAL(18,2) NOT NULL,
    Description NVARCHAR(MAX) NOT NULL,
    ImageUrl NVARCHAR(255) NOT NULL,
    Rating FLOAT NOT NULL
);

CREATE TABLE Users (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) NOT NULL UNIQUE,
    Password NVARCHAR(255) NOT NULL
);

INSERT INTO Games (Name, Price, Description, ImageUrl, Rating) VALUES
('Cyberpunk 2077', 59.99, 'Cyberpunk 2077 is an open-world, action-adventure RPG set in the megalopolis of Night City.', 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/header.jpg', 4.5),
('Elden Ring', 59.99, 'THE NEW FANTASY ACTION RPG. Rise, Tarnished, and be guided by grace.', 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg', 4.9),
('Starfield', 69.99, 'Starfield is the first new universe in over 25 years from Bethesda Game Studios.', 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1716740/header.jpg', 4.2),
('God of War', 49.99, 'Kratos now lives as a man in the realm of Norse Gods and monsters.', 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1593500/header.jpg', 4.9),
('Call of Duty®: Modern Warfare® III', 69.99, 'Captain Price and Task Force 141 face off against the ultimate threat.', 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2519060/header.jpg', 4.0),
('Baldur''s Gate 3', 59.99, 'Baldur’s Gate 3 is a story-rich, party-based RPG set in the universe of Dungeons & Dragons.', 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/header.jpg', 5.0),
('FINAL FANTASY VII REMAKE INTERGRADE', 69.99, 'The story of this first, standalone game in the FINAL FANTASY VII REMAKE project.', 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/775500/header.jpg', 4.8),
('Red Dead Redemption 2', 59.99, 'Epic tale of outlaw Arthur Morgan and the infamous Van der Linde gang.', 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1174180/header.jpg', 4.9);
GO
