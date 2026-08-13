// Standalone Client-Side Local JSON Storage Fallback Engine
// Used when deploying to static hosting environments (e.g. GitHub Pages)

const INITIAL_DB = {
  users: [
    {
      id: "usr-1",
      name: "Madhura Karangale",
      email: "madhura@traveler.com",
      password: "password123",
      role: "traveler",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
      createdAt: "2026-08-01T10:00:00.000Z"
    },
    {
      id: "usr-2",
      name: "System Administrator",
      email: "admin@traveler.com",
      password: "admin123",
      role: "admin",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      createdAt: "2026-08-01T10:00:00.000Z"
    }
  ],
  destinations: [
    {
      id: "dest-1",
      name: "Paris",
      country: "France",
      category: "Culture & Romantic",
      description: "The City of Light boasts world-famous landmarks, art museums, elegant fashion, and rich culinary heritage.",
      rating: 4.9,
      priceRange: "$$$",
      estimatedCostPerDay: 220,
      vibe: "Romantic",
      image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&auto=format&fit=crop&q=80",
      lat: 48.8566,
      lng: 2.3522,
      topAttractions: ["Eiffel Tower", "Louvre Museum", "Notre-Dame Cathedral", "Seine River Cruise"]
    },
    {
      id: "dest-2",
      name: "Tokyo",
      country: "Japan",
      category: "Urban & Culinary",
      description: "A vibrant metropolis blending futuristic skyscrapers with historic temples and world-class street food.",
      rating: 4.9,
      priceRange: "$$$",
      estimatedCostPerDay: 250,
      vibe: "Modern & Cultural",
      image: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=600&auto=format&fit=crop&q=80",
      lat: 35.6762,
      lng: 139.6503,
      topAttractions: ["Shibuya Crossing", "Senso-ji Temple", "Tokyo Skytree", "Mount Fuji Day Trip"]
    },
    {
      id: "dest-3",
      name: "Bali",
      country: "Indonesia",
      category: "Tropical & Wellness",
      description: "Lush rice terraces, pristine beaches, sacred temples, and serene yoga retreats in paradise.",
      rating: 4.8,
      priceRange: "$$",
      estimatedCostPerDay: 110,
      vibe: "Relaxation",
      image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&auto=format&fit=crop&q=80",
      lat: -8.4095,
      lng: 115.1889,
      topAttractions: ["Ubud Rice Terraces", "Uluwatu Temple", "Nusa Penida Island", "Tegenungan Waterfall"]
    },
    {
      id: "dest-4",
      name: "Swiss Alps",
      country: "Switzerland",
      category: "Adventure & Nature",
      description: "Majestic snow-capped alpine peaks, scenic glacier trains, crystal alpine lakes, and hiking trails.",
      rating: 4.9,
      priceRange: "$$$$",
      estimatedCostPerDay: 320,
      vibe: "Adventure",
      image: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=600&auto=format&fit=crop&q=80",
      lat: 46.5601,
      lng: 8.5612,
      topAttractions: ["Matterhorn Peak", "Interlaken", "Jungfraujoch Railway", "Lake Geneva"]
    },
    {
      id: "dest-5",
      name: "Rome",
      country: "Italy",
      category: "Historical & Gastronomy",
      description: "Explore ancient ruins, iconic Colosseum, authentic trattorias, and breathtaking Renaissance art.",
      rating: 4.7,
      priceRange: "$$$",
      estimatedCostPerDay: 190,
      vibe: "Historical",
      image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&auto=format&fit=crop&q=80",
      lat: 41.9028,
      lng: 12.4964,
      topAttractions: ["Colosseum", "Vatican City", "Trevi Fountain", "Roman Forum"]
    }
  ],
  trips: [
    {
      id: "trip-101",
      userId: "usr-1",
      title: "Paris & French Riviera Vacation",
      destination: "Paris",
      startDate: "2026-09-10",
      endDate: "2026-09-20",
      budget: 3500,
      status: "Upcoming",
      notes: "Must visit Eiffel Tower at night and take a day trip to Versailles palace.",
      createdAt: "2026-08-10T11:00:00.000Z"
    },
    {
      id: "trip-102",
      userId: "usr-1",
      title: "Autumn in Tokyo & Kyoto",
      destination: "Tokyo",
      startDate: "2026-10-05",
      endDate: "2026-10-15",
      budget: 4200,
      status: "Upcoming",
      notes: "Try authentic ramen in Shinjuku and ride bullet train to Kyoto.",
      createdAt: "2026-08-11T09:30:00.000Z"
    }
  ],
  expenses: [
    {
      id: "exp-1",
      tripId: "trip-101",
      userId: "usr-1",
      title: "Flight Ticket (Air France)",
      category: "Transport",
      amount: 850,
      date: "2026-08-10",
      notes: "Round trip economy flight booking"
    },
    {
      id: "exp-2",
      tripId: "trip-101",
      userId: "usr-1",
      title: "Grand Hotel Le Marais Stay",
      category: "Stay",
      amount: 900,
      date: "2026-08-11",
      notes: "5 nights deposit paid"
    }
  ],
  bookings: [
    {
      id: "bk-1",
      tripId: "trip-101",
      userId: "usr-1",
      serviceType: "Hotel",
      serviceName: "Grand Hotel Le Marais",
      location: "Paris, France",
      bookingDate: "2026-09-10",
      amount: 900,
      status: "Confirmed",
      confirmationCode: "BK-PARIS-8821",
      details: "Deluxe Queen Room, Breakfast Included, Free Cancellation"
    }
  ]
};

export const getLocalDB = () => {
  const data = localStorage.getItem('tp_local_db');
  if (!data) {
    localStorage.setItem('tp_local_db', JSON.stringify(INITIAL_DB));
    return INITIAL_DB;
  }
  return JSON.parse(data);
};

export const saveLocalDB = (db) => {
  localStorage.setItem('tp_local_db', JSON.stringify(db));
};
