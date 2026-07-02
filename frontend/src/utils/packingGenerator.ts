export interface PackingItem {
  name: string
  category: string
  essential: boolean
}

const ALWAYS_INCLUDE: PackingItem[] = [
  { name: "Passport / ID", category: "Documents", essential: true },
  { name: "Travel Insurance", category: "Documents", essential: true },
  { name: "Visa / Entry Documents", category: "Documents", essential: true },
  { name: "Flight Tickets / Boarding Passes", category: "Documents", essential: false },
  { name: "Hotel Confirmations", category: "Documents", essential: false },
  { name: "Phone Charger", category: "Electronics", essential: true },
  { name: "Power Bank", category: "Electronics", essential: true },
  { name: "Wallet", category: "Travel Essentials", essential: true },
  { name: "Medicines (First Aid Kit)", category: "Health & Safety", essential: true },
  { name: "Toiletries (Toothbrush, Soap, etc.)", category: "Health & Safety", essential: true },
  { name: "Hand Sanitizer", category: "Health & Safety", essential: false },
  { name: "Face Masks", category: "Health & Safety", essential: false },
  { name: "Reusable Water Bottle", category: "Travel Essentials", essential: false },
  { name: "Travel Adapter", category: "Electronics", essential: false },
  { name: "Snacks", category: "Travel Essentials", essential: false },
  { name: "Travel Pillow", category: "Travel Essentials", essential: false },
  { name: "Eye Mask & Earplugs", category: "Travel Essentials", essential: false },
  { name: "Notebook & Pen", category: "Documents", essential: false },
  { name: "Cash (Local Currency)", category: "Travel Essentials", essential: true },
  { name: "Debit / Credit Cards", category: "Travel Essentials", essential: true },
]

const BEACH_ITEMS: PackingItem[] = [
  { name: "Sunscreen (SPF 50+)", category: "Health & Safety", essential: true },
  { name: "Sunglasses", category: "Clothing", essential: true },
  { name: "Swimwear", category: "Clothing", essential: true },
  { name: "Beach Hat / Cap", category: "Clothing", essential: false },
  { name: "Flip-flops / Sandals", category: "Clothing", essential: false },
  { name: "Light Clothing (Cotton)", category: "Clothing", essential: true },
  { name: "Beach Towel", category: "Travel Essentials", essential: false },
  { name: "After-Sun Lotion", category: "Health & Safety", essential: false },
  { name: "Dry Bag", category: "Travel Essentials", essential: false },
]

const COLD_ITEMS: PackingItem[] = [
  { name: "Winter Jacket", category: "Clothing", essential: true },
  { name: "Sweater / Fleece", category: "Clothing", essential: true },
  { name: "Gloves", category: "Clothing", essential: true },
  { name: "Thermal Wear (Base Layer)", category: "Clothing", essential: true },
  { name: "Scarf", category: "Clothing", essential: true },
  { name: "Warm Socks (Wool)", category: "Clothing", essential: true },
  { name: "Winter Boots", category: "Clothing", essential: false },
  { name: "Earmuffs / Beanie", category: "Clothing", essential: false },
  { name: "Lip Balm", category: "Health & Safety", essential: false },
  { name: "Moisturizer", category: "Health & Safety", essential: false },
  { name: "Hand Warmers", category: "Health & Safety", essential: false },
]

const BUSINESS_ITEMS: PackingItem[] = [
  { name: "Formal Clothing (Suit / Blazer)", category: "Clothing", essential: true },
  { name: "Formal Shoes", category: "Clothing", essential: true },
  { name: "Laptop & Charger", category: "Electronics", essential: true },
  { name: "Business Cards", category: "Documents", essential: false },
  { name: "Professional Documents", category: "Documents", essential: true },
  { name: "Dress Shirts / Blouses", category: "Clothing", essential: true },
  { name: "Tie / Scarf (Formal)", category: "Clothing", essential: false },
  { name: "Laptop Bag / Briefcase", category: "Electronics", essential: false },
  { name: "Portable Wi-Fi / Hotspot", category: "Electronics", essential: false },
]

const ADVENTURE_ITEMS: PackingItem[] = [
  { name: "Hiking Shoes / Boots", category: "Clothing", essential: true },
  { name: "Backpack (Day Pack)", category: "Travel Essentials", essential: true },
  { name: "Quick-Dry Clothing", category: "Clothing", essential: true },
  { name: "Rain Jacket", category: "Clothing", essential: true },
  { name: "Flashlight / Headlamp", category: "Electronics", essential: false },
  { name: "Multi-tool / Swiss Army Knife", category: "Travel Essentials", essential: false },
  { name: "Insect Repellent", category: "Health & Safety", essential: true },
  { name: "Whistle", category: "Health & Safety", essential: false },
  { name: "First Aid Kit (Extended)", category: "Health & Safety", essential: true },
  { name: "Water Purification Tablets", category: "Health & Safety", essential: false },
  { name: "Portable Charger (Solar)", category: "Electronics", essential: false },
]

const CITY_ITEMS: PackingItem[] = [
  { name: "Comfortable Walking Shoes", category: "Clothing", essential: true },
  { name: "Casual Outfits", category: "Clothing", essential: true },
  { name: "Umbrella", category: "Travel Essentials", essential: false },
  { name: "Camera", category: "Electronics", essential: false },
  { name: "City Map / Guidebook", category: "Documents", essential: false },
  { name: "Reusable Shopping Bag", category: "Travel Essentials", essential: false },
  { name: "Comfortable Pants / Jeans", category: "Clothing", essential: true },
]

const CULTURAL_ITEMS: PackingItem[] = [
  { name: "Modest Clothing (for religious sites)", category: "Clothing", essential: true },
  { name: "Shawl / Scarf (for coverage)", category: "Clothing", essential: false },
  { name: "Comfortable Sandals", category: "Clothing", essential: false },
  { name: "Phrasebook / Translation App", category: "Documents", essential: false },
  { name: "Cultural Guidebook", category: "Documents", essential: false },
]

const TROPICAL_ITEMS: PackingItem[] = [
  { name: "Lightweight Clothing (Linen)", category: "Clothing", essential: true },
  { name: "Insect Repellent (Mosquito)", category: "Health & Safety", essential: true },
  { name: "Sun Hat", category: "Clothing", essential: false },
  { name: "Electrolyte Powders / Rehydration Salts", category: "Health & Safety", essential: false },
  { name: "Anti-malaria Medication", category: "Health & Safety", essential: false },
]

export function getSeason(dateStr: string): string {
  if (!dateStr) return "unknown"
  const month = new Date(dateStr).getMonth()
  if (month >= 2 && month <= 4) return "spring"
  if (month >= 5 && month <= 7) return "summer"
  if (month >= 8 && month <= 10) return "fall"
  return "winter"
}

export function getDestinationType(destination: string): string[] {
  const d = destination.toLowerCase()
  const types: string[] = []

  if (/beach|coast|sea|ocean|island|maldives|bali|hawaii|cancun|phuket|goa|miami|santorini/.test(d)) types.push("beach")
  if (/mountain|hike|trek|alps|himalaya|rocky|adventure|camping/.test(d)) types.push("adventure")
  if (/city|paris|london|new york|tokyo|dubai|singapore|berlin|rome|barcelona/.test(d)) types.push("city")
  if (/culture|temple|historical|kyoto|delhi|istanbul|cairo|prague|vienna/.test(d)) types.push("cultural")
  if (/tropical|jungle|rainforest|amazon|caribbean|costa rica|thailand|vietnam/.test(d)) types.push("tropical")

  if (types.length === 0) types.push("city")
  return types
}

export function getSeasonalItems(season: string): PackingItem[] {
  switch (season) {
    case "summer":
      return [
        { name: "Sunscreen", category: "Health & Safety", essential: true },
        { name: "Sunglasses", category: "Clothing", essential: true },
        { name: "Light Clothing (T-shirts, Shorts)", category: "Clothing", essential: true },
        { name: "Hat / Cap", category: "Clothing", essential: false },
        { name: "Sandals", category: "Clothing", essential: false },
      ]
    case "winter":
      return [
        { name: "Winter Jacket", category: "Clothing", essential: true },
        { name: "Gloves", category: "Clothing", essential: true },
        { name: "Warm Hat / Beanie", category: "Clothing", essential: false },
        { name: "Thermal Socks", category: "Clothing", essential: true },
        { name: "Lip Balm", category: "Health & Safety", essential: false },
      ]
    case "spring":
    case "fall":
      return [
        { name: "Light Jacket", category: "Clothing", essential: true },
        { name: "Layers (T-shirts + Sweater)", category: "Clothing", essential: true },
        { name: "Umbrella", category: "Travel Essentials", essential: false },
        { name: "Comfortable Jeans / Pants", category: "Clothing", essential: true },
      ]
    default:
      return []
  }
}

function addUnique(all: PackingItem[], additions: PackingItem[]) {
  const existing = new Set(all.map(i => i.name.toLowerCase()))
  for (const item of additions) {
    if (!existing.has(item.name.toLowerCase())) {
      all.push(item)
      existing.add(item.name.toLowerCase())
    }
  }
}

export function generatePackingItems(params: {
  destination: string
  start_date?: string
  end_date?: string
  travel_style?: string
  budget?: number
  interests?: string[]
}): { items: PackingItem[]; autoSelectNames: string[] } {
  const items: PackingItem[] = []

  // Always include essentials
  addUnique(items, ALWAYS_INCLUDE)

  // Season-based items
  const season = getSeason(params.start_date || "")
  addUnique(items, getSeasonalItems(season))

  // Destination-based items
  const destTypes = getDestinationType(params.destination)
  for (const type of destTypes) {
    switch (type) {
      case "beach":
        addUnique(items, BEACH_ITEMS)
        break
      case "adventure":
        addUnique(items, ADVENTURE_ITEMS)
        addUnique(items, COLD_ITEMS)
        break
      case "city":
        addUnique(items, CITY_ITEMS)
        break
      case "cultural":
        addUnique(items, CULTURAL_ITEMS)
        addUnique(items, CITY_ITEMS)
        break
      case "tropical":
        addUnique(items, TROPICAL_ITEMS)
        addUnique(items, BEACH_ITEMS)
        break
    }
  }

  // Travel style items
  const style = (params.travel_style || "").toLowerCase()
  if (style.includes("business")) addUnique(items, BUSINESS_ITEMS)
  if (style.includes("adventure") || style.includes("backpacking")) addUnique(items, ADVENTURE_ITEMS)
  if (style.includes("luxury")) {
    addUnique(items, [
      { name: "Formal Evening Wear", category: "Clothing", essential: false },
      { name: "Jewelry / Accessories", category: "Travel Essentials", essential: false },
      { name: "Designer Bag", category: "Travel Essentials", essential: false },
    ])
  }

  // Interest-based items
  const interests = params.interests || []
  const interestStr = interests.join(" ").toLowerCase()
  if (interestStr.includes("hiking") || interestStr.includes("trekking") || interestStr.includes("nature")) {
    addUnique(items, ADVENTURE_ITEMS)
  }
  if (interestStr.includes("beach") || interestStr.includes("swimming") || interestStr.includes("water")) {
    addUnique(items, BEACH_ITEMS)
  }
  if (interestStr.includes("culture") || interestStr.includes("history") || interestStr.includes("museum")) {
    addUnique(items, CULTURAL_ITEMS)
  }
  if (interestStr.includes("shopping")) {
    addUnique(items, [
      { name: "Empty Bag / Extra Luggage", category: "Travel Essentials", essential: false },
      { name: "Comfortable Shoes for Walking", category: "Clothing", essential: true },
    ])
  }
  if (interestStr.includes("photography")) {
    addUnique(items, [
      { name: "Camera", category: "Electronics", essential: false },
      { name: "Extra Memory Cards", category: "Electronics", essential: false },
      { name: "Camera Charger / Batteries", category: "Electronics", essential: false },
      { name: "Tripod", category: "Electronics", essential: false },
    ])
  }

  // Duration-based items
  const duration = params.start_date && params.end_date
    ? Math.max(1, Math.round((new Date(params.end_date).getTime() - new Date(params.start_date).getTime()) / (1000 * 60 * 60 * 24)) + 1)
    : 0
  if (duration > 7) {
    addUnique(items, [
      { name: "Laundry Bag", category: "Travel Essentials", essential: false },
      { name: "Extra Clothing Sets", category: "Clothing", essential: true },
      { name: "Travel-size Detergent", category: "Health & Safety", essential: false },
    ])
  }
  if (duration > 14) {
    addUnique(items, [
      { name: "Portable Clothesline", category: "Travel Essentials", essential: false },
    ])
  }

  // Auto-select: all essential items + items relevant to destination/season/style
  const autoSelectNames = items.filter(i => i.essential).map(i => i.name)

  return { items, autoSelectNames }
}
