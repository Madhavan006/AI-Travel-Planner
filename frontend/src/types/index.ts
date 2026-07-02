export interface User {
  id: string;
  email: string;
  name: string;
  photoUrl?: string;
  createdAt: string;
  updatedAt: string;
  preferences?: UserPreferences;
  isAdmin?: boolean;
}

export interface UserPreferences {
  currency: string;
  unitSystem: 'metric' | 'imperial';
  notifications: boolean;
  language: string;
}

export interface Trip {
  id: string;
  user_id: string;
  destination: string;
  start_date: string;
  end_date: string;
  budget: number;
  interests?: string[];
  travel_style?: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface Itinerary {
  id: string;
  tripId: string;
  days: DayPlan[];
  createdAt: string;
  updatedAt: string;
}

export interface DayPlan {
  date: string;
  dayNumber: number;
  activities: Activity[];
  notes?: string;
}

export interface Activity {
  id: string;
  dayPlanId?: string;
  time: string;
  title: string;
  description?: string;
  location?: Location;
  duration?: number;
  cost?: number;
  category: ActivityCategory;
  tags?: string[];
  weatherDependent?: boolean;
  bookingRequired?: boolean;
  bookingUrl?: string;
}

export type ActivityCategory =
  | 'attraction'
  | 'food'
  | 'transport'
  | 'accommodation'
  | 'shopping'
  | 'entertainment'
  | 'nature'
  | 'culture'
  | 'sports'
  | 'other';

export interface Expense {
  id: string;
  tripId: string;
  userId: string;
  amount: number;
  currency: string;
  category: ExpenseCategory;
  description: string;
  date: string;
  location?: string;
  receipt?: string;
  isShared?: boolean;
  paidBy?: string;
  splitWith?: string[];
  createdAt: string;
}

export type ExpenseCategory =
  | 'accommodation'
  | 'transport'
  | 'food'
  | 'activities'
  | 'shopping'
  | 'health'
  | 'insurance'
  | 'visa'
  | 'miscellaneous';

export interface Place {
  id: string;
  name: string;
  description?: string;
  location: Location;
  category?: string;
  rating?: number;
  priceLevel?: number;
  photos?: string[];
  openingHours?: string[];
  website?: string;
  phone?: string;
  tags?: string[];
  isHiddenGem?: boolean;
}

export interface Location {
  lat: number;
  lng: number;
  address?: string;
}

export interface BuddyMatch {
  id: string;
  userId: string;
  matchedUserId: string;
  matchedUser?: User;
  compatibility: number;
  status: 'pending' | 'accepted' | 'rejected';
  interests?: string[];
  message?: string;
  createdAt: string;
}

export interface PackingItem {
  id: string;
  tripId: string;
  category: string;
  name: string;
  quantity: number;
  isPacked: boolean;
  essential?: boolean;
}

export interface CarbonFootprint {
  id: string;
  tripId: string;
  totalEmissions: number;
  unit: string;
  breakdown: CarbonBreakdown[];
  offsetSuggestions?: string[];
  ecoAlternatives?: EcoAlternative[];
}

export interface CarbonBreakdown {
  category: string;
  emissions: number;
  percentage: number;
}

export interface EcoAlternative {
  current: string;
  alternative: string;
  emissionsSaved: number;
}

export interface WeatherForecast {
  date: string;
  temp: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  description: string;
  icon: string;
  windSpeed: number;
  precipitation: number;
}

export interface DashboardData {
  upcoming_trips: Trip[];
  total_trips: number;
  total_countries: number;
  recommendations: AIRecommendation[];
  [key: string]: any;
}

export interface BudgetOverview {
  total_budget: number;
  total_spent: number;
  remaining: number;
  percentage_used: number;
  category_breakdown: Record<string, number>;
}

export interface ExpenseAnalytics {
  total_expenses: number;
  average_daily: number;
  highest_category: string;
  category_comparison: Record<string, number>;
}

export interface CategoryBreakdown {
  category: string;
  amount: number;
  percentage: number;
}

export interface ExpenseTrend {
  date: string;
  amount: number;
}

export interface AIRecommendation {
  id: string;
  type: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  actionUrl?: string;
}

export interface RouteOptimization {
  optimizedWaypoints: Location[];
  totalDistance: number;
  totalDuration: number;
  polyline?: string;
  alternatives: RouteAlternative[];
}

export interface RouteAlternative {
  distance: number;
  duration: number;
  polyline: string;
  summary: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  code?: string;
  statusCode?: number;
  details?: Record<string, string[]>;
}
