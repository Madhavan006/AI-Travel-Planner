from datetime import date, datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import hash_password
from app.models.user import User
from app.models.trip import Trip
from app.models.itinerary import Itinerary
from app.models.expense import Expense
from app.models.packing_list import PackingList
from app.models.chat_history import ChatHistory
from app.models.place import Place


async def seed_demo_user(db: AsyncSession):
    result = await db.execute(select(User).where(User.email == "demo@travelplanner.app"))
    user = result.scalar_one_or_none()
    if user:
        return user

    user = User(
        email="demo@travelplanner.app",
        name="Demo Traveler",
        password_hash=hash_password("Demo@2024#Travel"),
        is_admin=True,
    )
    db.add(user)
    await db.flush()

    # Trips
    trips_data = [
        Trip(
            user_id=user.id,
            destination="Paris, France",
            start_date=date(2026, 8, 15),
            end_date=date(2026, 8, 22),
            budget=2500,
            interests=["Culture", "Food", "History", "Arts"],
            travel_style="comfort",
            status="planning",
        ),
        Trip(
            user_id=user.id,
            destination="Tokyo, Japan",
            start_date=date(2026, 9, 10),
            end_date=date(2026, 9, 20),
            budget=3500,
            interests=["Food", "Culture", "Technology", "Nature"],
            travel_style="comfort",
            status="planning",
        ),
        Trip(
            user_id=user.id,
            destination="Bali, Indonesia",
            start_date=date(2026, 5, 1),
            end_date=date(2026, 5, 8),
            budget=1500,
            interests=["Nature", "Relaxation", "Adventure", "Culture"],
            travel_style="backpacker",
            status="completed",
        ),
    ]
    for t in trips_data:
        db.add(t)
    await db.flush()

    paris, tokyo, bali = trips_data

    # Itineraries for Paris
    paris_itin = [
        Itinerary(
            trip_id=paris.id, user_id=user.id, day_number=1,
            date=date(2026, 8, 15),
            activities=[
                {"time": "09:00", "title": "Arrive at Charles de Gaulle Airport", "type": "transport", "cost": 0},
                {"time": "12:00", "title": "Check into hotel (Le Marais)", "type": "accommodation", "cost": 150},
                {"time": "14:00", "title": "Lunch at a local bistro", "type": "food", "cost": 25},
                {"time": "16:00", "title": "Walk along the Seine River", "type": "attraction", "cost": 0},
                {"time": "19:00", "title": "Dinner near Eiffel Tower", "type": "food", "cost": 40},
                {"time": "21:00", "title": "Eiffel Tower night view", "type": "attraction", "cost": 0},
            ],
            estimated_cost=215,
            transport_mode="walking",
        ),
        Itinerary(
            trip_id=paris.id, user_id=user.id, day_number=2,
            date=date(2026, 8, 16),
            activities=[
                {"time": "08:00", "title": "Breakfast at café", "type": "food", "cost": 12},
                {"time": "09:30", "title": "Visit the Louvre Museum", "type": "attraction", "cost": 17},
                {"time": "12:30", "title": "Lunch in Tuileries Garden", "type": "food", "cost": 20},
                {"time": "14:00", "title": "Explore Musée d'Orsay", "type": "attraction", "cost": 16},
                {"time": "18:00", "title": "Dinner in Saint-Germain", "type": "food", "cost": 35},
                {"time": "20:00", "title": "Evening river cruise", "type": "entertainment", "cost": 25},
            ],
            estimated_cost=125,
            transport_mode="public_transport",
        ),
        Itinerary(
            trip_id=paris.id, user_id=user.id, day_number=3,
            date=date(2026, 8, 17),
            activities=[
                {"time": "08:30", "title": "Visit Montmartre & Sacré-Cœur", "type": "attraction", "cost": 0},
                {"time": "11:00", "title": "Explore Place du Tertre artists", "type": "culture", "cost": 0},
                {"time": "12:30", "title": "Lunch in Montmartre", "type": "food", "cost": 22},
                {"time": "14:30", "title": "Visit Centre Pompidou", "type": "arts", "cost": 14},
                {"time": "17:00", "title": "Shopping in Le Marais", "type": "shopping", "cost": 0},
                {"time": "20:00", "title": "French cuisine dinner", "type": "food", "cost": 50},
            ],
            estimated_cost=86,
            transport_mode="public_transport",
        ),
    ]
    for it in paris_itin:
        db.add(it)

    # Itineraries for Tokyo
    tokyo_itin = [
        Itinerary(
            trip_id=tokyo.id, user_id=user.id, day_number=1,
            date=date(2026, 9, 10),
            activities=[
                {"time": "06:00", "title": "Arrive at Narita Airport", "type": "transport", "cost": 0},
                {"time": "10:00", "title": "Check into Shinjuku hotel", "type": "accommodation", "cost": 120},
                {"time": "12:00", "title": "Ramen lunch in Shinjuku", "type": "food", "cost": 15},
                {"time": "14:00", "title": "Visit Meiji Shrine", "type": "culture", "cost": 0},
                {"time": "16:00", "title": "Explore Harajuku & Takeshita Street", "type": "shopping", "cost": 0},
                {"time": "19:00", "title": "Dinner at Shibuya", "type": "food", "cost": 30},
                {"time": "21:00", "title": "Shibuya Crossing夜景", "type": "attraction", "cost": 0},
            ],
            estimated_cost=165,
            transport_mode="public_transport",
        ),
        Itinerary(
            trip_id=tokyo.id, user_id=user.id, day_number=2,
            date=date(2026, 9, 11),
            activities=[
                {"time": "07:00", "title": "Tsukiji Outer Market breakfast", "type": "food", "cost": 20},
                {"time": "09:00", "title": "Visit Senso-ji Temple, Asakusa", "type": "culture", "cost": 0},
                {"time": "12:00", "title": "Sushi lunch in Ginza", "type": "food", "cost": 35},
                {"time": "14:00", "title": "Explore Akihabara Electric Town", "type": "technology", "cost": 0},
                {"time": "18:00", "title": "Tokyo Tower observation deck", "type": "attraction", "cost": 20},
                {"time": "20:00", "title": "Izakaya dinner in Ueno", "type": "food", "cost": 30},
            ],
            estimated_cost=105,
            transport_mode="public_transport",
        ),
    ]
    for it in tokyo_itin:
        db.add(it)

    # Itineraries for Bali (completed)
    bali_itin = [
        Itinerary(
            trip_id=bali.id, user_id=user.id, day_number=1,
            date=date(2026, 5, 1),
            activities=[
                {"time": "08:00", "title": "Arrive at Ngurah Rai Airport", "type": "transport", "cost": 0},
                {"time": "11:00", "title": "Check into Ubud hostel", "type": "accommodation", "cost": 25},
                {"time": "13:00", "title": "Nasi goreng lunch", "type": "food", "cost": 5},
                {"time": "15:00", "title": "Visit Ubud Monkey Forest", "type": "nature", "cost": 8},
                {"time": "18:00", "title": "Sunset at Tegallalang Rice Terraces", "type": "nature", "cost": 0},
                {"time": "20:00", "title": "Traditional Balinese dinner", "type": "food", "cost": 10},
            ],
            estimated_cost=48,
            transport_mode="walking",
        ),
        Itinerary(
            trip_id=bali.id, user_id=user.id, day_number=2,
            date=date(2026, 5, 2),
            activities=[
                {"time": "06:00", "title": "Sunrise trek to Mount Batur", "type": "adventure", "cost": 40},
                {"time": "12:00", "title": "Lunch at coffee plantation", "type": "food", "cost": 8},
                {"time": "14:00", "title": "Visit Tirta Empul Temple", "type": "culture", "cost": 5},
                {"time": "17:00", "title": "Relax at Ubud Yoga Barn", "type": "relaxation", "cost": 15},
            ],
            estimated_cost=68,
            transport_mode="scooter",
        ),
    ]
    for it in bali_itin:
        db.add(it)

    # Expenses for each trip
    expenses_data = [
        Expense(trip_id=paris.id, user_id=user.id, category="Flights", amount=680, description="Round trip to Paris", date=date(2026, 8, 10)),
        Expense(trip_id=paris.id, user_id=user.id, category="Accommodation", amount=450, description="Hotel in Le Marais (3 nights)", date=date(2026, 8, 15)),
        Expense(trip_id=paris.id, user_id=user.id, category="Food", amount=180, description="Meals & dining", date=date(2026, 8, 16)),
        Expense(trip_id=paris.id, user_id=user.id, category="Activities", amount=72, description="Museum entries", date=date(2026, 8, 16)),
        Expense(trip_id=paris.id, user_id=user.id, category="Transport", amount=55, description="Metro passes", date=date(2026, 8, 15)),
        Expense(trip_id=tokyo.id, user_id=user.id, category="Flights", amount=920, description="Round trip to Tokyo", date=date(2026, 8, 20)),
        Expense(trip_id=tokyo.id, user_id=user.id, category="Accommodation", amount=600, description="Shinjuku hotel deposit", date=date(2026, 9, 1)),
        Expense(trip_id=tokyo.id, user_id=user.id, category="Food", amount=100, description="Dining budget (prepaid)", date=date(2026, 9, 5)),
        Expense(trip_id=tokyo.id, user_id=user.id, category="Transport", amount=180, description="JR Pass (7 days)", date=date(2026, 9, 8)),
        Expense(trip_id=bali.id, user_id=user.id, category="Flights", amount=450, description="Round trip to Bali", date=date(2026, 4, 15)),
        Expense(trip_id=bali.id, user_id=user.id, category="Accommodation", amount=175, description="Ubud hostel (7 nights)", date=date(2026, 5, 1)),
        Expense(trip_id=bali.id, user_id=user.id, category="Food", amount=85, description="All meals", date=date(2026, 5, 3)),
        Expense(trip_id=bali.id, user_id=user.id, category="Activities", amount=68, description="Temple entries & trek", date=date(2026, 5, 2)),
        Expense(trip_id=bali.id, user_id=user.id, category="Transport", amount=45, description="Scooter rental", date=date(2026, 5, 1)),
    ]
    for e in expenses_data:
        db.add(e)

    # Packing list for Tokyo trip
    packing = PackingList(
        trip_id=tokyo.id,
        user_id=user.id,
        items=[
            {"name": "Passport", "category": "Documents", "packed": True, "essential": True},
            {"name": "Visa (if needed)", "category": "Documents", "packed": False, "essential": True},
            {"name": "Travel Insurance", "category": "Documents", "packed": True, "essential": True},
            {"name": "T-shirts (x5)", "category": "Clothing", "packed": True, "essential": True},
            {"name": "Jeans (x2)", "category": "Clothing", "packed": True, "essential": False},
            {"name": "Light Jacket", "category": "Clothing", "packed": False, "essential": True},
            {"name": "Comfortable Walking Shoes", "category": "Footwear", "packed": True, "essential": True},
            {"name": "Universal Power Adapter", "category": "Electronics", "packed": False, "essential": True},
            {"name": "Portable Charger", "category": "Electronics", "packed": True, "essential": False},
            {"name": "Toiletries Kit", "category": "Toiletries", "packed": True, "essential": True},
            {"name": "Sunscreen SPF 50+", "category": "Toiletries", "packed": False, "essential": True},
            {"name": "Reusable Water Bottle", "category": "Accessories", "packed": True, "essential": False},
            {"name": "Umbrella", "category": "Accessories", "packed": False, "essential": True},
            {"name": "Guidebook / Phrasebook", "category": "Accessories", "packed": True, "essential": False},
            {"name": "Medication / First Aid Kit", "category": "Health", "packed": True, "essential": True},
        ],
        weather_based_suggestions={
            "forecast": "Mild temperatures 20-28°C, chance of rain",
            "suggestions": ["Light rain jacket", "Umbrella", "Breathable fabrics"],
        },
    )
    db.add(packing)

    # Chat messages
    chat_data = [
        ChatHistory(
            user_id=user.id,
            message="What are some budget-friendly things to do in Paris?",
            response="For budget-friendly Paris: visit free museums on first Sundays, explore Montmartre, walk along Seine, picnic at Champ de Mars, and use the Paris Museum Pass for discounts! Student discounts available at many attractions with valid ID.",
            context={"destination": "Paris", "budget": "budget"},
        ),
        ChatHistory(
            user_id=user.id,
            message="What should I pack for Tokyo in September?",
            response="For Tokyo in September (20-28°C): light clothing, comfortable walking shoes (you'll walk 15k+ steps daily!), a light jacket for evenings, umbrella (rainy season), and a portable fan for humidity. Don't forget a universal adapter - Japan uses Type A/B plugs.",
            context={"destination": "Tokyo", "season": "early autumn"},
        ),
        ChatHistory(
            user_id=user.id,
            message="Compare costs between Paris and Tokyo trips",
            response="Budget Comparison:\n\nParis (8 days, $2,500 budget):\n- Flights: ~$680\n- Accommodation: ~$150/night\n- Meals: ~$40-60/day\n- Transport: ~$55 Metro pass\n- Attractions: ~$72 museum entries\n\nTokyo (11 days, $3,500 budget):\n- Flights: ~$920\n- Accommodation: ~$120/night\n- Meals: ~$30-50/day\n- Transport: ~$180 JR Pass (7 days)\n- Attractions: ~$20\n\nTokyo offers better value for food and attractions!",
            context={"comparison": "Paris vs Tokyo", "type": "expense analysis"},
        ),
    ]
    for c in chat_data:
        db.add(c)

    # Places / Hidden gems
    places_data = [
        Place(name="Petite Ceinture", description="An abandoned railway line turned into a lush urban walking trail. Perfect for a peaceful afternoon away from crowds.", category="nature", subcategory="urban trail", city="Paris", country="France", latitude=48.8764, longitude=2.3522, price_level=0, rating=4.6, is_hidden_gem=True, is_student_friendly=True),
        Place(name="Marché des Enfants Rouges", description="Paris's oldest covered market, dating back to 1615. Amazing international food stalls with affordable prices.", category="food", subcategory="market", city="Paris", country="France", latitude=48.8630, longitude=2.3620, price_level=1, rating=4.5, is_hidden_gem=True, is_student_friendly=True),
        Place(name="Golden Gai", description="Tiny alleyways packed with 200+ micro bars, each seating only 5-10 people. A true Tokyo experience.", category="nightlife", subcategory="bars", city="Tokyo", country="Japan", latitude=35.6938, longitude=139.7031, price_level=2, rating=4.7, is_hidden_gem=True, is_student_friendly=False),
        Place(name="Yoyogi Park", description="Massive park perfect for people-watching, picnics, and free concerts on weekends. Entry is free!", category="nature", subcategory="park", city="Tokyo", country="Japan", latitude=35.6717, longitude=139.7020, price_level=0, rating=4.6, is_hidden_gem=True, is_student_friendly=True),
        Place(name="Tegalalang Rice Terraces", description="Stunning UNESCO-listed rice terraces with beautiful walking paths. Go early to avoid crowds.", category="nature", subcategory="rice terrace", city="Ubud", country="Indonesia", latitude=-8.4313, longitude=115.2798, price_level=1, rating=4.7, is_hidden_gem=False, is_student_friendly=True),
        Place(name="Suluban Beach", description="A hidden beach accessed through a cave. Famous among surfers for its waves and stunning limestone cliffs.", category="nature", subcategory="beach", city="Uluwatu", country="Indonesia", latitude=-8.8290, longitude=115.0850, price_level=0, rating=4.5, is_hidden_gem=True, is_student_friendly=True),
    ]
    for p in places_data:
        db.add(p)

    await db.commit()
    return user
