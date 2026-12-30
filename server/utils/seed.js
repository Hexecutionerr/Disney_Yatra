import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Package from "../models/Package.js";
import { createSlug } from "./helpers.js";

dotenv.config();

const futureDate = (daysFromNow) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(0, 0, 0, 0);
  return date;
};

// Helper to keep all 36 packages concise, rich, and schema-compliant
const buildPackage = ({
  title,
  destination,
  country = "India",
  category,
  durationDays,
  pricePerPerson,
  maxGroupSize = 12,
  description,
  highlights,
  image,
  isFeatured = false,
  offset = 20,
}) => ({
  title,
  destination,
  country,
  category,
  durationDays,
  pricePerPerson,
  maxGroupSize,
  description,
  highlights,
  inclusions: [
    `${Math.max(1, durationDays - 1)} nights handpicked accommodation`,
    "Daily breakfast and welcome drink",
    "Private AC transfers and guided sightseeing",
  ],
  exclusions: [
    "Airfare or train tickets",
    "Personal expenses, tips, and optional activities",
  ],
  itinerary: Array.from({ length: Math.min(durationDays, 4) }, (_, idx) => ({
    dayNumber: idx + 1,
    title:
      idx === 0
        ? `Arrival in ${destination.split("&")[0].split(",")[0].trim()}`
        : idx === Math.min(durationDays, 4) - 1
          ? "Leisure Morning & Departure"
          : `Signature ${category} Exploration — Day ${idx + 1}`,
    description:
      idx === 0
        ? `Warm welcome, private transfer, and check-in to your curated stay in ${destination}.`
        : idx === Math.min(durationDays, 4) - 1
          ? "Enjoy a relaxed breakfast, local souvenir shopping, and smooth airport or station drop."
          : highlights[idx - 1] || `Curated local experiences and scenic viewpoints across ${destination}.`,
  })),
  images: [image],
  availableDates: [futureDate(offset), futureDate(offset + 25), futureDate(offset + 55)],
  isFeatured,
  isActive: true,
});

export const SAMPLE_PACKAGES = [
  // =========================================================================
  // 1. FAMILY (6 packages)
  // =========================================================================
  {
    title: "Emerald Kerala Backwaters",
    destination: "Munnar & Alleppey",
    country: "India",
    category: "Family",
    durationDays: 5,
    pricePerPerson: 18999,
    maxGroupSize: 10,
    description:
      "Unwind amid Munnar's misty tea gardens, spice plantations, and a tranquil overnight houseboat cruise through the backwaters of Alleppey.",
    highlights: [
      "Guided Munnar tea plantation walk",
      "Overnight private AC houseboat cruise",
      "Traditional Kerala Sadya meal experience",
    ],
    inclusions: [
      "4 nights hotel and houseboat accommodation",
      "Daily breakfast and houseboat meals",
      "Private AC vehicle for transfers and sightseeing",
    ],
    exclusions: ["Airfare or train tickets", "Personal expenses and entry fees"],
    itinerary: [
      {
        dayNumber: 1,
        title: "Arrival in Kochi & Drive to Munnar",
        description: "Scenic drive past waterfalls and spice hills to your hotel in Munnar.",
      },
      {
        dayNumber: 2,
        title: "Munnar Tea Estates & Viewpoints",
        description: "Visit the Tea Museum, Mattupetty Dam, and Echo Point.",
      },
      {
        dayNumber: 3,
        title: "Transfer to Alleppey Houseboat",
        description: "Check in to a private backwater houseboat and cruise through palm-lined canals.",
      },
      {
        dayNumber: 4,
        title: "Backwaters to Kochi Heritage Walk",
        description: "Explore Fort Kochi, Chinese fishing nets, and local cafes.",
      },
      {
        dayNumber: 5,
        title: "Departure from Kochi",
        description: "Enjoy breakfast and transfer to the airport or railway station.",
      },
    ],
    images: [
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=85",
    ],
    availableDates: [futureDate(30), futureDate(60), futureDate(90)],
    isFeatured: true,
    isActive: true,
  },
  buildPackage({
    title: "Coorg Coffee Trails & Abbey Falls",
    destination: "Madikeri, Coorg",
    category: "Family",
    durationDays: 4,
    pricePerPerson: 15499,
    maxGroupSize: 12,
    description:
      "A soothing family getaway across lush Coorg coffee estates, misty hilltop viewpoints, elephant sanctuaries, and cascading waterfalls.",
    highlights: [
      "Private coffee estate tasting walk",
      "Visit Dubare Elephant Camp & Abbey Falls",
      "Sunset panoramic views at Raja's Seat",
    ],
    image:
      "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 18,
  }),
  buildPackage({
    title: "Ranthambore & Jaipur Family Safari",
    destination: "Jaipur & Ranthambore",
    category: "Family",
    durationDays: 5,
    pricePerPerson: 22999,
    maxGroupSize: 10,
    description:
      "Pair thrilling morning tiger safaris in Ranthambore National Park with kid-friendly palace walks and elephant-art workshops in Jaipur.",
    highlights: [
      "Two guided jeep safaris inside Ranthambore",
      "Evening light show at Amber Fort",
      "Block-printing family workshop in Sanganer",
    ],
    image:
      "https://images.unsplash.com/photo-1508817628294-5a453fa0b8fb?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 28,
  }),
  buildPackage({
    title: "Jim Corbett Jungle Lodge Retreat",
    destination: "Ramnagar, Uttarakhand",
    category: "Family",
    durationDays: 3,
    pricePerPerson: 12999,
    maxGroupSize: 14,
    description:
      "Reconnect with nature inside serene riverside resorts bordering Jim Corbett, complete with dawn safaris, bonfires, and birdwatching.",
    highlights: [
      "Open-gypsy morning safari in Bijrani zone",
      "Riverside nature walk & bonfire evening",
      "Visit Corbett Museum & Garjiya Devi Temple",
    ],
    image:
      "https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 14,
  }),
  buildPackage({
    title: "Mysore & Wayanad Nature Escape",
    destination: "Mysore & Wayanad",
    category: "Family",
    durationDays: 5,
    pricePerPerson: 17499,
    maxGroupSize: 12,
    description:
      "Blend royal grandeur at Mysore Palace with bamboo forests, serene lakes, and wildlife drives across scenic Wayanad hills.",
    highlights: [
      "Illuminated evening tour of Mysore Palace",
      "Boating at Pookode Lake & Banasura Dam",
      "Guided hike to Edakkal ancient caves",
    ],
    image:
      "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 34,
  }),
  buildPackage({
    title: "Shillong & Cherrapunji Cloudland",
    destination: "Shillong & Cherrapunji",
    category: "Family",
    durationDays: 5,
    pricePerPerson: 21500,
    maxGroupSize: 10,
    description:
      "Explore living root bridges, crystal-clear Dawki River boating, and dramatic Meghalaya waterfalls with comfortable family stays.",
    highlights: [
      "Transparent boat ride on Dawki's Umngot River",
      "Seven Sisters & Nohkalikai Falls viewpoints",
      "Stroll through Mawlynnong clean village",
    ],
    image:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 42,
  }),

  // =========================================================================
  // 2. HERITAGE (6 packages)
  // =========================================================================
  {
    title: "Royal Rajasthan Forts & Palaces",
    destination: "Jaipur, Jodhpur & Udaipur",
    country: "India",
    category: "Heritage",
    durationDays: 6,
    pricePerPerson: 24500,
    maxGroupSize: 12,
    description:
      "Journey through Rajasthan's pink, blue, and white cities featuring hilltop forts, lakeside palaces, and vibrant artisan bazaars.",
    highlights: [
      "Sunrise visit to Amber Fort in Jaipur",
      "Evening boat ride on Lake Pichola",
      "Guided heritage walk in Jodhpur's Blue City",
    ],
    inclusions: ["5 nights heritage hotel stays", "Daily breakfast", "Private chauffeur-driven car"],
    exclusions: ["Flights/trains", "Monument camera tickets and lunches"],
    itinerary: [
      {
        dayNumber: 1,
        title: "Arrival in Jaipur",
        description: "Check in and enjoy an evening stroll through Johari Bazaar.",
      },
      {
        dayNumber: 2,
        title: "Jaipur Palaces & Forts",
        description: "Visit Amber Fort, Hawa Mahal, and City Palace.",
      },
      {
        dayNumber: 3,
        title: "Jaipur to Jodhpur",
        description: "Scenic drive to Jodhpur and sunset views of Mehrangarh Fort.",
      },
      {
        dayNumber: 4,
        title: "Drive to Udaipur",
        description: "En route stop at Ranakpur Jain Temples before arriving in Udaipur.",
      },
      {
        dayNumber: 5,
        title: "Udaipur Lakes & Culture",
        description: "City Palace tour followed by a calm boat cruise on Lake Pichola.",
      },
      {
        dayNumber: 6,
        title: "Departure from Udaipur",
        description: "Airport or station drop after breakfast.",
      },
    ],
    images: [
      "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=85",
    ],
    availableDates: [futureDate(25), futureDate(55), futureDate(85)],
    isFeatured: true,
    isActive: true,
  },
  buildPackage({
    title: "Agra & Fatehpur Sikri Dawn Tour",
    destination: "Agra & Fatehpur Sikri",
    category: "Heritage",
    durationDays: 3,
    pricePerPerson: 11999,
    maxGroupSize: 12,
    description:
      "Witness the Taj Mahal bathed in soft sunrise light, explore Agra Fort's marble courtyards, and wander Mughal Fatehpur Sikri.",
    highlights: [
      "Guided sunrise visit to the Taj Mahal",
      "Sunset view from Mehtab Bagh gardens",
      "Excursion to Fatehpur Sikri sandstone citadel",
    ],
    image:
      "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 16,
  }),
  buildPackage({
    title: "Varanasi Sacred Ghats & Sarnath",
    destination: "Varanasi, Uttar Pradesh",
    category: "Heritage",
    durationDays: 4,
    pricePerPerson: 14500,
    maxGroupSize: 10,
    description:
      "Experience timeless riverfront rituals, dawn wooden boat rides along ancient ghats, and peaceful Buddhist heritage at Sarnath.",
    highlights: [
      "Private sunrise boat cruise on the Ganga",
      "Evening Ganga Aarti viewing from Dashashwamedh",
      "Guided excursion to Sarnath stupas & museum",
    ],
    image:
      "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=85",
    isFeatured: true,
    offset: 22,
  }),
  buildPackage({
    title: "Hampi Boulders & Royal Ruins",
    destination: "Hampi, Karnataka",
    category: "Heritage",
    durationDays: 4,
    pricePerPerson: 16499,
    maxGroupSize: 10,
    description:
      "Step into the surreal boulder-strewn capital of the Vijayanagara Empire with sunrise hilltop temples and coracle river rides.",
    highlights: [
      "Stone Chariot at Vittala Temple complex",
      "Sunset panorama atop Matanga Hill",
      "Coracle ride along the Tungabhadra River",
    ],
    image:
      "https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 32,
  }),
  buildPackage({
    title: "Golden Jaisalmer Desert Citadel",
    destination: "Jaisalmer & Sam Dunes",
    category: "Heritage",
    durationDays: 4,
    pricePerPerson: 18500,
    maxGroupSize: 12,
    description:
      "Stay inside warm sandstone havelis, explore a living golden fort, and dine beneath starlit Thar Desert skies with folk music.",
    highlights: [
      "Guided walk through Jaisalmer Living Fort",
      "Luxury desert camp stay at Sam Sand Dunes",
      "Traditional Rajasthani cultural performance",
    ],
    image:
      "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 38,
  }),
  buildPackage({
    title: "Khajuraho & Orchha Timeless Trail",
    destination: "Orchha & Khajuraho",
    category: "Heritage",
    durationDays: 5,
    pricePerPerson: 19999,
    maxGroupSize: 10,
    description:
      "Uncover intricate medieval stone carvings, tranquil Betwa river cenotaphs, and quiet heritage palaces across Madhya Pradesh.",
    highlights: [
      "UNESCO Western Group of Temples tour",
      "Sunset photography at Orchha Chhatris",
      "Evening sound & light show at Khajuraho",
    ],
    image:
      "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 48,
  }),

  // =========================================================================
  // 3. HILL STATION (6 packages)
  // =========================================================================
  {
    title: "Himalayan Manali & Solang Retreat",
    destination: "Manali & Solang Valley",
    country: "India",
    category: "Hill Station",
    durationDays: 4,
    pricePerPerson: 14999,
    maxGroupSize: 12,
    description:
      "Breathe in crisp mountain air across pine valleys, riverside cafes, and panoramic snow peaks in Manali and Solang Valley.",
    highlights: ["Solang Valley adventure zone", "Old Manali cafe trail", "Hadimba Temple forest walk"],
    inclusions: ["3 nights mountain resort stay", "Breakfast and dinner", "Local sightseeing cab"],
    exclusions: ["Volvo/flight tickets", "Adventure activity fees"],
    itinerary: [
      {
        dayNumber: 1,
        title: "Arrival in Manali",
        description: "Check into your valley-view hotel and relax along Mall Road.",
      },
      {
        dayNumber: 2,
        title: "Local Sightseeing",
        description: "Visit Hadimba Temple, Vashisht Hot Springs, and Old Manali.",
      },
      {
        dayNumber: 3,
        title: "Solang Valley Excursion",
        description: "Full-day excursion for mountain panoramas and optional ropeway rides.",
      },
      {
        dayNumber: 4,
        title: "Departure",
        description: "Morning leisure followed by drop-off at Manali bus stand.",
      },
    ],
    images: [
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=85",
    ],
    availableDates: [futureDate(20), futureDate(45), futureDate(75)],
    isFeatured: true,
    isActive: true,
  },
  buildPackage({
    title: "Shimla & Kufri Colonial Charm",
    destination: "Shimla & Kufri",
    category: "Hill Station",
    durationDays: 4,
    pricePerPerson: 13999,
    maxGroupSize: 12,
    description:
      "Stroll along cedar-lined Ridge roads, ride the scenic toy train corridor, and wake up to sweeping Himalayan vistas from Kufri.",
    highlights: [
      "Heritage walk along The Ridge & Christ Church",
      "Day trip to Kufri snow viewpoints",
      "Evening leisure at Lakkar Bazaar",
    ],
    image:
      "https://images.unsplash.com/photo-1597074866923-dc0589150358?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 19,
  }),
  buildPackage({
    title: "Darjeeling Tea Hills & Tiger Hill",
    destination: "Darjeeling, West Bengal",
    category: "Hill Station",
    durationDays: 5,
    pricePerPerson: 17999,
    maxGroupSize: 10,
    description:
      "Watch first golden rays hit Kanchenjunga from Tiger Hill, tour heritage tea estates, and sip freshly brewed Darjeeling first flush.",
    highlights: [
      "Sunrise view of Kanchenjunga at Tiger Hill",
      "Joy ride on the Himalayan Railway loop",
      "Guided tour of a colonial tea estate",
    ],
    image:
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 26,
  }),
  buildPackage({
    title: "Ooty & Coonoor Misty Highlands",
    destination: "Ooty & Coonoor, Tamil Nadu",
    category: "Hill Station",
    durationDays: 4,
    pricePerPerson: 14499,
    maxGroupSize: 12,
    description:
      "Glide through Nilgiri eucalyptus slopes, manicured botanical gardens, and serene emerald lakes high in South India's Queen of Hills.",
    highlights: [
      "Toy train journey from Ooty to Coonoor",
      "Boating on Ooty Lake & Doddabetta Peak",
      "Sim's Park & Dolphin's Nose viewpoints",
    ],
    image:
      "https://images.unsplash.com/photo-1589136777351-fdc9c9cab193?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 31,
  }),
  buildPackage({
    title: "Nainital Lake District Serenity",
    destination: "Nainital & Bhimtal",
    category: "Hill Station",
    durationDays: 3,
    pricePerPerson: 11499,
    maxGroupSize: 12,
    description:
      "Spend crisp evenings boating on Naini Lake, walking Tibetan hill markets, and exploring quiet pine trails around Bhimtal.",
    highlights: [
      "Sunset boat ride on Naini Lake",
      "Cable car ride up to Snow View Point",
      "Peaceful excursion to Bhimtal & Sattal",
    ],
    image:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 17,
  }),
  buildPackage({
    title: "Gangtok & Tsomgo Alpine Escape",
    destination: "Gangtok, Sikkim",
    category: "Hill Station",
    durationDays: 5,
    pricePerPerson: 20499,
    maxGroupSize: 10,
    description:
      "Discover fluttering prayer flags, glacial lakes at 12,000 feet, and warm Sikkimese hospitality across vibrant Gangtok.",
    highlights: [
      "Day excursion to glacial Tsomgo Lake",
      "Visit Rumtek & Enchey monasteries",
      "Evening stroll on pedestrian MG Marg",
    ],
    image:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 39,
  }),

  // =========================================================================
  // 4. ADVENTURE (6 packages)
  // =========================================================================
  {
    title: "Leh-Ladakh High Passes Expedition",
    destination: "Leh, Nubra & Pangong",
    country: "India",
    category: "Adventure",
    durationDays: 7,
    pricePerPerson: 34999,
    maxGroupSize: 8,
    description:
      "Cross dramatic Himalayan mountain passes, camp near Pangong Lake's shifting blues, and explore ancient monasteries across Ladakh.",
    highlights: [
      "Khardung La mountain pass drive",
      "Overnight stay near Pangong Tso",
      "Hunder sand dunes in Nubra Valley",
    ],
    inclusions: ["6 nights hotels and camps", "Daily breakfast and dinner", "Inner line permits"],
    exclusions: ["Airfare to Leh", "Personal trekking gear and oxygen cans"],
    itinerary: [
      { dayNumber: 1, title: "Arrive in Leh", description: "Rest and acclimatize to high altitude." },
      { dayNumber: 2, title: "Monasteries & Leh Palace", description: "Visit Thiksey, Hemis, and Shanti Stupa." },
      { dayNumber: 3, title: "Leh to Nubra Valley", description: "Drive over Khardung La to Hunder." },
      { dayNumber: 4, title: "Diskit & Turtuk", description: "Explore Diskit Monastery and valley villages." },
      { dayNumber: 5, title: "Nubra to Pangong Lake", description: "Scenic Shyok route to Pangong Tso." },
      { dayNumber: 6, title: "Return to Leh", description: "Morning lake photography and drive via Chang La." },
      { dayNumber: 7, title: "Departure from Leh", description: "Morning airport transfer." },
    ],
    images: [
      "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=85",
    ],
    availableDates: [futureDate(40), futureDate(70)],
    isFeatured: true,
    isActive: true,
  },
  buildPackage({
    title: "Rishikesh Rafting & Riverside Camp",
    destination: "Rishikesh & Shivpuri",
    category: "Adventure",
    durationDays: 3,
    pricePerPerson: 9999,
    maxGroupSize: 12,
    description:
      "Tackle thrilling Ganga rapids, cliff jump under certified instructors, and unwind around starry riverside bonfires in Shivpuri.",
    highlights: [
      "16 km white-water rafting from Shivpuri",
      "Riverside camp stay with bonfire & music",
      "Evening Ganga Aarti at Triveni Ghat",
    ],
    image:
      "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 12,
  }),
  buildPackage({
    title: "Spiti Valley Cold Desert Drive",
    destination: "Kaza, Key & Chandratal",
    category: "Adventure",
    durationDays: 7,
    pricePerPerson: 31500,
    maxGroupSize: 8,
    description:
      "An epic overland expedition through cliffside monasteries, fossil villages, and moonlit camps beside high-altitude Chandratal Lake.",
    highlights: [
      "Overnight camp near Chandratal Lake",
      "Visit Key Monastery & Hikkim post office",
      "Drive across Kunzum & Rohtang corridors",
    ],
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 45,
  }),
  buildPackage({
    title: "Bir Billing Paragliding Escape",
    destination: "Bir & Billing, Himachal",
    category: "Adventure",
    durationDays: 3,
    pricePerPerson: 11999,
    maxGroupSize: 10,
    description:
      "Soar above Dhauladhar peaks from Asia's premier paragliding takeoff site, paired with peaceful Tibetan monasteries and sunset cafes.",
    highlights: [
      "Tandem paragliding flight with certified pilot",
      "Sunset landing views at Bir meadow",
      "Cycle trail to Sherab Ling Monastery",
    ],
    image:
      "https://images.unsplash.com/photo-1507034589631-9433cc6bc453?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 21,
  }),
  buildPackage({
    title: "Triund & Dharamkot Alpine Trek",
    destination: "McLeod Ganj & Triund",
    category: "Adventure",
    durationDays: 4,
    pricePerPerson: 13499,
    maxGroupSize: 10,
    description:
      "Hike oak and rhododendron ridges to sweeping Dhauladhar ridge camps at Triund, with recovery mornings in cozy Dharamkot cafes.",
    highlights: [
      "Guided summit trek to Triund ridge",
      "Starry night camping overlooking Kangra Valley",
      "Explore Bhagsu waterfall & Tibetan market",
    ],
    image:
      "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 27,
  }),
  buildPackage({
    title: "Zanskar River & Suru Valley Trail",
    destination: "Kargil & Zanskar",
    category: "Adventure",
    durationDays: 6,
    pricePerPerson: 33999,
    maxGroupSize: 8,
    description:
      "Venture off the tourist map into dramatic glacier valleys, turquoise rivers, and remote mountain monasteries of Zanskar.",
    highlights: [
      "Views of towering Nun-Kun massif",
      "Scenic drive past Drang-Drung Glacier",
      "Visit serene Karsha & Stongdey monasteries",
    ],
    image:
      "https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 50,
  }),

  // =========================================================================
  // 5. BEACH (6 packages)
  // =========================================================================
  {
    title: "Coastal Goa Slow Escape",
    destination: "North & South Goa",
    country: "India",
    category: "Beach",
    durationDays: 4,
    pricePerPerson: 13499,
    maxGroupSize: 14,
    description:
      "Blend golden sunsets on serene southern beaches with colorful Portuguese-era quarters, seafood cafes, and heritage forts in Goa.",
    highlights: ["Fontainhas heritage lane walk", "Chapora Fort sunset", "South Goa quiet beaches"],
    inclusions: ["3 nights boutique hotel stay", "Daily breakfast", "Airport transfers"],
    exclusions: ["Flights/trains", "Water sports and nightlife expenses"],
    itinerary: [
      { dayNumber: 1, title: "Arrival in Goa", description: "Check in and unwind at the beach." },
      { dayNumber: 2, title: "North Goa Forts & Coast", description: "Visit Aguada, Vagator, and Chapora Fort." },
      { dayNumber: 3, title: "Old Goa & South Beaches", description: "Heritage churches and calm evening at Palolem." },
      { dayNumber: 4, title: "Departure", description: "Morning café stop and transfer out." },
    ],
    images: [
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85",
    ],
    availableDates: [futureDate(15), futureDate(50), futureDate(80)],
    isFeatured: false,
    isActive: true,
  },
  buildPackage({
    title: "Gokarna Cliffs & Beach Hopping",
    destination: "Gokarna, Karnataka",
    category: "Beach",
    durationDays: 4,
    pricePerPerson: 12499,
    maxGroupSize: 12,
    description:
      "Trace dramatic coastal cliffs linking Om Beach, Kudle Beach, and Half Moon Cove with laid-back seaside stays and golden sunsets.",
    highlights: [
      "Guided coastal trek from Kudle to Paradise Beach",
      "Sunset kayaking near Om Beach",
      "Visit Mirjan Fort & local temple town",
    ],
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 23,
  }),
  buildPackage({
    title: "Varkala Cliffside Ocean Retreat",
    destination: "Varkala, Kerala",
    category: "Beach",
    durationDays: 4,
    pricePerPerson: 14999,
    maxGroupSize: 10,
    description:
      "Wake up to crashing Arabian Sea waves beneath striking red laterite cliffs, sunset cafes, and relaxing Ayurvedic wellness rituals.",
    highlights: [
      "Cliffside boutique stay overlooking the ocean",
      "Golden hour stroll along Papanasam Beach",
      "Mangrove kayaking at Kappil Backwaters",
    ],
    image:
      "https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 29,
  }),
  buildPackage({
    title: "Pondicherry French Coast Escape",
    destination: "Pondicherry & Auroville",
    category: "Beach",
    durationDays: 3,
    pricePerPerson: 11999,
    maxGroupSize: 12,
    description:
      "Cycle past pastel bougainvillea villas in White Town, sip artisan coffee by the promenade, and relax along tranquil Serenity Beach.",
    highlights: [
      "Guided heritage cycling in White Town",
      "Sunrise walk along Rock Beach promenade",
      "Day visit to Auroville & Paradise Beach",
    ],
    image:
      "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 18,
  }),
  buildPackage({
    title: "Kovalam & Poovar Golden Sands",
    destination: "Kovalam & Poovar, Kerala",
    category: "Beach",
    durationDays: 4,
    pricePerPerson: 16499,
    maxGroupSize: 10,
    description:
      "Relax beside iconic lighthouse bays, take serene estuary cruises to golden sandbars, and enjoy fresh coastal Kerala cuisine.",
    highlights: [
      "Sunset views from Kovalam Lighthouse Beach",
      "Estuary boat ride to Poovar Golden Sand Beach",
      "Optional traditional Ayurvedic spa session",
    ],
    image:
      "https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 36,
  }),
  buildPackage({
    title: "Lakshadweep Coral Lagoon Escape",
    destination: "Agatti & Bangaram Islands",
    category: "Beach",
    durationDays: 5,
    pricePerPerson: 38999,
    maxGroupSize: 8,
    description:
      "Step into untouched turquoise atolls, shimmering coral reefs, and powder-white sandbars far from city crowds.",
    highlights: [
      "Glass-bottom boat ride over coral gardens",
      "Lagoon snorkeling and paddleboarding",
      "Peaceful beachcombing on Bangaram Atoll",
    ],
    image:
      "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 52,
  }),

  // =========================================================================
  // 6. HONEYMOON (6 packages)
  // =========================================================================
  {
    title: "Andaman Turquoise Island Honeymoon",
    destination: "Port Blair & Havelock",
    country: "India",
    category: "Honeymoon",
    durationDays: 5,
    pricePerPerson: 29999,
    maxGroupSize: 6,
    description:
      "Escape to calm coral lagoons, white-sand shores at Radhanagar Beach, and private island ferry hops crafted for couples.",
    highlights: ["Radhanagar Beach sunset", "Ferry transfers to Havelock", "Candlelight beachside dinner"],
    inclusions: ["4 nights resort stays", "Daily breakfast", "Private ferry tickets"],
    exclusions: ["Flights to Port Blair", "Scuba diving and personal shopping"],
    itinerary: [
      { dayNumber: 1, title: "Arrive in Port Blair", description: "Visit Corbyn's Cove and Cellular Jail light show." },
      { dayNumber: 2, title: "Ferry to Havelock Island", description: "Relax by the turquoise shore of Radhanagar Beach." },
      { dayNumber: 3, title: "Elephant Beach Excursion", description: "Boat trip with coral reef views and leisure time." },
      { dayNumber: 4, title: "Return to Port Blair", description: "Evening shopping and sunset café." },
      { dayNumber: 5, title: "Departure", description: "Airport drop after breakfast." },
    ],
    images: [
      "https://images.unsplash.com/photo-1589394815804-964ed0be2eb5?auto=format&fit=crop&w=1200&q=85",
    ],
    availableDates: [futureDate(35), futureDate(65)],
    isFeatured: true,
    isActive: true,
  },
  buildPackage({
    title: "Udaipur Lake Palace Romance",
    destination: "Udaipur, Rajasthan",
    category: "Honeymoon",
    durationDays: 4,
    pricePerPerson: 26999,
    maxGroupSize: 4,
    description:
      "Savor sunset boat cruises on Lake Pichola, rooftop candlelight dining overlooking lit palaces, and serene boutique suite stays.",
    highlights: [
      "Private sunset boat ride on Lake Pichola",
      "Candlelight rooftop dinner facing City Palace",
      "Couple heritage stay in Old Udaipur",
    ],
    image:
      "https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 24,
  }),
  buildPackage({
    title: "Kashmir Srinagar & Gulmarg Bliss",
    destination: "Srinagar, Gulmarg & Pahalgam",
    category: "Honeymoon",
    durationDays: 6,
    pricePerPerson: 31999,
    maxGroupSize: 6,
    description:
      "Drift across mirror-calm Dal Lake in a carved wooden shikara, ride Gulmarg's gondola above snowfields, and stroll Lidder valleys.",
    highlights: [
      "Romantic sunset shikara ride on Dal Lake",
      "Luxury houseboat stay & Mughal Gardens",
      "Snow meadow views via Gulmarg Gondola",
    ],
    image:
      "https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 33,
  }),
  buildPackage({
    title: "Munnar Misty Villa Hideaway",
    destination: "Munnar & Marari, Kerala",
    category: "Honeymoon",
    durationDays: 5,
    pricePerPerson: 24999,
    maxGroupSize: 4,
    description:
      "Wake up to floating clouds over emerald tea slopes before unwinding in a private pool villa near quiet Marari Beach.",
    highlights: [
      "Private balcony villa overlooking tea hills",
      "Candlelight garden dinner & couple spa",
      "Sunset stroll on secluded Marari sands",
    ],
    image:
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 37,
  }),
  buildPackage({
    title: "South Goa Boutique Couples Escape",
    destination: "Palolem & Agonda, Goa",
    category: "Honeymoon",
    durationDays: 4,
    pricePerPerson: 21999,
    maxGroupSize: 4,
    description:
      "Trade noisy clubs for palm-fringed boutique cottages, private dolphin-spotting mornings, and slow dinners by candlelight.",
    highlights: [
      "Beachfront boutique cottage in Agonda",
      "Private sunrise boat ride to Butterfly Beach",
      "Curated sunset dining experience",
    ],
    image:
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 26,
  }),
  buildPackage({
    title: "Neil Island Secluded Luxury",
    destination: "Neil & Havelock Islands",
    category: "Honeymoon",
    durationDays: 5,
    pricePerPerson: 34499,
    maxGroupSize: 4,
    description:
      "Unplug on India's quietest emerald islands with natural coral bridges, crystal lagoons, and star-filled oceanfront evenings.",
    highlights: [
      "Private ferry transfers between serene islands",
      "Sunset at Laxmanpur Beach & Natural Bridge",
      "Luxury resort breakfast overlooking the lagoon",
    ],
    image:
      "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=1200&q=85",
    isFeatured: false,
    offset: 44,
  }),
];

const seedAdminFromEnv = async () => {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME?.trim() || "Disney Yatra Admin";

  if (!adminEmail || !adminPassword) {
    console.log(
      "Admin seeding skipped: set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env to create an initial admin user."
    );
    return null;
  }

  const existing = await User.findOne({ email: adminEmail });
  if (existing) {
    console.log("Admin user already exists — skipped (no duplicate created).");
    return existing;
  }

  const admin = await User.create({
    name: adminName,
    email: adminEmail,
    password: adminPassword,
    role: "admin",
  });
  console.log("Initial admin user created successfully.");
  return admin;
};

const runSeed = async () => {
  try {
    await connectDB();

    const adminUser = await seedAdminFromEnv();
    let inserted = 0;
    let skipped = 0;

    for (const pkg of SAMPLE_PACKAGES) {
      const slug = createSlug(pkg.title);
      const exists = await Package.exists({ slug });

      if (exists) {
        skipped += 1;
        continue;
      }

      await Package.create({
        ...pkg,
        slug,
        ...(adminUser && { createdBy: adminUser._id }),
      });
      inserted += 1;
    }

    console.log(
      `Seed complete: ${inserted} packages added, ${skipped} existing packages skipped (total catalog target: ${SAMPLE_PACKAGES.length}).`
    );
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

runSeed();
