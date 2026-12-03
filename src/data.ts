import { MenuItem, Review, CartItem } from './types';

export const MENU_ITEMS: MenuItem[] = [
  // --- HALWA (Displayed First) ---
  {
    id: 'halwa-1',
    name: 'Damroot Halwa',
    description: 'Exquisite traditional halwa crafted from ash gourd (white pumpkin) slow-cooked with golden ghee, sugar, and rich milk solids, garnished with crunchy roasted nuts.',
    price: 520,
    category: 'halwa',
    image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-06-30%20at%204.24.13%20PM%20(1).jpeg',
    isPopular: true,
    isBestSeller: true,
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'halwa-2',
    name: 'Paruthi Halwa',
    description: 'Traditional South Indian wellness sweet made from nutritious cottonseed milk, raw sugar, and aromatic spices, slow-cooked to a luscious, rich texture.',
    price: 560,
    category: 'halwa',
    image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-01%20at%2012.37.58%20PM.jpeg',
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'halwa-3',
    name: 'Bombay Halwa',
    description: 'Delectable, glossy and gelatinous traditional sweet made from corn flour, pure ghee, and sugar, infused with cardamom and loaded with crunchy nuts.',
    price: 560,
    category: 'halwa',
    image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-01%20at%2012.45.37%20PM.jpeg',
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'halwa-4',
    name: 'Chewnuts Halwa',
    description: 'Rich, melt-in-the-mouth premium halwa made with generous amounts of ground cashewnuts (chewnuts), pure ghee, and sugar, flavored with cardamom.',
    price: 560,
    category: 'halwa',
    image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-01%20at%2012.53.23%20PM%20(1).jpeg',
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'halwa-5',
    name: 'Pista Halwa',
    description: 'A luxurious, vibrant halwa crafted with premium ground pistachios, milk solids, and pure ghee, finished with a generous garnish of slivered nuts.',
    price: 560,
    category: 'halwa',
    image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-01%20at%201.07.07%20PM.jpeg',
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'halwa-6',
    name: 'Fig Fruits Halwa',
    description: 'A nutritious and rich traditional sweet made from premium dried figs (Anjeer), ghee, and sugar, loaded with crunchy nuts for a delightful bite.',
    price: 560,
    category: 'halwa',
    image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-01%20at%201.09.32%20PM.jpeg',
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'halwa-7',
    name: 'Grape Halwa',
    description: 'A luscious, flavorful sweet made with refreshing grape juice extract, pure ghee, sugar, and decorated with premium nuts.',
    price: 560,
    category: 'halwa',
    image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-01%20at%201.13.05%20PM.jpeg',
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'halwa-8',
    name: 'Pineapple Halwa',
    description: 'A delightfully sweet and tangy traditional halwa cooked with fresh crushed pineapples, pure ghee, and sugar, loaded with crunchy roasted cashews.',
    price: 560,
    category: 'halwa',
    image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-01%20at%201.20.03%20PM.jpeg',
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'halwa-9',
    name: 'Dodhal Halwa',
    description: 'A rich, decadent traditional sweet with a dense, grainy, chewy texture, prepared with slow-cooked milk solids, pure ghee, and garnished with crunchy roasted cashews and nuts.',
    price: 720,
    category: 'halwa',
    image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-10-08%20at%208.59.19%20PM.jpeg',
    isPopular: true,
    isVeg: true,
    portionSize: '1kg'
  },

  // --- SWEETS (Rasgulla, Milk Cake, etc.) ---
  {
    id: 'sweet-1',
    name: 'Rasgulla',
    description: 'Spongy, light-as-air sweet cottage cheese balls simmered in a delicate, refined sugar syrup. Served chilled.',
    price: 600,
    category: 'sweets',
    image: 'https://ik.imagekit.io/d2kpqgzni/7ad500a3-b505-41d4-be38-0f943ee74abe.png',
    video: 'https://ik.imagekit.io/72dmudtmj/add_nutes_and_Width_px_He.mp4',
    gallery: [
      { type: 'video', url: 'https://ik.imagekit.io/72dmudtmj/add_nutes_and_Width_px_He.mp4' },
      { type: 'image', url: 'https://ik.imagekit.io/d2kpqgzni/7ad500a3-b505-41d4-be38-0f943ee74abe.png' }
    ],
    isPopular: true,
    isBestSeller: true,
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'sweet-2',
    name: 'Milk Cake',
    description: 'Traditional grainy, rich, and delicious condensed milk fudge sweetened to perfection and flavored with cardamom.',
    price: 600,
    category: 'sweets',
    image: 'https://ik.imagekit.io/d2kpqgzni/8f5548db-acf6-424d-bebf-e98ca1bdc292.png',
    isPopular: true,
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'sweet-3',
    name: 'Egg Sweet',
    description: 'Delightful traditional sweet prepared with rich milk solids, fresh eggs, cardamom, and premium ghee for a unique taste.',
    price: 720,
    category: 'sweets',
    image: 'https://ik.imagekit.io/d2kpqgzni/14df1b58-bb80-4009-941a-104d0dc08827.png',
    isVeg: false,
    portionSize: '1kg'
  },
  {
    id: 'sweet-4',
    name: 'Gulab Jamun',
    description: 'Soft, golden-brown dumplings made of milk solids, deep-fried and soaked in a sweet, aromatic cardamom sugar syrup. Served warm.',
    price: 560,
    category: 'sweets',
    image: 'https://ik.imagekit.io/d2kpqgzni/35e7276b-b272-400c-8840-eb4cc0c4282b%20(1).png',
    video: 'https://ik.imagekit.io/72dmudtmj/video_size_Width_px_Heigh.mp4',
    gallery: [
      { type: 'video', url: 'https://ik.imagekit.io/72dmudtmj/video_size_Width_px_Heigh.mp4' },
      { type: 'image', url: 'https://ik.imagekit.io/d2kpqgzni/35e7276b-b272-400c-8840-eb4cc0c4282b%20(1).png' }
    ],
    isBestSeller: true,
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'sweet-5',
    name: 'Festive laddoos with almonds',
    description: 'Delectable, melt-in-the-mouth traditional laddoos prepared for celebrations, loaded with premium almonds and infused with pure ghee.',
    price: 200,
    category: 'sweets',
    image: 'https://ik.imagekit.io/d2kpqgzni/5af83d19-c2a1-41db-a2db-0780f605debd.png',
    isPopular: true,
    isVeg: true,
    portionSize: '250g'
  },


  // --- KOVA ---
  {
    id: 'kova-1',
    name: 'Milk Kova',
    description: 'Traditional rich sweet milk kova, slow-cooked to perfection using pure premium milk and subtle cardamom flavor.',
    price: 600,
    category: 'kova',
    image: 'https://ik.imagekit.io/d2kpqgzni/088f849d-472c-49d9-81f2-195018d21392.png',
    video: 'https://ik.imagekit.io/72dmudtmj/I_can_help_create_that_but_I.mp4',
    gallery: [
      { type: 'video', url: 'https://ik.imagekit.io/72dmudtmj/I_can_help_create_that_but_I.mp4' },
      { type: 'image', url: 'https://ik.imagekit.io/d2kpqgzni/088f849d-472c-49d9-81f2-195018d21392.png' }
    ],
    isPopular: true,
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'kova-2',
    name: 'Nagoor Milk Kova',
    description: 'Rich, caramelized traditional milk sweet, cooked slowly with pure milk and sugar to achieve an exquisite grainy texture.',
    price: 720,
    category: 'kova',
    image: 'https://ik.imagekit.io/d2kpqgzni/09dabf42-1bc2-403a-b870-ea3d5f5fa2cf.png',
    video: 'https://ik.imagekit.io/72dmudtmj/%E0%AE%86%E0%AE%AE%E0%AF%8D_Gemini_Veo_%E0%AE%95%E0%AF%8D%E0%AE%95%E0%AF%81_cinemat.mp4',
    gallery: [
      { type: 'video', url: 'https://ik.imagekit.io/72dmudtmj/%E0%AE%86%E0%AE%AE%E0%AF%8D_Gemini_Veo_%E0%AE%95%E0%AF%8D%E0%AE%95%E0%AF%81_cinemat.mp4' },
      { type: 'image', url: 'https://ik.imagekit.io/d2kpqgzni/09dabf42-1bc2-403a-b870-ea3d5f5fa2cf.png' }
    ],
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'kova-3',
    name: 'Badamkova',
    description: 'An exquisite combination of rich milk kova and premium ground almonds (badam), slow-cooked to a melt-in-the-mouth consistency.',
    price: 720,
    category: 'kova',
    image: 'https://ik.imagekit.io/d2kpqgzni/ad87a8ba-6703-413e-a254-c95da6e107c0.png',
    isBestSeller: true,
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'kova-4',
    name: 'Dry Fruits Kova',
    description: 'Traditional premium milk kova enriched with a rich assortment of premium roasted dry fruits including crunchy cashews, almonds, and pistachios.',
    price: 720,
    category: 'kova',
    image: 'https://ik.imagekit.io/d2kpqgzni/a72bc3d4-3707-411f-9b02-811a0e1c43b9.png',
    isVeg: true,
    portionSize: '1kg'
  },


  // --- BURFI ---
  {
    id: 'burfi-1',
    name: 'Dryfruit Kova Burfi',
    description: 'A rich and delicious burfi made with premium kova and generously loaded with a mix of assorted dry fruits.',
    price: 720,
    category: 'burfi',
    image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.09.59%20AM.jpeg',
    isPopular: true,
    isBestSeller: true,
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'burfi-2',
    name: 'Pista Burfi',
    description: 'Rich, rectangular double-layered milk solids fudge infused with premium ground pistachios and flavored with organic cardamom.',
    price: 720,
    category: 'burfi',
    image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.28.44%20AM.jpeg?updatedAt=1783047583419',
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'burfi-3',
    name: 'Dryfruit Burfi',
    description: 'A premium, rich fudge packed with high-quality assorted dry fruits, pure desi ghee, and flavored with cardamom.',
    price: 720,
    category: 'burfi',
    image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.18.04%20AM.jpeg?updatedAt=1783046961348',
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'burfi-4',
    name: 'Ajmeer Burfi',
    description: 'Classic Ajmeri kalakand burfi prepared from slow-cooked caramelized milk solids, pure ghee, and a hint of cardamom.',
    price: 720,
    category: 'burfi',
    image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.24.42%20AM.jpeg?updatedAt=1783047374260',
    isVeg: true,
    portionSize: '1kg'
  },
  {
    id: 'burfi-5',
    name: 'Coconut Burfi',
    description: 'Chewy and rich sweet dessert made of fresh grated coconut, dense milk solids, pure sugar, and a touch of cardamom.',
    price: 720,
    category: 'burfi',
    image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.21.01%20AM.jpeg?updatedAt=1783047133597',
    isVeg: true,
    portionSize: '1kg'
  }
];

export const REVIEWS: Review[] = [
  {
    id: 'rev-1',
    name: 'Anjali Sharma',
    rating: 5,
    comment: 'The Rasgulla here is absolutely legendary. Soft, spongy, and perfect sweetness! Reminds me of traditional home cooking.',
    date: 'June 24, 2026'
  },
  {
    id: 'rev-2',
    name: 'Rohan Malhotra',
    rating: 5,
    comment: 'Ordered the Gajar Halwa and Kaju Katli online. Packed extremely well, fresh and absolutely delicious! The sweetness is spot on.',
    date: 'June 20, 2026'
  },
  {
    id: 'rev-3',
    name: 'Priya Patel',
    rating: 4.8,
    comment: 'We hired SS Sweets for our house warming ceremony catering. The setup was highly hygienic, professional, and everyone raved about the sweet counters!',
    date: 'June 15, 2026'
  },
  {
    id: 'rev-4',
    name: 'Gaurav Verma',
    rating: 5,
    comment: 'Excellent, 100% pure vegetarian sweets. Standard and hygiene are unmatched in the city. The Kova Peda is a must-try classic!',
    date: 'June 02, 2026'
  }
];

export const WEIGHT_OPTIONS = ['250g', '500g', '1kg', '2kg'] as const;
export type WeightOption = typeof WEIGHT_OPTIONS[number];

export function getPriceForWeight(item: MenuItem, weight: string): number {
  const portionStr = (item.portionSize || '').toLowerCase().trim();
  
  let baseGrams = 250;
  if (portionStr.includes('kg')) {
    const match = portionStr.match(/([\d.]+)\s*kg/);
    baseGrams = match ? parseFloat(match[1]) * 1000 : 1000;
  } else if (portionStr.includes('g') || portionStr.includes('gram')) {
    const match = portionStr.match(/([\d.]+)\s*(g|gram)/);
    baseGrams = match ? parseFloat(match[1]) : 250;
  } else {
    baseGrams = 250;
  }

  let targetGrams = 250;
  if (weight === '500g') targetGrams = 500;
  else if (weight === '1kg') targetGrams = 1000;
  else if (weight === '2kg') targetGrams = 2000;
  else if (weight === '250g') targetGrams = 250;

  const multiplier = targetGrams / baseGrams;
  return Math.round(item.price * multiplier);
}

export function calculateTotalWeightGrams(cart: CartItem[]): number {
  if (!cart || cart.length === 0) return 0;
  let totalGrams = 0;
  cart.forEach((item) => {
    const weightStr = (item.selectedWeight || item.menuItem.portionSize || '250g').toLowerCase();
    let itemGrams = 250;
    if (weightStr.includes('kg')) {
      const match = weightStr.match(/([\d.]+)\s*kg/);
      itemGrams = match ? parseFloat(match[1]) * 1000 : 1000;
    } else if (weightStr.includes('g') || weightStr.includes('gram')) {
      const match = weightStr.match(/([\d.]+)\s*(g|gram)/);
      itemGrams = match ? parseFloat(match[1]) : 250;
    } else {
      itemGrams = 250;
    }
    totalGrams += itemGrams * item.quantity;
  });
  return totalGrams;
}

export function calculateDeliveryFee(cart: CartItem[], deliveryMethod: 'delivery' | 'pickup' = 'delivery'): number {
  if (deliveryMethod !== 'delivery' || !cart || cart.length === 0) return 0;
  
  const totalGrams = calculateTotalWeightGrams(cart);

  // Delivery charge rule:
  // 250g -> ₹40
  // 500g -> ₹40
  // 1kg (1000g) -> ₹40
  // 2kg (2000g) -> ₹80
  if (totalGrams <= 1000) {
    return 40;
  } else if (totalGrams <= 2000) {
    return 80;
  } else {
    // Over 2kg scaled: e.g. 3kg -> 120, 4kg -> 160
    return Math.ceil(totalGrams / 1000) * 40;
  }
}


