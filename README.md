# AI Travel Planner for Students

A full-stack AI-powered travel planner designed to help students plan affordable, personalized trips using Generative AI, maps integration, weather data, and budget optimization.

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** + **ShadCN UI** components
- **React Router v6** for routing
- **React Query** for data fetching
- **Recharts** for charts and analytics
- **React Hook Form** + **Zod** validation
- **Lucide React** icons
- **Firebase Auth** for authentication

### Backend
- **FastAPI** (Python 3.11+)
- **SQLAlchemy** async ORM
- **PostgreSQL** database
- **Alembic** for migrations
- **Firebase Admin SDK**
- **Google Generative AI (Gemini)**
- **JWT** authentication

### APIs
- **Google Maps API** + **Places API**
- **OpenWeather API**
- **Gemini AI API**

## Features

### 1. User Authentication
- Email/password signup and login
- Google Sign-In
- JWT-based session management
- User profile management

### 2. Trip Planner
- Create trips with destination, dates, budget
- Select interests and travel style
- Multi-step trip creation wizard
- Trip status tracking

### 3. AI Itinerary Generator (Gemini)
- Day-wise itinerary generation
- Cost estimation per activity
- Attraction, restaurant, and transport suggestions
- Weather-aware itinerary adjustments

### 4. Budget Optimizer
- Smart budget allocation across categories
- Cheaper alternative recommendations
- Planned vs actual spending comparison
- Savings opportunity identification

### 5. Smart Route Planner
- Multi-stop route optimization
- Transport mode selection (driving, walking, transit, cycling)
- Distance, duration, and cost estimates
- Google Maps integration

### 6. Hidden Gems Recommendation
- Less crowded attractions
- Student-friendly places
- Price level indicators
- Crowd level information

### 7. Weather Integration
- 5-day weather forecast
- Current weather conditions
- Weather alerts
- Dynamic itinerary adjustments

### 8. AI Travel Assistant Chatbot
- Conversational AI powered by Gemini
- Context-aware responses
- Trip planning assistance
- Chat history management

### 9. Expense Tracker
- Add and categorize expenses
- Category-wise spending breakdown
- Visual charts (pie, bar, line)
- Planned vs actual comparison

### 10. Emergency Services
- Nearby hospitals
- Police stations
- Pharmacies
- ATMs
- One-tap navigation and calling

### 11. Packing Assistant
- AI-generated packing checklists
- Weather-based suggestions
- Trip duration consideration
- Interactive checklist with progress

### 12. Travel Buddy Matching
- Match by destination
- Match by travel dates
- Match by interests
- Match score calculation

### 13. Carbon Footprint Calculator
- Trip emissions calculation
- Transport, accommodation, activity breakdown
- Eco-friendly alternatives
- Emission level indicator

## Project Structure

```
ai-travel-planner/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth.py
│   │   │   ├── trips.py
│   │   │   ├── itinerary.py
│   │   │   ├── expenses.py
│   │   │   ├── places.py
│   │   │   ├── routes_api.py
│   │   │   ├── weather.py
│   │   │   ├── chat.py
│   │   │   ├── buddy.py
│   │   │   ├── packing.py
│   │   │   ├── carbon.py
│   │   │   ├── emergency.py
│   │   │   ├── dashboard.py
│   │   │   └── admin.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── database.py
│   │   │   ├── security.py
│   │   │   └── firebase.py
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   │   ├── ai_service.py
│   │   │   ├── maps_service.py
│   │   │   ├── weather_service.py
│   │   │   ├── budget_service.py
│   │   │   ├── buddy_service.py
│   │   │   ├── carbon_service.py
│   │   │   └── packing_service.py
│   │   └── utils/
│   ├── migrations/
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/ (ShadCN components)
│   │   │   ├── auth/
│   │   │   ├── trip/
│   │   │   ├── dashboard/
│   │   │   ├── ai/
│   │   │   ├── maps/
│   │   │   ├── chat/
│   │   │   ├── expense/
│   │   │   ├── weather/
│   │   │   ├── admin/
│   │   │   ├── emergency/
│   │   │   ├── packing/
│   │   │   ├── buddy/
│   │   │   ├── carbon/
│   │   │   └── hidden-gems/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── contexts/
│   │   ├── types/
│   │   └── lib/
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── .env
├── README.md
└── DEPLOYMENT.md
```

## Getting Started

### Prerequisites
- Node.js 18+
- Python 3.11+
- PostgreSQL
- Firebase project
- Google Maps API key
- OpenWeather API key
- Gemini API key

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Edit .env with your API keys
cp .env.example .env

# Run migrations
alembic upgrade head

# Start server
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend
npm install

# Edit .env with your API keys
cp .env.example .env

# Start dev server
npm run dev
```

## API Documentation

Once the backend is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.
