
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, delay } from 'rxjs/operators';
import { Game } from '../models/game';

@Injectable({
  providedIn: 'root'
})
export class GameService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5001/api/games';

  // Mock Data for Fallback/Preview - Using Real Game Data & Steam CDN Images
  private mockGames: Game[] = [
    {
      id: 1,
      name: "Cyberpunk 2077",
      price: 59.99,
      description: "Cyberpunk 2077 is an open-world, action-adventure RPG set in the megalopolis of Night City, where you play as a cyberpunk mercenary wrapped up in a do-or-die fight for survival.",
      imageUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/header.jpg",
      rating: 4.5,
      genre: "RPG",
      releaseDate: "2020-12-10",
      isAvailable: true
    },
    {
      id: 2,
      name: "Elden Ring",
      price: 59.99,
      description: "THE NEW FANTASY ACTION RPG. Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring and become an Elden Lord in the Lands Between.",
      imageUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg",
      rating: 4.9,
      genre: "Action RPG",
      releaseDate: "2022-02-25",
      isAvailable: true
    },
    {
      id: 3,
      name: "Starfield",
      price: 69.99,
      description: "Starfield is the first new universe in over 25 years from Bethesda Game Studios, the award-winning creators of The Elder Scrolls V: Skyrim and Fallout 4.",
      imageUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1716740/header.jpg",
      rating: 4.2,
      genre: "RPG",
      releaseDate: "2023-09-06",
      isAvailable: true
    },
    {
      id: 4,
      name: "God of War",
      price: 49.99,
      description: "His vengeance against the Gods of Olympus years behind him, Kratos now lives as a man in the realm of Norse Gods and monsters. It is in this harsh, unforgiving world that he must fight to survive.",
      imageUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1593500/header.jpg",
      rating: 4.9,
      genre: "Action-Adventure",
      releaseDate: "2018-04-20",
      isAvailable: true
    },
    {
      id: 5,
      name: "Call of Duty®: Modern Warfare® III",
      price: 69.99,
      description: "In the direct sequel to the record-breaking Call of Duty®: Modern Warfare® II, Captain Price and Task Force 141 face off against the ultimate threat.",
      imageUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2519060/header.jpg",
      rating: 4.0,
      genre: "FPS",
      releaseDate: "2023-11-10",
      isAvailable: true
    },
    {
      id: 6,
      name: "Baldur's Gate 3",
      price: 59.99,
      description: "Baldur’s Gate 3 is a story-rich, party-based RPG set in the universe of Dungeons & Dragons, where your choices shape a tale of fellowship and betrayal, survival and sacrifice, and the lure of absolute power.",
      imageUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/header.jpg",
      rating: 5.0,
      genre: "RPG",
      releaseDate: "2023-08-03",
      isAvailable: true
    },
    {
      id: 7,
      name: "FINAL FANTASY VII REMAKE INTERGRADE",
      price: 69.99,
      description: "The story of this first, standalone game in the FINAL FANTASY VII REMAKE project covers up to the party’s escape from Midgar, and goes deeper into the events occurring in Midgar than the original FINAL FANTASY VII.",
      imageUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/775500/header.jpg",
      rating: 4.8,
      genre: "RPG",
      releaseDate: "2021-12-16",
      isAvailable: true
    },
    {
      id: 8,
      name: "Red Dead Redemption 2",
      price: 59.99,
      description: "Winner of over 175 Game of the Year Awards and recipient of over 250 perfect scores, RDR2 is the epic tale of outlaw Arthur Morgan and the infamous Van der Linde gang, on the run across America at the dawn of the modern age.",
      imageUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1174180/header.jpg",
      rating: 4.9,
      genre: "Action-Adventure",
      releaseDate: "2018-10-26",
      isAvailable: true
    }
  ];

  getGames(): Observable<Game[]> {
    // Try to fetch from API, fallback to mock data if API fails (e.g. in preview environment)
    return this.http.get<Game[]>(this.apiUrl).pipe(
      catchError(() => {
        console.warn('Backend API not reachable. Using mock data.');
        return of(this.mockGames).pipe(delay(500));
      })
    );
  }

  getGameById(id: number): Observable<Game | undefined> {
    return this.http.get<Game>(`${this.apiUrl}/${id}`).pipe(
      catchError(() => {
        const game = this.mockGames.find(g => g.id === id);
        return of(game).pipe(delay(300));
      })
    );
  }

  createGame(game: Game): Observable<Game> {
    return this.http.post<Game>(this.apiUrl, game);
  }

  updateGame(id: number, game: Game): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, game);
  }

  deleteGame(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
