import { apiClient } from './client';
import { Restaurant } from '../features/restaurants/restaurantsSlice';

interface MealDBItem {
  idMeal: string;
  strMeal: string;
  strCategory: string;
  strArea: string;
  strMealThumb: string;
  strInstructions: string;
}

const FALLBACK_RESTAURANTS: Restaurant[] = [
  {
    id: 'rest_1',
    name: 'Flame & Bun Burger Co.',
    cuisine: 'American • Smash Burgers',
    category: 'Burgers',
    rating: 4.8,
    deliveryTime: '20–30 min',
    deliveryFee: '$1.99',
    address: '42 Galle Road, Colombo 03',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
    isOpen: true,
    menu: [
      { id: 'm1', name: 'Double Truffle Smash', description: 'Two seared beef patties, aged cheddar, truffle aioli, brioche bun.', price: 11.5, popular: true },
      { id: 'm2', name: 'Crispy Spicy Chicken Burger', description: 'Buttermilk fried thigh, slaw, jalapeño glaze.', price: 9.75, popular: true },
      { id: 'm3', name: 'Rosemary Loaded Fries', description: 'Skin-on fries tossed in sea salt, rosemary, and parmesan.', price: 4.5 },
    ],
  },
  {
    id: 'rest_2',
    name: 'Napoli Woodfire Kitchen',
    cuisine: 'Italian • Artisan Pizza',
    category: 'Pizza',
    rating: 4.7,
    deliveryTime: '25–35 min',
    deliveryFee: '$2.49',
    address: '118 Duplication Road, Colombo 04',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
    isOpen: true,
    menu: [
      { id: 'm4', name: 'Spicy Chilli Chicken Pizza', description: 'Woodfired sourdough crust, roasted chilli chicken, mozzarella, bell peppers.', price: 14.0, popular: true },
      { id: 'm5', name: 'Margherita Bufala', description: 'San Marzano tomato sauce, fresh buffalo mozzarella, sweet basil.', price: 12.0 },
      { id: 'm6', name: 'Garlic Herb Knots', description: 'Warm baked dough knots brushed with roasted garlic butter.', price: 5.0 },
    ],
  },
  {
    id: 'rest_3',
    name: 'Wok & Bamboo Bistro',
    cuisine: 'Pan-Asian • Noodles & Dim Sum',
    category: 'Asian',
    rating: 4.6,
    deliveryTime: '20–30 min',
    deliveryFee: '$1.49',
    address: '19 Independence Avenue, Colombo 07',
    image: 'https://images.unsplash.com/photo-1552611052-33e04de081de?w=800&q=80',
    isOpen: true,
    menu: [
      { id: 'm7', name: 'Teriyaki Glazed Chicken Bowl', description: 'Chargrilled chicken over steamed jasmine rice with sesame greens.', price: 10.5, popular: true },
      { id: 'm8', name: 'Crispy Prawn Dumplings (6 pcs)', description: 'Pan-seared gyoza served with chili soy dipping sauce.', price: 7.25 },
      { id: 'm9', name: 'Dan Dan Peanut Noodles', description: 'Hand-pulled wheat noodles in rich roasted sesame chili broth.', price: 9.5 },
    ],
  },
  {
    id: 'rest_4',
    name: 'GreenBowl Harvest',
    cuisine: 'Healthy • Poke & Salads',
    category: 'Healthy',
    rating: 4.9,
    deliveryTime: '15–25 min',
    deliveryFee: 'Free',
    address: '77 Park Street, Colombo 02',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80',
    isOpen: true,
    menu: [
      { id: 'm10', name: 'Avocado & Grilled Salmon Bowl', description: 'Quinoa, edamame, avocado, charred salmon, citrus miso dressing.', price: 13.5, popular: true },
      { id: 'm11', name: 'Mediterranean Falafel Wrap', description: 'Crispy herb falafel, hummus, pickled turnips, tahini in whole-wheat lavash.', price: 8.75 },
    ],
  },
  {
    id: 'rest_5',
    name: 'Velvet Crumb Patisserie',
    cuisine: 'Desserts • Bakery & Gelato',
    category: 'Desserts',
    rating: 4.8,
    deliveryTime: '15–20 min',
    deliveryFee: '$1.99',
    address: '5 Horton Place, Colombo 07',
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800&q=80',
    isOpen: true,
    menu: [
      { id: 'm12', name: 'Salted Caramel Lava Cake', description: 'Warm dark chocolate fondant with molten salted caramel center.', price: 6.9, popular: true },
      { id: 'm13', name: 'Roasted Pistachio Gelato Tub', description: 'Small-batch Sicilian pistachio gelato (250ml).', price: 5.5 },
    ],
  },
];

const CATEGORY_MAP: Record<string, Restaurant['category']> = {
  Beef: 'Burgers',
  Chicken: 'Asian',
  Seafood: 'Healthy',
  Dessert: 'Desserts',
  Vegetarian: 'Healthy',
  Pasta: 'Pizza',
};

export async function fetchRestaurants(): Promise<Restaurant[]> {
  try {
    const response = await apiClient.get<{ meals: MealDBItem[] | null }>('/search.php?s=chicken');
    const meals = response.data?.meals?.slice(0, 6) ?? [];

    if (meals.length === 0) {
      return FALLBACK_RESTAURANTS;
    }

    const liveRestaurants: Restaurant[] = meals.map((meal, index) => {
      const mappedCategory = CATEGORY_MAP[meal.strCategory] ?? 'Asian';
      const summary = meal.strInstructions
        ? `${meal.strInstructions.slice(0, 95).trim()}...`
        : 'Freshly prepared signature house dish.';

      return {
        id: `live_${meal.idMeal}`,
        name: `${meal.strMeal} Kitchen`,
        cuisine: `${meal.strArea} • ${meal.strCategory}`,
        category: mappedCategory,
        rating: Number((4.5 + (index % 5) * 0.1).toFixed(1)),
        deliveryTime: `${20 + index * 3}–${30 + index * 3} min`,
        deliveryFee: index % 2 === 0 ? 'Free' : '$1.99',
        address: `${14 + index * 9} Marine Drive, Colombo`,
        image: meal.strMealThumb,
        isOpen: true,
        menu: [
          {
            id: `${meal.idMeal}_1`,
            name: meal.strMeal,
            description: summary,
            price: Number((9.5 + index * 1.25).toFixed(2)),
            popular: true,
          },
          {
            id: `${meal.idMeal}_2`,
            name: `Chef's ${meal.strArea} Platter`,
            description: `Served with house sides, fresh herbs, and signature ${meal.strArea} glaze.`,
            price: Number((12.0 + index * 1.1).toFixed(2)),
          },
        ],
      };
    });

    return [...FALLBACK_RESTAURANTS, ...liveRestaurants];
  } catch {
    return FALLBACK_RESTAURANTS;
  }
}