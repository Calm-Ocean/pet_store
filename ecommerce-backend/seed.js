require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Pet = require("./models/pet");
const Product = require("./models/Product");
const Testimonial = require("./models/Testimonial");
const User = require("./models/User");
const Blog = require("./models/Blog");

const BASE_URL = `http://localhost:${process.env.PORT || 3000}`;

const ensureSeedImages = () => {
  const seedDir = path.join(__dirname, process.env.UPLOAD_DIR || "uploads", "seed");
  fs.mkdirSync(seedDir, { recursive: true });

  const svgs = {
    "persian-cat.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#dbeafe"/><stop offset="100%" stop-color="#93c5fd"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><circle cx="200" cy="175" r="78" fill="#f8fafc"/><polygon points="135,120 155,62 185,110" fill="#f8fafc"/><polygon points="265,120 245,62 215,110" fill="#f8fafc"/><polygon points="145,112 158,76 177,108" fill="#bfdbfe"/><polygon points="255,112 242,76 223,108" fill="#bfdbfe"/><circle cx="174" cy="162" r="10" fill="#1e3a8a"/><circle cx="226" cy="162" r="10" fill="#1e3a8a"/><circle cx="177" cy="159" r="3" fill="#fff"/><circle cx="229" cy="159" r="3" fill="#fff"/><polygon points="193,180 207,180 200,190" fill="#60a5fa"/><path d="M185 198 Q200 212 215 198" stroke="#1e40af" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
    "siamese-cat.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#7dd3fc"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><ellipse cx="200" cy="176" rx="70" ry="74" fill="#fef3c7"/><polygon points="140,124 148,58 184,108" fill="#1e293b"/><polygon points="260,124 252,58 216,108" fill="#1e293b"/><ellipse cx="200" cy="178" rx="44" ry="38" fill="#334155"/><circle cx="178" cy="165" r="10" fill="#38bdf8"/><circle cx="222" cy="165" r="10" fill="#38bdf8"/><circle cx="180" cy="162" r="3" fill="#fff"/><circle cx="224" cy="162" r="3" fill="#fff"/><polygon points="194,182 206,182 200,190" fill="#93c5fd"/></svg>`,
    "golden-retriever.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eff6ff"/><stop offset="100%" stop-color="#60a5fa"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><ellipse cx="130" cy="165" rx="28" ry="60" fill="#d97706"/><ellipse cx="270" cy="165" rx="28" ry="60" fill="#d97706"/><circle cx="200" cy="162" r="72" fill="#fbbf24"/><circle cx="174" cy="150" r="9" fill="#1e293b"/><circle cx="226" cy="150" r="9" fill="#1e293b"/><ellipse cx="200" cy="178" rx="16" ry="11" fill="#1e293b"/><path d="M180 198 Q200 218 220 198" stroke="#1e293b" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
    "beagle-pup.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#dbeafe"/><stop offset="100%" stop-color="#3b82f6"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><ellipse cx="128" cy="170" rx="30" ry="62" fill="#78350f"/><ellipse cx="272" cy="170" rx="30" ry="62" fill="#78350f"/><circle cx="200" cy="162" r="70" fill="#f8fafc"/><path d="M142 125 Q200 92 258 125 Q245 162 200 155 Q155 162 142 125Z" fill="#b45309"/><circle cx="174" cy="152" r="9" fill="#0f172a"/><circle cx="226" cy="152" r="9" fill="#0f172a"/><ellipse cx="200" cy="176" rx="14" ry="10" fill="#0f172a"/></svg>`,
    "cat-food.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eff6ff"/><stop offset="100%" stop-color="#93c5fd"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><rect x="125" y="60" width="150" height="190" rx="18" fill="#1d4ed8"/><rect x="140" y="95" width="120" height="90" rx="12" fill="#eff6ff"/><circle cx="200" cy="135" r="24" fill="#3b82f6"/><text x="200" y="143" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="16" font-weight="bold">SALMON</text><text x="200" y="218" text-anchor="middle" fill="#dbeafe" font-family="sans-serif" font-size="18" font-weight="bold">PAWS STORE</text></svg>`,
    "pet-bed.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><ellipse cx="200" cy="175" rx="125" ry="68" fill="#1e40af"/><ellipse cx="200" cy="170" rx="95" ry="46" fill="#60a5fa"/><ellipse cx="200" cy="174" rx="72" ry="30" fill="#dbeafe"/></svg>`,
    "grooming-kit.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#dbeafe"/><stop offset="100%" stop-color="#60a5fa"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><rect x="115" y="95" width="60" height="135" rx="16" fill="#1d4ed8"/><rect x="128" y="72" width="34" height="26" rx="6" fill="#0f172a"/><ellipse cx="250" cy="145" rx="45" ry="52" fill="#2563eb"/><rect x="241" y="192" width="18" height="48" rx="8" fill="#1e3a8a"/></svg>`,
    "dog-kibble.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#dbeafe"/><stop offset="100%" stop-color="#3b82f6"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><rect x="118" y="55" width="164" height="196" rx="20" fill="#1e3a8a"/><rect x="136" y="88" width="128" height="92" rx="12" fill="#eff6ff"/><text x="200" y="132" text-anchor="middle" fill="#1d4ed8" font-family="sans-serif" font-size="18" font-weight="bold">PUPPY</text><text x="200" y="156" text-anchor="middle" fill="#0ea5e9" font-family="sans-serif" font-size="14" font-weight="bold">CHICKEN &amp; OATS</text><text x="200" y="220" text-anchor="middle" fill="#bfdbfe" font-family="sans-serif" font-size="15" font-weight="bold">PAWS STORE</text></svg>`,
    "treats.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#60a5fa"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><rect x="130" y="75" width="140" height="160" rx="22" fill="#2563eb"/><rect x="148" y="55" width="104" height="28" rx="8" fill="#0f172a"/><circle cx="200" cy="148" r="34" fill="#dbeafe"/><text x="200" y="154" text-anchor="middle" fill="#1e3a8a" font-family="sans-serif" font-size="16" font-weight="bold">TREATS</text></svg>`,
    "wet-food.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eff6ff"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><ellipse cx="200" cy="105" rx="82" ry="22" fill="#93c5fd"/><rect x="118" y="105" width="164" height="115" fill="#1d4ed8"/><ellipse cx="200" cy="220" rx="82" ry="22" fill="#1e3a8a"/><text x="200" y="166" text-anchor="middle" fill="#eff6ff" font-family="sans-serif" font-size="18" font-weight="bold">TUNA BROTH</text></svg>`,
    "harness.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#dbeafe"/><stop offset="100%" stop-color="#60a5fa"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><circle cx="200" cy="150" r="68" fill="none" stroke="#1e3a8a" stroke-width="20"/><circle cx="200" cy="150" r="68" fill="none" stroke="#38bdf8" stroke-width="6"/><rect x="184" y="68" width="32" height="22" rx="6" fill="#0f172a"/><path d="M200 218 L200 258" stroke="#1d4ed8" stroke-width="10" stroke-linecap="round"/></svg>`,
    "water-fountain.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#0ea5e9"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><rect x="110" y="135" width="180" height="95" rx="22" fill="#1e3a8a"/><ellipse cx="200" cy="135" rx="90" ry="20" fill="#bfdbfe"/><path d="M200 135 Q200 72 225 98" stroke="#eff6ff" stroke-width="8" fill="none" stroke-linecap="round"/></svg>`,
    "carrier.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eff6ff"/><stop offset="100%" stop-color="#60a5fa"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><rect x="95" y="95" width="210" height="135" rx="24" fill="#1d4ed8"/><rect x="145" y="120" width="110" height="80" rx="14" fill="#dbeafe"/><path d="M165 95 L165 72 L235 72 L235 95" stroke="#0f172a" stroke-width="10" fill="none" stroke-linecap="round"/></svg>`,
    "ear-drops.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#dbeafe"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><rect x="160" y="105" width="80" height="130" rx="18" fill="#1e40af"/><polygon points="184,105 216,105 204,58 196,58" fill="#93c5fd"/><rect x="172" y="140" width="56" height="58" rx="8" fill="#eff6ff"/><text x="200" y="174" text-anchor="middle" fill="#1d4ed8" font-family="sans-serif" font-size="14" font-weight="bold">EAR CARE</text></svg>`,
    "joint-chews.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#3b82f6"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><rect x="125" y="82" width="150" height="150" rx="20" fill="#1d4ed8"/><rect x="142" y="62" width="116" height="24" rx="8" fill="#0f172a"/><rect x="142" y="120" width="116" height="72" rx="10" fill="#eff6ff"/><text x="200" y="162" text-anchor="middle" fill="#1e3a8a" font-family="sans-serif" font-size="15" font-weight="bold">JOINT +</text></svg>`,
    "tick-spray.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eff6ff"/><stop offset="100%" stop-color="#60a5fa"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><rect x="155" y="105" width="90" height="135" rx="20" fill="#1e3a8a"/><rect x="182" y="72" width="36" height="33" rx="6" fill="#0ea5e9"/><path d="M182 82 L145 82" stroke="#0f172a" stroke-width="10" stroke-linecap="round"/><text x="200" y="176" text-anchor="middle" fill="#dbeafe" font-family="sans-serif" font-size="15" font-weight="bold">SHIELD</text></svg>`,
    "avatar-1.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="100" fill="#1d4ed8"/><circle cx="100" cy="78" r="34" fill="#dbeafe"/><path d="M44 172 C44 134 156 134 156 172" fill="#93c5fd"/></svg>`,
  };

  for (const [name, content] of Object.entries(svgs)) {
    fs.writeFileSync(path.join(seedDir, name), content, "utf8");
  }
};

const seedDatabase = async () => {
  ensureSeedImages();
  await mongoose.connect(process.env.DB_URI);

  const petCount = await Pet.countDocuments();
  if (petCount === 0) {
    await Pet.insertMany([
      {
        breed: "Royal Persian Cat",
        category: "Cats",
        description:
          "Affectionate, calm indoor Persian kitten with silky snow-white coat and bright sapphire eyes.",
        image: `${BASE_URL}/uploads/seed/persian-cat.svg`,
        images: [`${BASE_URL}/uploads/seed/persian-cat.svg`],
        color: "Snow White",
        bodyType: "Fluffy Medium",
        height: "10 inches",
        weight: "4.2 kg",
        distinctFeature: "Long plush double coat & calm demeanor",
        vaccinations: "Up to date (FVRCP & Rabies)",
        temperament: "Gentle, affectionate, quiet",
        food: "Royal Canin Persian Kitten",
        funfact: "Loves lounging near sunny windowsills and chasing feather wands.",
        toys: "Feather wand, plush mouse",
        price: 18500,
        originalPrice: 22000,
        discount: 16,
        offers: "Free starter grooming kit included",
        sizes: "3 Months",
        gender: "Female",
      },
      {
        breed: "Blue-Point Siamese",
        category: "Cats",
        description:
          "Playful, vocal, and deeply loyal Siamese kitten with striking ice-blue eyes and sleek coat.",
        image: `${BASE_URL}/uploads/seed/siamese-cat.svg`,
        images: [`${BASE_URL}/uploads/seed/siamese-cat.svg`],
        color: "Cream & Slate",
        bodyType: "Sleek & Athletic",
        height: "9.5 inches",
        weight: "3.5 kg",
        distinctFeature: "Vibrant ice-blue almond eyes",
        vaccinations: "Fully vaccinated",
        temperament: "Curious, social, intelligent",
        food: "Grain-free Salmon & Rice",
        funfact: "Responds to its name and loves interactive puzzle feeders.",
        toys: "Laser pointer, crinkle tunnel",
        price: 16000,
        originalPrice: 19000,
        discount: 15,
        offers: "10% off first vet checkup",
        sizes: "4 Months",
        gender: "Male",
      },
      {
        breed: "Golden Retriever Pup",
        category: "Dogs",
        description:
          "Friendly family-ready Golden Retriever puppy raised with early socialization and obedience basics.",
        image: `${BASE_URL}/uploads/seed/golden-retriever.svg`,
        images: [`${BASE_URL}/uploads/seed/golden-retriever.svg`],
        color: "Warm Golden",
        bodyType: "Sturdy & Energetic",
        height: "15 inches",
        weight: "8.5 kg",
        distinctFeature: "Soft wavy coat and gentle mouth",
        vaccinations: "DHPPiL + Dewormed",
        temperament: "Playful, loyal, kid-friendly",
        food: "Puppy Growth Chicken & Oats",
        funfact: "Already knows sit, paw, and loves fetching blue tennis balls.",
        toys: "Rope tug, squeaky ball",
        price: 24000,
        originalPrice: 28000,
        discount: 14,
        offers: "Free 2kg puppy starter pack",
        sizes: "10 Weeks",
        gender: "Male",
      },
      {
        breed: "Tricolor Beagle",
        category: "Dogs",
        description:
          "Cheerful, compact Beagle puppy with expressive eyes and great energy for apartments or homes.",
        image: `${BASE_URL}/uploads/seed/beagle-pup.svg`,
        images: [`${BASE_URL}/uploads/seed/beagle-pup.svg`],
        color: "Tricolor",
        bodyType: "Compact Muscular",
        height: "12 inches",
        weight: "6.0 kg",
        distinctFeature: "Velvety floppy ears",
        vaccinations: "Core puppy shots complete",
        temperament: "Merry, curious, affectionate",
        food: "Small Breed Balanced Kibble",
        funfact: "Has an extraordinary nose for hidden treat puzzles.",
        toys: "Treat dispenser ball",
        price: 19500,
        originalPrice: 23000,
        discount: 15,
        offers: "Free adjustable blue harness",
        sizes: "3 Months",
        gender: "Female",
      },
    ]);
  }

  const sampleProducts = [
    // Pet Food (4)
    {
      name: "Ocean Salmon Cat & Kitten Feast",
      category: "Pet Food",
      description:
        "High-protein wild salmon formula enriched with Omega-3 & taurine for glossy coats and immunity.",
      image: `${BASE_URL}/uploads/seed/cat-food.svg`,
      images: [`${BASE_URL}/uploads/seed/cat-food.svg`],
      shippingCharges: 49,
      height: 32,
      weight: 3,
      Feature: "Grain-free, Omega-3 rich",
      Benefits: "Supports shiny coat and digestive health",
      price: 1299,
      originalPrice: 1599,
      discount: 19,
      offers: "5% off on UPI",
      sizes: "3 kg Pack",
    },
    {
      name: "Puppy Growth Chicken & Oats Kibble",
      category: "Pet Food",
      description:
        "Balanced DHA-enriched puppy kibble crafted with real chicken, whole oats, and prebiotics.",
      image: `${BASE_URL}/uploads/seed/dog-kibble.svg`,
      images: [`${BASE_URL}/uploads/seed/dog-kibble.svg`],
      shippingCharges: 0,
      height: 36,
      weight: 4,
      Feature: "DHA + Calcium enriched",
      Benefits: "Supports brain growth & strong bones",
      price: 1499,
      originalPrice: 1850,
      discount: 19,
      offers: "Free Shipping",
      sizes: "4 kg Bag",
    },
    {
      name: "Freeze-Dried Anchovy Training Treats",
      category: "Pet Food",
      description:
        "Single-ingredient crunchy ocean treats ideal for rewarding cats and puppies during training.",
      image: `${BASE_URL}/uploads/seed/treats.svg`,
      images: [`${BASE_URL}/uploads/seed/treats.svg`],
      shippingCharges: 35,
      height: 18,
      weight: 0.25,
      Feature: "100% real fish, zero fillers",
      Benefits: "High-value low-calorie reward",
      price: 449,
      originalPrice: 550,
      discount: 18,
      offers: "Buy 2 save 10%",
      sizes: "250 g Jar",
    },
    {
      name: "Velvet Tuna & Pumpkin Wet Pouches",
      category: "Pet Food",
      description:
        "Hydrating gourmet tuna flakes simmered in soothing pumpkin broth for picky eaters.",
      image: `${BASE_URL}/uploads/seed/wet-food.svg`,
      images: [`${BASE_URL}/uploads/seed/wet-food.svg`],
      shippingCharges: 40,
      height: 14,
      weight: 1.0,
      Feature: "Rich hydration & gentle fiber",
      Benefits: "Aids digestion and urinary wellness",
      price: 699,
      originalPrice: 840,
      discount: 17,
      offers: "Pack of 12 value box",
      sizes: "12 x 85 g",
    },
    // Accessories (4)
    {
      name: "CloudSoft Orthopedic Pet Bed",
      category: "Accessories",
      description:
        "Ultra-soft memory foam bolster bed in deep sapphire and sky blue washable microfiber.",
      image: `${BASE_URL}/uploads/seed/pet-bed.svg`,
      images: [`${BASE_URL}/uploads/seed/pet-bed.svg`],
      shippingCharges: 0,
      height: 18,
      weight: 2.1,
      Feature: "Machine washable cover",
      Benefits: "Joint support for restful sleep",
      price: 2199,
      originalPrice: 2799,
      discount: 21,
      offers: "Free Shipping",
      sizes: "Medium / Large",
    },
    {
      name: "No-Pull Reflective Walk Harness",
      category: "Accessories",
      description:
        "Breathable padded mesh step-in harness with dual D-rings and night-safe reflective trim.",
      image: `${BASE_URL}/uploads/seed/harness.svg`,
      images: [`${BASE_URL}/uploads/seed/harness.svg`],
      shippingCharges: 40,
      height: 6,
      weight: 0.35,
      Feature: "360° reflective stitching",
      Benefits: "Even chest pressure without neck strain",
      price: 799,
      originalPrice: 999,
      discount: 20,
      offers: "Matching leash 15% off",
      sizes: "Adjustable S / M / L",
    },
    {
      name: "AquaStream Quiet Pet Water Fountain",
      category: "Accessories",
      description:
        "Whisper-quiet 2.5L circulating water dispenser with triple-layer activated carbon filtration.",
      image: `${BASE_URL}/uploads/seed/water-fountain.svg`,
      images: [`${BASE_URL}/uploads/seed/water-fountain.svg`],
      shippingCharges: 0,
      height: 16,
      weight: 1.2,
      Feature: "3-stage carbon filter",
      Benefits: "Encourages daily hydration",
      price: 1799,
      originalPrice: 2299,
      discount: 22,
      offers: "Includes 2 extra filters",
      sizes: "2.5 Liters",
    },
    {
      name: "AeroVent Hard-Shell Travel Carrier",
      category: "Accessories",
      description:
        "Airline-friendly ventilated pet carrier with quick-lock latch and soft fleece travel pad.",
      image: `${BASE_URL}/uploads/seed/carrier.svg`,
      images: [`${BASE_URL}/uploads/seed/carrier.svg`],
      shippingCharges: 0,
      height: 34,
      weight: 2.4,
      Feature: "360° airflow vents",
      Benefits: "Stress-free vet & road trips",
      price: 2499,
      originalPrice: 3100,
      discount: 19,
      offers: "Free Shipping",
      sizes: "Up to 10 kg",
    },
    // Medicines & Care (4)
    {
      name: "AquaCare Gentle Grooming Kit",
      category: "Medicines & Care",
      description:
        "Oatmeal & aloe soothing shampoo paired with a gentle deshedding brush for cats and dogs.",
      image: `${BASE_URL}/uploads/seed/grooming-kit.svg`,
      images: [`${BASE_URL}/uploads/seed/grooming-kit.svg`],
      shippingCharges: 40,
      height: 22,
      weight: 0.8,
      Feature: "pH-balanced, paraben-free",
      Benefits: "Reduces shedding & calms sensitive skin",
      price: 899,
      originalPrice: 1150,
      discount: 22,
      offers: "Buy 2 save 10%",
      sizes: "500 ml + Brush",
    },
    {
      name: "PureEar Soothing Herbal Cleanser",
      category: "Medicines & Care",
      description:
        "Alcohol-free chamomile and witch-hazel ear drops that gently dissolve wax and odor.",
      image: `${BASE_URL}/uploads/seed/ear-drops.svg`,
      images: [`${BASE_URL}/uploads/seed/ear-drops.svg`],
      shippingCharges: 30,
      height: 14,
      weight: 0.2,
      Feature: "Sting-free botanical formula",
      Benefits: "Keeps floppy & upright ears clean",
      price: 399,
      originalPrice: 499,
      discount: 20,
      offers: "Vet recommended",
      sizes: "120 ml Dropper",
    },
    {
      name: "FlexiPaws Hip & Joint Soft Chews",
      category: "Medicines & Care",
      description:
        "Glucosamine, chondroitin, and MSM daily chews formulated for active dogs and senior cats.",
      image: `${BASE_URL}/uploads/seed/joint-chews.svg`,
      images: [`${BASE_URL}/uploads/seed/joint-chews.svg`],
      shippingCharges: 40,
      height: 12,
      weight: 0.3,
      Feature: "Glucosamine + Turmeric",
      Benefits: "Supports cartilage & comfortable mobility",
      price: 949,
      originalPrice: 1199,
      discount: 21,
      offers: "60-day supply",
      sizes: "60 Soft Chews",
    },
    {
      name: "NeemShield Natural Tick & Flea Spray",
      category: "Medicines & Care",
      description:
        "Lemongrass, cedarwood, and cold-pressed neem mist safe for routine coat & bedding protection.",
      image: `${BASE_URL}/uploads/seed/tick-spray.svg`,
      images: [`${BASE_URL}/uploads/seed/tick-spray.svg`],
      shippingCharges: 35,
      height: 20,
      weight: 0.35,
      Feature: "Plant-based, non-sticky mist",
      Benefits: "Repels ticks, fleas, and mosquitoes",
      price: 549,
      originalPrice: 699,
      discount: 21,
      offers: "Safe for puppies & kittens 12w+",
      sizes: "250 ml Spray",
    },
  ];

  for (const item of sampleProducts) {
    await Product.updateOne(
      { name: item.name },
      { $setOnInsert: item },
      { upsert: true }
    );
  }

  const testimonialCount = await Testimonial.countDocuments();
  if (testimonialCount === 0) {
    await Testimonial.insertMany([
      {
        name: "Aarav Mehta",
        content:
          "Adopted our Royal Persian kitten here. The health records were complete and the delivery team was so gentle!",
        image: `${BASE_URL}/uploads/seed/avatar-1.svg`,
        author: "Aarav Mehta • Mumbai",
        rating: "5",
      },
      {
        name: "Priya Nair",
        content:
          "The CloudSoft orthopedic bed and salmon kibble arrived in two days. Our Golden Retriever refuses to sleep anywhere else.",
        image: `${BASE_URL}/uploads/seed/avatar-1.svg`,
        author: "Priya Nair • Bengaluru",
        rating: "5",
      },
    ]);
  }

  const adminEmail = "admin@pawsstore.local";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      firebaseUID: "local_admin_pawsstore",
      name: "Store Admin",
      email: adminEmail,
      passwordHash: await bcrypt.hash("admin123", 10),
      phone: 9876543210,
      bio: "Paws Store Administrator",
      petName: "Cobalt",
      petType: "Persian Cat",
      petAge: 2,
      role: "admin",
    });
  }

  const blogCount = await Blog.countDocuments();
  if (blogCount === 0) {
    await Blog.insertMany([
      {
        title: "First 7 Days With Your New Kitten: Calm Home Checklist",
        category: "Adoption Guide",
        excerpt:
          "How to set up a quiet sanctuary room, transition kibble gently, and build trust in week one.",
        content:
          "Bringing home a Persian or Siamese kitten is exciting, but new scents and spaces can feel overwhelming at first. Start with a single cozy room equipped with a litter box, shallow ceramic water bowl, and a soft bed away from loud appliances.\n\nKeep their current diet steady for the first 5 days before gradually mixing in new protein formulas. Short, predictable play sessions with a feather wand twice daily help burn energy and build lifelong confidence.",
        author: "Dr. Meera Kulkarni",
        readTime: "4 min read",
        image: `${BASE_URL}/uploads/seed/persian-cat.svg`,
      },
      {
        title: "Omega-3 & Hydration: Keeping Coats Silky Year-Round",
        category: "Nutrition",
        excerpt:
          "Why marine salmon oils, balanced hydration, and pH-safe grooming work together for skin health.",
        content:
          "A dull coat or flaky skin often starts in the food bowl. Wild salmon formulas rich in EPA and DHA fatty acids nourish hair follicles from within while supporting joint flexibility.\n\nPair omega-rich meals with weekly gentle brushing using a wide-tooth deshedding tool and an oatmeal-aloe wash once every 3–4 weeks to protect natural skin oils.",
        author: "Paws Nutrition Desk",
        readTime: "3 min read",
        image: `${BASE_URL}/uploads/seed/cat-food.svg`,
      },
      {
        title: "Socializing Golden & Beagle Puppies Without Stress",
        category: "Training",
        excerpt:
          "Positive-reinforcement routines for leash manners, crate comfort, and friendly greetings.",
        content:
          "Early puppyhood between 8 and 16 weeks is the golden window for gentle exposure to new sounds, textures, and friendly people. Keep sessions brief—five minutes of calm reward-based practice beats an hour of repetition.\n\nAlways reward quiet four-paws-on-the-floor greetings and pair new experiences with high-value treats and reassuring praise.",
        author: "Rohan Verma • Canine Trainer",
        readTime: "5 min read",
        image: `${BASE_URL}/uploads/seed/golden-retriever.svg`,
      },
    ]);
  }

  console.log("Seed completed successfully.");
  await mongoose.disconnect();
};

seedDatabase().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
