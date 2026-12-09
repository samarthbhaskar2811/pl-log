// Diet tracker: search foods, log amounts, see daily calories and macros against targets.
// Built-in values are per 100 g (or 100 ml for drinks), rounded from USDA FoodData Central;
// Indian dishes are typical-recipe estimates (IFCT / common recipe analyses).
// Online search uses Open Food Facts for packaged foods. Data stays on this device.
{
// [name, kcal, protein, carbs, fat, serving label, serving grams, liquid?]
const BASE = [
  ["Chicken breast, cooked, boneless", 165, 31, 0, 3.6, "piece", 120],
  ["Chicken breast, raw, boneless", 120, 22.5, 0, 2.6, "piece", 170],
  ["Chicken thigh, cooked, boneless, skinless", 179, 24.8, 0, 8.2, "thigh", 80],
  // Chicken and mutton weighed WITH the bone: meat values x edible share (estimates:
  // breast 85%, thigh 80%, drumstick 70%, wing 60%, curry cut 75%). Weigh it as served, bone and all.
  ["Chicken curry cut, raw, boneless", 119, 21.4, 0, 3.1, "portion", 250],
  ["Chicken curry cut, raw, with bone", 89, 16.0, 0.0, 2.3, "portion", 250],
  ["Chicken curry cut, cooked, with bone", 142, 21.7, 0.0, 5.6, "piece", 60],
  ["Chicken breast, cooked, with bone", 140, 26.3, 0.0, 3.1, "piece", 170],
  ["Chicken breast, raw, with bone", 102, 19.1, 0.0, 2.2, "piece", 200],
  ["Chicken thigh, cooked, with bone, skinless", 143, 19.8, 0.0, 6.6, "thigh", 100],
  ["Chicken thigh, raw, with bone, skinless", 97, 15.8, 0.0, 3.3, "thigh", 120],
  ["Chicken drumstick, cooked, boneless, skinless", 172, 28.3, 0, 5.7, "portion", 100],
  ["Chicken drumstick, cooked, with bone, skinless", 120, 19.8, 0.0, 4.0, "drumstick", 90],
  ["Chicken drumstick, raw, with bone, skinless", 81, 14.4, 0.0, 2.6, "drumstick", 110],
  ["Chicken wing, cooked, with bone, skinless", 122, 18.3, 0.0, 4.9, "wing", 35],
  ["Chicken curry, with bone", 128, 11.9, 3.4, 7.6, "bowl", 250],
  ["Chicken biryani, with bone", 156, 7.4, 20.2, 5.1, "plate", 300],
  ["Tandoori chicken, with bone", 120, 18.0, 2.2, 4.5, "leg", 150],
  ["Mutton / goat, raw, boneless", 109, 20.6, 0, 2.3, "portion", 250],
  ["Mutton / goat, raw, with bone", 76, 14.4, 0.0, 1.6, "portion", 250],
  ["Mutton / goat, cooked, with bone", 100, 18.9, 0.0, 2.1, "piece", 60],
  ["Mutton curry, with bone", 136, 11.0, 3.4, 8.5, "bowl", 250],
  ["Mutton biryani, with bone", 170, 8.3, 19.3, 6.9, "plate", 300],
  // Frozen snacks, per 100 g as sold (frozen). Air-fried without oil, the label values hold: log the frozen weight.
  // McCain India (mccainindia.com product pages)
  ["McCain French Fries", 142, 2.9, 24.6, 3.5, "serving", 100],
  ["McCain Smiles", 197, 3.5, 30, 7, "smile", 10],
  ["McCain Masala Fries", 154, 3.1, 23.1, 5.4, "serving", 100],
  ["McCain French Fries Pepper Crunch", 168, 3.1, 27.6, 5, "serving", 100],
  ["McCain American Herb & Garlic fries", 160, 2.9, 27.6, 4.2, "serving", 100],
  ["McCain Mexican Hot & Tangy fries", 160, 3.1, 27.7, 4.2, "serving", 100],
  ["McCain Korean style Zig Zag Fries", 166, 3.4, 25.5, 4.6, "serving", 100],
  ["McCain Italian style Zig Zag Fries", 158, 3.3, 24.9, 4.5, "serving", 100],
  ["McCain Popcorn Fries", 185, 3.3, 28.2, 6.6, "serving", 100],
  ["McCain Super Wedges", 136, 2.9, 22.9, 3.7, "serving", 100],
  ["McCain Aloo Tikki", 165, 2.7, 23.8, 6.5, "tikki", 50],
  ["McCain Chilli Garlic Potato Bites", 174, 3, 23.5, 7.6, "serving", 100],
  ["McCain Veggie Fingers", 186, 3.7, 26.8, 7.1, "serving", 100],
  ["McCain Veggie Nuggets", 170, 3, 25.9, 6.1, "serving", 100],
  ["McCain Veggie Burger Patty", 207, 3.3, 30, 8.3, "patty", 60],
  ["McCain Onion Rings", 263, 4.1, 28.2, 14.4, "serving", 100],
  ["McCain Potato Cheese Shotz", 234, 6.2, 26.9, 11.3, "serving", 100],
  ["McCain Chilli Cheesy Nuggets", 241, 6.8, 25, 12.6, "serving", 100],
  ["McCain Mini Samosa, cheese corn", 294, 7, 33.2, 14.2, "samosa", 20],
  ["McCain Cheesy Pizza Fingers", 317, 12.5, 26.7, 17.4, "serving", 100],
  // ITC Master Chef (official per-100 g kcal/protein/fat; carbs worked out from the remaining calories)
  ["ITC Master Chef Chicken Seekh Kebab", 181, 15.5, 9.3, 9.1, "kebab", 30],
  ["ITC Master Chef Crunchy Chicken Nuggets", 228, 13.3, 13.3, 13.5, "nugget", 20],
  // Godrej Yummiez (pack labels as quoted by Open Food Facts / FatSecret; brand site offline)
  ["Godrej Yummiez Chicken Nuggets", 251, 21.7, 8.6, 14.5, "nugget", 20],
  ["Godrej Yummiez Chicken Lucknowi Seekh Kebab", 171, 15.7, 9.7, 7.5, "kebab", 30],
  ["Turkey breast, cooked", 135, 30, 0, 0.7, "slice", 28],
  ["Beef mince 85% lean, cooked", 250, 25.9, 0, 15.4, "portion", 100],
  ["Beef sirloin steak, lean, cooked", 196, 30, 0, 8, "steak", 170],
  ["Bacon, cooked", 541, 37, 1.4, 42, "slice", 8],
  ["Salmon, cooked", 206, 22, 0, 12.4, "fillet", 150],
  ["Tuna, canned in water, drained", 116, 25.5, 0, 0.8, "can", 120],
  ["White fish (cod), cooked", 105, 22.8, 0, 0.9, "fillet", 150],
  ["Prawns / shrimp, cooked", 99, 24, 0.2, 0.3, "portion", 100],
  ["Egg, whole", 143, 12.6, 0.7, 9.5, "egg", 50],
  ["Egg white", 52, 10.9, 0.7, 0.2, "white", 33],
  ["Paneer", 265, 18.3, 1.2, 20.8, "portion", 100],
  ["Tofu, firm", 144, 17.3, 2.8, 8.7, "portion", 100],
  ["Soya chunks, dry", 345, 52, 33, 0.5, "portion", 50],
  ["Whey protein powder", 400, 80, 8, 6, "scoop", 30],
  ["Greek yogurt, non-fat", 59, 10.3, 3.6, 0.4, "pot", 170],
  ["Greek yogurt, full-fat", 97, 9, 4, 5, "pot", 170],
  ["Plain yogurt / curd, whole milk", 61, 3.5, 4.7, 3.3, "bowl", 150],
  ["Cottage cheese, low-fat", 84, 11, 4.3, 2.3, "cup", 225],
  ["Cheddar cheese", 403, 24.9, 1.3, 33.1, "slice", 20],
  ["Milk, whole", 61, 3.2, 4.8, 3.3, "glass", 250, 1],
  ["Milk, skimmed", 34, 3.4, 5, 0.1, "glass", 250, 1],
  ["Lentils / dal, cooked", 116, 9, 20.1, 0.4, "bowl", 200],
  ["Chickpeas, cooked", 164, 8.9, 27.4, 2.6, "bowl", 165],
  ["Kidney beans / rajma, cooked", 127, 8.7, 22.8, 0.5, "bowl", 180],
  ["Mung bean sprouts", 30, 3, 5.9, 0.2, "cup", 100],
  ["Hummus", 166, 7.9, 14.3, 9.6, "tbsp", 15],
  ["White rice, cooked", 130, 2.7, 28.2, 0.3, "cup", 158],
  ["Brown rice, cooked", 112, 2.3, 23.5, 0.8, "cup", 195],
  ["Quinoa, cooked", 120, 4.4, 21.3, 1.9, "cup", 185],
  ["Oats, dry", 389, 16.9, 66.3, 6.9, "serving", 40],
  ["Roti / chapati, whole wheat", 297, 9.8, 46.4, 7.5, "roti", 40],
  ["Bread, white", 266, 7.6, 49.4, 3.3, "slice", 28],
  ["Bread, whole wheat", 252, 12.4, 42.7, 3.5, "slice", 32],
  ["Pasta, cooked", 158, 5.8, 30.9, 0.9, "cup", 140],
  ["Potato, boiled", 87, 1.9, 20.1, 0.1, "medium", 170],
  ["Sweet potato, baked", 90, 2, 20.7, 0.2, "medium", 130],
  ["Sweetcorn, boiled", 96, 3.4, 21, 1.5, "cob", 90],
  ["Cornflakes", 357, 7.5, 84, 0.4, "bowl", 30],
  ["Banana", 89, 1.1, 22.8, 0.3, "medium", 118],
  ["Apple", 52, 0.3, 13.8, 0.2, "medium", 182],
  ["Orange", 47, 0.9, 11.8, 0.1, "medium", 130],
  ["Mango", 60, 0.8, 15, 0.4, "cup sliced", 165],
  ["Grapes", 69, 0.7, 18.1, 0.2, "cup", 150],
  ["Dates", 277, 1.8, 75, 0.2, "date", 24],
  ["Raisins", 299, 3.1, 79.2, 0.5, "handful", 30],
  ["Avocado", 160, 2, 8.5, 14.7, "half", 100],
  ["Broccoli", 35, 2.4, 7.2, 0.4, "cup", 90],
  ["Spinach", 23, 2.9, 3.6, 0.4, "cup", 30],
  ["Lettuce / salad leaves", 15, 1.4, 2.9, 0.2, "bowl", 50],
  ["Tomato", 18, 0.9, 3.9, 0.2, "medium", 123],
  ["Onion", 40, 1.1, 9.3, 0.1, "medium", 110],
  ["Carrot", 41, 0.9, 9.6, 0.2, "medium", 61],
  ["Cucumber", 15, 0.7, 3.6, 0.1, "half", 150],
  ["Green peas, cooked", 84, 5.4, 15.6, 0.2, "cup", 160],
  ["Peanut butter", 588, 25, 20, 50, "tbsp", 16],
  ["Peanuts", 567, 25.8, 16.1, 49.2, "handful", 30],
  ["Almonds", 579, 21.2, 21.6, 49.9, "handful", 28],
  ["Cashews", 553, 18.2, 30.2, 43.9, "handful", 28],
  ["Walnuts", 654, 15.2, 13.7, 65.2, "handful", 28],
  ["Olive oil", 884, 0, 0, 100, "tbsp", 13.5],
  ["Cooking oil (any)", 884, 0, 0, 100, "tbsp", 13.5],
  ["Ghee", 900, 0, 0, 99.5, "tsp", 5],
  ["Butter", 717, 0.9, 0.1, 81.1, "tbsp", 14],
  ["Mayonnaise", 680, 1, 0.6, 75, "tbsp", 14],
  ["Honey", 304, 0.3, 82.4, 0, "tbsp", 21],
  ["Jam", 278, 0.4, 68.9, 0.1, "tbsp", 20],
  ["Sugar", 387, 0, 100, 0, "tsp", 4],
  ["Dark chocolate 70–85%", 598, 7.8, 45.9, 42.6, "square", 10],
  ["Milk chocolate", 535, 7.6, 59.4, 29.7, "bar", 45],
  ["Pizza, cheese", 266, 11.4, 33.3, 9.7, "slice", 107],
  ["French fries", 312, 3.4, 41, 15, "medium", 117],
  ["Orange juice", 45, 0.7, 10.4, 0.2, "glass", 250, 1],
  ["Cola", 42, 0, 10.6, 0, "can", 330, 1],
  ["Beer", 43, 0.5, 3.6, 0, "bottle", 330, 1],
  ["Coconut water", 19, 0.7, 3.7, 0.2, "glass", 250, 1],
  // More meat, fish and protein
  ["Chicken thigh, raw, boneless, skinless", 121, 19.7, 0, 4.1, "thigh", 100],
  ["Chicken, roast, with skin", 239, 27.3, 0, 13.6, "portion", 150],
  ["Mutton / goat, cooked, boneless", 143, 27, 0, 3, "portion", 100],
  ["Lamb leg, roasted", 258, 25.6, 0, 16.5, "portion", 100],
  ["Pork loin, roasted", 242, 27, 0, 14, "portion", 100],
  ["Ham, sliced", 145, 21, 1.5, 5.5, "slice", 28],
  ["Beef mince 95% lean, cooked", 164, 26, 0, 6.4, "portion", 100],
  ["Sardines, canned in oil, drained", 208, 24.6, 0, 11.5, "can", 92],
  ["Mackerel, cooked", 262, 24, 0, 17.8, "fillet", 110],
  ["Tilapia, cooked", 128, 26, 0, 2.7, "fillet", 120],
  ["Tempeh", 192, 20.3, 7.6, 10.8, "portion", 100],
  ["Edamame, cooked", 121, 11.9, 8.9, 5.2, "cup", 155],
  ["Skyr", 63, 11, 4, 0.2, "pot", 150],
  ["Mozzarella", 300, 22, 2.2, 22.4, "portion", 30],
  ["Parmesan, grated", 420, 29, 13.9, 28, "tbsp", 5],
  ["Feta", 264, 14.2, 4.1, 21.3, "portion", 30],
  ["Cream cheese", 342, 6, 4, 34, "tbsp", 15],
  ["Processed cheese slice", 330, 18, 6, 26, "slice", 20],
  ["Milk, toned / semi-skimmed", 50, 3.4, 4.9, 2, "glass", 250, 1],
  ["Milk, buffalo", 97, 3.8, 5.2, 6.9, "glass", 250, 1],
  ["Soy milk, unsweetened", 33, 3, 1.5, 1.8, "glass", 250, 1],
  ["Almond milk, unsweetened", 15, 0.6, 0.3, 1.2, "glass", 250, 1],
  ["Chocolate milk", 80, 3.2, 12, 2.3, "glass", 250, 1],
  ["Cream, heavy", 340, 2.8, 2.8, 36, "tbsp", 15],
  ["Ice cream, vanilla", 207, 3.5, 23.6, 11, "scoop", 66],
  // Raw staples (weigh before cooking)
  ["Lentils / dal, dry", 352, 24.6, 63, 1.1, "portion", 50],
  ["Moong dal, dry", 347, 24, 63, 1.2, "portion", 50],
  ["Chana dal, dry", 372, 20.8, 59.8, 5.6, "portion", 50],
  ["Kidney beans / rajma, dry", 333, 23.6, 60, 0.8, "portion", 50],
  ["Chickpeas / chana, dry", 378, 20.5, 63, 6, "portion", 50],
  ["Rice, white / basmati, dry", 360, 7.1, 79, 0.7, "portion", 75],
  ["Atta / whole wheat flour", 340, 13.2, 72, 2.5, "cup", 120],
  ["Besan / chickpea flour", 387, 22.4, 57.8, 6.7, "tbsp", 10],
  ["Sattu, roasted gram flour", 369, 22.5, 58, 5.2, "tbsp", 10],
  ["Makhana / fox nuts", 350, 9.7, 77, 0.1, "handful", 15],
  // Indian dishes (home recipes vary; treat as estimates)
  ["Chicken curry, boneless", 150, 14, 4, 9, "bowl", 250],
  ["Butter chicken", 180, 13, 6, 12, "bowl", 250],
  ["Chicken tikka", 150, 25, 3, 4.5, "piece", 30],
  ["Tandoori chicken, boneless", 160, 24, 3, 6, "portion", 100],
  ["Chicken biryani, boneless", 170, 8, 22, 5.5, "plate", 300],
  ["Veg biryani / pulao", 150, 3.5, 24, 4.5, "plate", 300],
  ["Mutton curry, boneless", 160, 13, 4, 10, "bowl", 250],
  ["Fish curry", 120, 12, 4, 6, "bowl", 250],
  ["Egg curry", 150, 8, 5, 11, "bowl", 250],
  ["Egg bhurji", 190, 11, 3, 15, "plate", 150],
  ["Palak paneer", 160, 7, 6, 12, "bowl", 200],
  ["Paneer butter masala", 220, 8, 8, 17, "bowl", 200],
  ["Chole / chana masala", 140, 6, 18, 5, "bowl", 200],
  ["Rajma masala", 120, 6, 16, 4, "bowl", 200],
  ["Dal tadka", 110, 5.5, 14, 3.5, "bowl", 200],
  ["Dal makhani", 150, 6, 15, 7.5, "bowl", 200],
  ["Sambar", 65, 3, 9, 2, "bowl", 200],
  ["Aloo sabzi", 110, 2, 15, 5, "bowl", 150],
  ["Mixed veg sabzi", 90, 2.5, 9, 5, "bowl", 150],
  ["Bhindi fry", 110, 2.5, 10, 7, "bowl", 150],
  ["Khichdi", 120, 4.5, 20, 2.5, "bowl", 250],
  ["Jeera rice", 160, 3, 28, 4, "cup", 160],
  ["Poha", 130, 2.5, 23, 3.5, "plate", 200],
  ["Upma", 140, 3.5, 21, 4.5, "plate", 200],
  ["Idli", 145, 4.5, 30, 0.4, "idli", 40],
  ["Dosa, plain", 165, 3.9, 28, 4, "dosa", 80],
  ["Masala dosa", 180, 4, 25, 7, "dosa", 180],
  ["Paratha, plain", 320, 7, 45, 13, "paratha", 70],
  ["Aloo paratha", 230, 5, 33, 9, "paratha", 120],
  ["Naan", 290, 9, 50, 5.1, "naan", 90],
  ["Puri", 350, 7, 45, 16, "puri", 25],
  ["Pav / bun", 280, 8.5, 50, 4.5, "pav", 40],
  ["Samosa", 290, 5, 31, 16, "samosa", 80],
  ["Pakora / bhaji", 300, 7, 28, 18, "piece", 20],
  ["Chicken momos, steamed", 190, 9, 24, 6, "momo", 30],
  ["Namkeen / bhujia", 540, 14, 47, 33, "handful", 30],
  ["Kheer", 135, 4, 20, 4.5, "bowl", 150],
  ["Gulab jamun", 330, 5, 50, 12, "piece", 40],
  ["Jalebi", 380, 2, 60, 15, "piece", 20],
  ["Lassi, sweet", 90, 3, 14, 2.5, "glass", 250, 1],
  ["Buttermilk / chaas", 25, 1.5, 2.5, 1, "glass", 250, 1],
  ["Masala chai, milk and sugar", 50, 1.5, 7, 1.7, "cup", 150, 1],
  // More carbs
  ["Oatmeal, cooked with water", 71, 2.5, 12, 1.5, "bowl", 234],
  ["Muesli", 370, 10, 66, 6, "bowl", 50],
  ["Granola", 471, 10, 64, 20, "serving", 50],
  ["Rice cakes", 387, 8, 82, 2.8, "cake", 9],
  ["Couscous, cooked", 112, 3.8, 23, 0.2, "cup", 157],
  ["Rice noodles, cooked", 108, 1.8, 24, 0.2, "cup", 175],
  ["Egg noodles, cooked", 138, 4.5, 25, 2.1, "cup", 160],
  ["Instant noodles, dry block", 440, 9, 62, 17, "pack", 70],
  ["Bagel, plain", 250, 10, 49, 1.5, "bagel", 98],
  ["Tortilla / wrap, wheat", 310, 8, 51, 8, "wrap", 45],
  ["Croissant", 406, 8.2, 45.8, 21, "croissant", 57],
  ["Glucose biscuits", 450, 6.5, 77, 12.5, "biscuit", 6],
  ["Digestive biscuits", 480, 7, 64, 21, "biscuit", 15],
  ["Popcorn, air-popped", 387, 13, 78, 4.5, "cup", 8],
  ["Potato chips", 536, 7, 53, 35, "packet", 30],
  // More fruit and veg
  ["Papaya", 43, 0.5, 10.8, 0.3, "cup", 145],
  ["Watermelon", 30, 0.6, 7.6, 0.2, "cup", 152],
  ["Pineapple", 50, 0.5, 13.1, 0.1, "cup", 165],
  ["Pomegranate seeds", 83, 1.7, 18.7, 1.2, "cup", 87],
  ["Strawberries", 32, 0.7, 7.7, 0.3, "cup", 150],
  ["Blueberries", 57, 0.7, 14.5, 0.3, "cup", 148],
  ["Guava", 68, 2.6, 14.3, 1, "guava", 55],
  ["Pear", 57, 0.4, 15.2, 0.1, "medium", 178],
  ["Kiwi", 61, 1.1, 14.7, 0.5, "kiwi", 70],
  ["Cauliflower", 25, 1.9, 5, 0.3, "cup", 100],
  ["Cabbage", 25, 1.3, 5.8, 0.1, "cup", 90],
  ["Bell pepper / capsicum", 31, 1, 6, 0.3, "pepper", 120],
  ["Mushrooms", 22, 3.1, 3.3, 0.3, "cup", 70],
  ["Okra / bhindi, raw", 33, 1.9, 7.5, 0.2, "cup", 100],
  ["Green beans", 31, 1.8, 7, 0.2, "cup", 100],
  ["Eggplant / brinjal", 25, 1, 5.9, 0.2, "cup", 80],
  ["Beetroot", 43, 1.6, 9.6, 0.2, "medium", 80],
  ["Zucchini", 17, 1.2, 3.1, 0.3, "medium", 200],
  ["Garlic", 149, 6.4, 33, 0.5, "clove", 3],
  // More nuts, seeds and fats
  ["Chia seeds", 486, 16.5, 42.1, 30.7, "tbsp", 12],
  ["Flaxseed, ground", 534, 18.3, 28.9, 42.2, "tbsp", 10],
  ["Pumpkin seeds", 559, 30.2, 10.7, 49, "handful", 28],
  ["Sunflower seeds", 584, 20.8, 20, 51.5, "handful", 28],
  ["Pistachios", 560, 20.2, 27.2, 45.3, "handful", 28],
  ["Almond butter", 614, 21, 18.8, 55.5, "tbsp", 16],
  ["Coconut, fresh", 354, 3.3, 15.2, 33.5, "piece", 45],
  ["Coconut, desiccated", 660, 6.9, 23.7, 64.5, "tbsp", 5],
  ["Coconut oil", 892, 0, 0, 99, "tbsp", 13.6],
  // Fast food, sauces and drinks
  ["Cheeseburger, fast food", 252, 13, 27, 10.5, "burger", 119],
  ["Fried chicken, breaded", 260, 21, 9, 16, "piece", 120],
  ["Chicken wrap / shawarma", 200, 12, 20, 8, "wrap", 250],
  ["Ketchup", 101, 1, 27, 0.1, "tbsp", 17],
  ["Soy sauce", 53, 8.1, 4.9, 0.6, "tbsp", 16],
  ["Jaggery", 383, 0.4, 98, 0.1, "piece", 10],
  ["Black coffee", 2, 0.3, 0, 0, "cup", 240, 1],
  ["Apple juice", 46, 0.1, 11.3, 0.1, "glass", 250, 1],
  ["Sports drink", 26, 0, 6.4, 0, "bottle", 500, 1],
  ["Energy drink", 45, 0, 11, 0, "can", 250, 1],
  ["Wine, red", 85, 0.1, 2.6, 0, "glass", 150, 1],
  ["Spirits (whisky, vodka, rum)", 231, 0, 0, 0, "shot", 30, 1],
  // Nando's (Australia, nandos.com.au, per 100 g derived from the listed serve weight)
  ["Nando's PERi-PERi chicken, half", 155, 23.5, 0.2, 6.7, "half chicken", 460],
  ["Nando's PERi-PERi chicken, quarter", 155, 23.5, 0.2, 6.7, "quarter (approx.)", 230],
  ["Nando's PERi-PERi chicken, whole", 155, 23.4, 0.2, 6.7, "whole chicken", 889],
  ["Nando's grilled chicken tenders", 138, 24.8, 0.4, 4.1, "4 tenders", 160],
  ["Nando's Supremo chicken wrap", 195, 12.6, 15.8, 8.7, "wrap", 332],
  ["Nando's PERi-PERi chips", 233, 3.9, 31.9, 9.3, "regular", 140],
  // Indian meat, fish and egg dishes (typical recipes; treat as estimates)
  ["Chicken tikka masala", 160, 13, 6, 9.5, "bowl", 250],
  ["Kadai chicken", 165, 15, 5, 9.5, "bowl", 250],
  ["Chicken korma", 190, 13, 6, 13, "bowl", 250],
  ["Chicken chettinad", 170, 15, 5, 10, "bowl", 250],
  ["Chicken do pyaza", 150, 13, 6, 8, "bowl", 250],
  ["Chicken saagwala", 135, 13, 4, 7.5, "bowl", 250],
  ["Chicken 65", 260, 20, 10, 15.5, "plate", 150],
  ["Chilli chicken, dry", 230, 17, 12, 13, "plate", 200],
  ["Chicken manchurian, gravy", 180, 12, 10, 10, "bowl", 250],
  ["Chicken lollipop, dry (with bone)", 260, 17, 12, 16, "piece", 45],
  ["Chicken malai tikka", 190, 22, 3, 10, "piece", 30],
  ["Chicken reshmi kebab", 180, 21, 3, 9.5, "piece", 35],
  ["Chicken seekh kebab", 210, 18, 4, 13.5, "kebab", 45],
  ["Mutton seekh kebab", 250, 17, 4, 18.5, "kebab", 45],
  ["Galouti kebab", 270, 16, 6, 20, "piece", 40],
  ["Tangdi kebab", 190, 23, 3, 9.5, "leg", 110],
  ["Chicken kathi roll", 230, 12, 25, 9, "roll", 200],
  ["Delhi street chicken shawarma, small", 230, 11, 24, 10, "roll", 150],
  ["Delhi street chicken shawarma, large / double chicken", 230, 14, 20, 10.5, "roll", 250],
  ["Egg roll", 230, 9, 26, 10, "roll", 150],
  ["Chicken momos, fried", 260, 9, 26, 13, "momo", 30],
  ["Chicken fried rice", 170, 7, 24, 5, "plate", 300],
  ["Egg biryani", 160, 6, 22, 5.5, "plate", 300],
  ["Mutton biryani, boneless", 185, 9, 21, 7.5, "plate", 300],
  ["Mutton rogan josh", 170, 14, 4, 11, "bowl", 250],
  ["Mutton korma", 210, 14, 5, 15, "bowl", 250],
  ["Laal maas", 200, 15, 3, 14, "bowl", 250],
  ["Mutton keema", 200, 15, 5, 13.5, "bowl", 200],
  ["Keema matar", 175, 13, 8, 10, "bowl", 200],
  ["Nihari", 170, 14, 3, 11.5, "bowl", 250],
  ["Haleem", 160, 10, 14, 7, "bowl", 250],
  ["Pork vindaloo", 190, 15, 5, 12.5, "bowl", 250],
  ["Goan fish curry, coconut", 130, 11, 4, 8, "bowl", 250],
  ["Prawn curry", 130, 12, 5, 7, "bowl", 250],
  ["Fish fry, masala / rava", 220, 20, 8, 12, "piece", 100],
  ["Amritsari fish", 240, 18, 12, 13.5, "piece", 60],
  ["Fish tikka", 150, 22, 3, 5.5, "piece", 40],
  ["Tandoori prawns", 130, 22, 3, 3.5, "portion", 150],
  // Momos, Indo-Chinese, street food and sweets (typical recipes; estimates)
  ["Veg momos, steamed", 150, 4, 24, 4, "momo", 30],
  ["Veg momos, fried", 230, 4.5, 27, 11.5, "momo", 30],
  ["Paneer momos, steamed", 190, 8, 22, 8, "momo", 30],
  ["Chicken tandoori momos", 220, 10, 22, 10, "momo", 30],
  ["Chicken kurkure momos", 280, 9, 28, 15, "momo", 30],
  ["Momo chutney, red", 60, 1.5, 8, 2.5, "tbsp", 15],
  ["Chicken lollipop, gravy (with bone)", 210, 14, 12, 12, "piece", 60],
  ["Drums of heaven (with bone)", 250, 16, 14, 15, "piece", 50],
  ["Chilli chicken, gravy", 160, 12, 9, 8.5, "bowl", 250],
  ["Crispy chicken, Indo-Chinese", 280, 18, 18, 15, "plate", 200],
  ["Chicken pakora", 270, 18, 12, 17, "piece", 25],
  ["Chilli paneer, dry", 260, 12, 12, 18, "plate", 200],
  ["Gobi manchurian, dry", 200, 3.5, 22, 11, "plate", 200],
  ["Veg manchurian, gravy", 130, 3, 14, 7, "bowl", 250],
  ["Honey chilli potato", 260, 3, 35, 12.5, "plate", 200],
  ["Veg hakka noodles", 160, 4, 25, 5, "plate", 300],
  ["Chicken hakka noodles", 175, 8, 22, 6, "plate", 300],
  ["Schezwan fried rice, veg", 170, 3.5, 28, 5, "plate", 300],
  ["Egg fried rice", 165, 5.5, 25, 5, "plate", 300],
  ["American chop suey", 190, 6, 28, 6, "plate", 300],
  ["Chicken spring roll", 230, 9, 24, 11, "roll", 70],
  ["Veg spring roll", 220, 4, 27, 11, "roll", 60],
  ["Chicken thukpa", 75, 5, 9, 2, "bowl", 400],
  ["Chicken sweet corn soup", 55, 3.5, 7, 1.5, "bowl", 250],
  ["Chicken manchow soup", 60, 4, 7, 2, "bowl", 250],
  ["Hot and sour soup, veg", 45, 1.5, 7, 1.2, "bowl", 250],
  ["Fish fingers, fried", 260, 14, 20, 14, "finger", 30],
  ["Prawn koliwada", 240, 16, 14, 13, "plate", 150],
  ["Butter garlic prawns", 190, 18, 3, 12, "plate", 150],
  ["Chicken afghani", 200, 20, 3, 12, "bowl", 200],
  ["Chicken changezi", 200, 15, 5, 13, "bowl", 250],
  ["Chicken kosha", 175, 15, 5, 10.5, "bowl", 250],
  ["Chicken sukka", 200, 18, 5, 12, "bowl", 150],
  ["Kerala chicken stew", 120, 9, 5, 7.5, "bowl", 250],
  ["Kerala beef fry", 230, 22, 5, 13.5, "plate", 150],
  ["Pav bhaji, bhaji only", 110, 2.5, 14, 5, "bowl", 200],
  ["Vada pav", 290, 6, 40, 12, "vada pav", 150],
  ["Misal, without pav", 150, 6, 15, 7, "bowl", 250],
  ["Pani puri", 150, 3, 25, 4.5, "puri", 20],
  ["Bhel puri", 180, 4.5, 30, 5, "plate", 150],
  ["Sev puri", 270, 6, 32, 13, "plate", 120],
  ["Dahi puri", 190, 4.5, 25, 8, "plate", 150],
  ["Papdi chaat", 220, 5, 28, 10, "plate", 150],
  ["Aloo tikki chaat", 180, 4, 25, 7.5, "plate", 200],
  ["Chole bhature", 290, 7.5, 33, 14.5, "plate", 350],
  ["Bhatura", 330, 7.5, 45, 13.5, "bhatura", 80],
  ["Kulcha", 290, 8, 50, 6, "kulcha", 80],
  ["Kachori", 400, 7, 40, 24, "kachori", 60],
  ["Dhokla", 160, 6, 25, 4, "piece", 30],
  ["Medu vada", 260, 8, 25, 14, "vada", 50],
  ["Uttapam", 160, 4, 26, 4.5, "uttapam", 150],
  ["Rava dosa", 200, 3.5, 28, 8, "dosa", 100],
  ["Appam", 120, 2, 24, 1.5, "appam", 60],
  ["Malabar parotta", 330, 7, 45, 14, "parotta", 80],
  ["Rasgulla", 190, 4, 40, 1.7, "piece", 50],
  ["Rasmalai", 220, 6, 28, 9.5, "piece", 60],
  ["Gajar halwa", 270, 5, 35, 12.5, "bowl", 150],
  ["Kaju katli", 460, 9, 55, 23, "piece", 15],
  ["Besan ladoo", 480, 9, 50, 27.5, "ladoo", 35],
  ["Motichoor ladoo", 420, 5, 55, 20, "ladoo", 30],
  ["Shrikhand", 250, 6, 40, 7, "bowl", 100]
].map(a => ({ n: a[0], k: a[1], p: a[2], c: a[3], f: a[4], sl: a[5], sg: a[6], ml: !!a[7], src: "USDA" }));
// Chain menu items, per item as served: [name, kcal, protein, carbs, fat, unit].
// Stored ×100 so the per-100 maths above works with "1 unit" = 1 g.
const PER = [
  // KFC India (KFC Nutrition & Allergen booklet V6, March 2026, via yourtrainer.in)
  ["KFC Hot & Crispy chicken", 320, 19, 16, 20, "piece"],
  ["KFC Hot & Crispy leg piece", 288, 18, 17, 17, "piece"],
  ["KFC Peri Peri leg piece", 299, 18, 19, 17, "piece"],
  ["KFC Smoky Grilled chicken", 171, 21, 8, 6, "piece"],
  ["KFC Grilled leg piece", 338, 34, 15, 17, "piece"],
  ["KFC Hot Wings", 125, 5.5, 8, 8, "wing"],
  ["KFC Boneless Strips", 117, 9, 7, 7, "strip"],
  ["KFC Peri Peri Strips", 135, 8.5, 9, 8, "strip"],
  ["KFC Zinger fillet", 359, 18, 34, 18, "fillet"],
  ["KFC Popcorn chicken, regular", 306, 17, 21, 18, "regular"],
  ["KFC Popcorn chicken, medium", 476, 27, 32, 28, "medium"],
  ["KFC Popcorn chicken, large", 646, 36, 44, 38, "large"],
  ["KFC Classic Zinger burger", 612, 27, 63, 29, "burger"],
  ["KFC Spicy Zinger burger", 439, 28, 47, 16, "burger"],
  ["KFC Zinger Pro burger", 529, 29, 41, 29, "burger"],
  ["KFC Classic Chicken Krisper burger", 405, 17, 47, 17, "burger"],
  ["KFC Spicy Chicken Krisper burger", 342, 17, 49, 8, "burger"],
  ["KFC Chicken Longer burger", 356, 12, 37, 18, "burger"],
  ["KFC Egg burger", 281, 13, 31, 12, "burger"],
  ["KFC Loaded Egg burger", 497, 32, 46, 23, "burger"],
  ["KFC Veg Zinger burger", 619, 14, 83, 25, "burger"],
  ["KFC Paneer Zinger burger", 643, 24, 56, 37, "burger"],
  ["KFC Double Down", 590, 38, 34, 34, "burger"],
  ["KFC Chicken Shawarma", 452, 17, 51, 25, "roll"],
  ["KFC Classic Chicken Roll", 461, 14, 57, 20, "roll"],
  ["KFC Double Chicken Roll", 526, 23, 51, 27, "roll"],
  ["KFC Veg Roll", 447, 8, 55, 22, "roll"],
  ["KFC Chizza", 473, 36, 29, 23, "chizza"],
  ["KFC Classic Chicken Rice Bowl", 547, 36, 61, 18, "bowl"],
  ["KFC Smoky Chicken Rice Bowl", 418, 24, 65, 8, "bowl"],
  ["KFC Popcorn Chicken Rice Bowl", 615, 24, 88, 19, "bowl"],
  ["KFC Veg Rice Bowl", 418, 9, 76, 9, "bowl"],
  ["KFC Fries, regular", 224, 5, 28, 11, "regular"],
  ["KFC Fries, medium", 299, 7, 37, 14, "medium"],
  ["KFC Fries, large", 404, 9, 50, 19, "large"],
  ["KFC Choco Lava Cake", 343, 6, 34, 21, "cake"],
  // McDonald's India (Nutritional Info chart, April 2024, West & South; via yourtrainer.in, checked against mcdindia.com)
  ["McDonald's McAloo Tikki burger", 340, 8.5, 50.3, 11.3, "burger"],
  ["McDonald's McAloo Tikki double patty", 472, 10.9, 66.5, 17.4, "burger"],
  ["McDonald's Mexican McAloo Tikki, whole wheat bun", 351, 8, 45.7, 14.2, "burger"],
  ["McDonald's McVeggie burger", 402, 10.2, 56.5, 13.8, "burger"],
  ["McDonald's McVeggie double patty", 570, 13.4, 78.1, 21, "burger"],
  ["McDonald's Veg Surprise burger", 356, 7.7, 45.9, 15.6, "burger"],
  ["McDonald's Corn & Cheese burger", 512, 15.3, 57, 23.5, "burger"],
  ["McDonald's Cheese Italian Veg burger", 486, 15.7, 58.1, 19.8, "burger"],
  ["McDonald's McSpicy Paneer burger", 653, 20.3, 52.3, 39.5, "burger"],
  ["McDonald's McSpicy Deluxe Paneer burger", 678, 23.5, 53.6, 40.1, "burger"],
  ["McDonald's Piri Piri McSpicy Paneer burger", 597, 15.1, 53, 35.2, "burger"],
  ["McDonald's McSpicy Premium Veg burger", 636, 22.7, 43.8, 40.1, "burger"],
  ["McDonald's Triple Cheese burger, veg", 536, 20.1, 56.6, 23.8, "burger"],
  ["McDonald's McCheese burger, veg", 645, 14.1, 73.3, 33.6, "burger"],
  ["McDonald's Veg Maharaja Mac", 833, 24.2, 93.8, 37.9, "burger"],
  ["McDonald's McEgg burger", 298, 12.2, 32.5, 13, "burger"],
  ["McDonald's McChicken burger", 401, 15.7, 48, 15.7, "burger"],
  ["McDonald's McChicken double patty", 568, 24.2, 60.9, 24.7, "burger"],
  ["McDonald's Chicken Surprise burger", 340, 12.3, 40.5, 14.5, "burger"],
  ["McDonald's Chicken Kebab burger", 357, 8.6, 47.9, 14, "burger"],
  ["McDonald's Cheese Italian Chicken burger", 365, 18.2, 38, 14.8, "burger"],
  ["McDonald's Grilled Chicken & Cheese burger", 447, 20.3, 38.5, 22.9, "burger"],
  ["McDonald's McSpicy Chicken burger", 452, 21.5, 46.1, 19.4, "burger"],
  ["McDonald's McSpicy Deluxe Chicken burger", 480, 21.8, 49.4, 20.7, "burger"],
  ["McDonald's McSpicy Chicken double patty", 670, 35.8, 57.2, 32, "burger"],
  ["McDonald's McSpicy Deluxe Chicken double patty", 698, 36.1, 60.5, 33.4, "burger"],
  ["McDonald's McSpicy Premium Chicken burger", 623, 31.7, 41.4, 35.6, "burger"],
  ["McDonald's Triple Cheese burger, chicken", 469, 25, 37.8, 23.3, "burger"],
  ["McDonald's McCheese burger, chicken", 814, 26.6, 76.2, 45.3, "burger"],
  ["McDonald's Chicken Maharaja Mac", 695, 33.9, 55.2, 36.7, "burger"],
  ["McDonald's Filet-O-Fish", 348, 15.4, 38.9, 14.2, "burger"],
  ["McDonald's Spicy Paneer Wrap", 727, 21.2, 63.6, 43, "wrap"],
  ["McDonald's Salad Wrap", 402, 9.7, 50.7, 18.2, "wrap"],
  ["McDonald's Spicy Chicken Wrap", 567, 23.7, 57.1, 26.9, "wrap"],
  ["McDonald's McSpicy Fried Chicken", 249, 17.3, 12.7, 14.3, "piece"],
  ["McDonald's Crispy Fried Chicken", 287, 17.2, 22.4, 14.3, "piece"],
  ["McDonald's Chicken McNuggets", 42.5, 2.5, 2.6, 2.4, "nugget"],
  ["McDonald's Piri Piri Chicken Wings", 120.5, 6.5, 7.5, 7.2, "wing"],
  ["McDonald's Veg Nuggets", 66.5, 1.5, 6, 4, "nugget"],
  ["McDonald's Veg McMuffin", 309, 10.2, 38.9, 11.8, "muffin"],
  ["McDonald's Double Cheese McMuffin", 274, 9.6, 29, 12.8, "muffin"],
  ["McDonald's Spicy Egg McMuffin", 278, 11.5, 31.4, 11.8, "muffin"],
  ["McDonald's Egg McMuffin", 283, 14.1, 28.1, 12.3, "muffin"],
  ["McDonald's Sausage McMuffin", 281, 16.3, 28.6, 10.8, "muffin"],
  ["McDonald's Sausage McMuffin with Egg", 354, 22.5, 28.9, 15.9, "muffin"],
  ["McDonald's Hotcakes with maple syrup", 433, 8.6, 68, 14, "serving"],
  ["McDonald's Hash Brown", 140, 1.9, 15.6, 7.3, "hash brown"],
  ["McDonald's Fries, regular", 225, 3.4, 27.1, 10.4, "regular"],
  ["McDonald's Fries, medium", 318, 4.8, 38.3, 14.7, "medium"],
  ["McDonald's Fries, large", 449, 6.8, 54.2, 20.8, "large"],
  ["McDonald's Classic Cheese Fries", 619, 10.4, 58.2, 36, "serving"],
  ["McDonald's Salsa Cheese Fries", 560, 10.4, 59.7, 28.7, "serving"],
  ["McDonald's Pizza McPuff", 228, 5.5, 24.8, 11.4, "McPuff"],
  ["McDonald's Sweet Corn", 90, 2.9, 15.1, 2, "cup"],
  ["McDonald's Soft Serve Cone", 100, 2.3, 17.7, 2.2, "cone"],
  ["McDonald's McSwirl ChocoDip", 175, 3, 23.4, 7.5, "cone"],
  ["McDonald's McFlurry Oreo, regular", 234, 4.1, 37.6, 7.4, "cup"],
  ["McDonald's KitKat McFlurry, regular", 210, 3.5, 27.2, 9.6, "cup"],
  ["McDonald's Hot Fudge Sundae", 122, 2.3, 19.2, 4, "cup"],
  ["McDonald's Blueberry Cheesecake", 312, 4.6, 39.3, 15.2, "slice"],
  ["McDonald's Chocolate Express Cake", 366, 6.2, 45.8, 17.6, "slice"],
  ["McDonald's Coca-Cola, medium", 151, 0, 37.8, 0, "medium"],
  ["McDonald's Cappuccino, regular", 184, 8.8, 16.7, 10, "cup"],
  ["McDonald's Latte, regular", 190, 9.1, 17.2, 10.4, "cup"],
  ["McDonald's Iced Americano", 23, 0.9, 4.6, 0.1, "cup"],
  ["McDonald's Classic Cold Coffee", 392, 6.1, 54.2, 17.1, "cup"],
  ["McDonald's Chocolate Shake", 400, 6, 69.8, 11.2, "cup"],
  ["McDonald's Mango Smoothie", 301, 4, 60.7, 4.6, "cup"],
  ["McDonald's Lemon Ice Tea", 147, 0.4, 37, 0.2, "cup"],
  ["McDonald's Hot Chocolate, regular", 297, 7.7, 48.4, 8.8, "cup"],
  // Domino's India (nutritional information sheet, 2022). Medium = 6 slices, regular = 4 slices.
  ["Domino's Margherita, medium, hand tossed", 195, 7, 24.3, 7.7, "slice"],
  ["Domino's Margherita, regular, hand tossed", 688, 24, 88, 26, "pizza"],
  ["Domino's Margherita, medium, cheese burst", 258, 9.3, 29.7, 11, "slice"],
  ["Domino's Cheese n Corn, medium, hand tossed", 200, 7.3, 25.3, 7.7, "slice"],
  ["Domino's Cheese n Corn, regular, hand tossed", 709, 24, 92, 26, "pizza"],
  ["Domino's Cheese n Corn, medium, cheese burst", 263, 9.3, 30.7, 11, "slice"],
  ["Domino's Cheese n Tomato, medium, hand tossed", 197, 7, 24.7, 7.7, "slice"],
  ["Domino's Cheese n Tomato, regular, hand tossed", 695, 24, 89, 26, "pizza"],
  ["Domino's Cheese n Tomato, medium, cheese burst", 260, 9.3, 30.3, 11, "slice"],
  ["Domino's Moroccan Spice Pasta Pizza (veg), medium, hand tossed", 255, 5.7, 26.7, 14.3, "slice"],
  ["Domino's Moroccan Spice Pasta Pizza (veg), regular, hand tossed", 899, 20, 95, 49, "pizza"],
  ["Domino's Moroccan Spice Pasta Pizza (veg), medium, cheese burst", 318, 8, 32, 17.7, "slice"],
  ["Domino's Achari Do Pyaza, medium, hand tossed", 215, 7.3, 25, 9.3, "slice"],
  ["Domino's Achari Do Pyaza, regular, hand tossed", 735, 24, 89, 31, "pizza"],
  ["Domino's Achari Do Pyaza, medium, cheese burst", 278, 9.7, 30.3, 12.7, "slice"],
  ["Domino's Fresh Veggie, medium, hand tossed", 199, 7.3, 25, 7.7, "slice"],
  ["Domino's Fresh Veggie, regular, hand tossed", 701, 25, 90, 26, "pizza"],
  ["Domino's Fresh Veggie, medium, cheese burst", 262, 9.7, 30.3, 11, "slice"],
  ["Domino's Double Cheese Margherita, medium, hand tossed", 205, 8, 24.3, 8.3, "slice"],
  ["Domino's Double Cheese Margherita, regular, hand tossed", 735, 28, 89, 29, "pizza"],
  ["Domino's Double Cheese Margherita, medium, cheese burst", 266, 9.7, 31.3, 11, "slice"],
  ["Domino's Farmhouse, medium, hand tossed", 206, 7.7, 25.3, 8, "slice"],
  ["Domino's Farmhouse, regular, hand tossed", 727, 25, 92, 28, "pizza"],
  ["Domino's Farmhouse, medium, cheese burst", 269, 9.7, 30.7, 11.7, "slice"],
  ["Domino's Mexican Green Wave, medium, hand tossed", 201, 7.3, 25.3, 7.7, "slice"],
  ["Domino's Mexican Green Wave, regular, hand tossed", 707, 25, 91, 26, "pizza"],
  ["Domino's Mexican Green Wave, medium, cheese burst", 263, 9.7, 30.7, 11, "slice"],
  ["Domino's Veggie Paradise, medium, hand tossed", 203, 7.3, 25.3, 8, "slice"],
  ["Domino's Veggie Paradise, regular, hand tossed", 715, 24, 91, 28, "pizza"],
  ["Domino's Veggie Paradise, medium, cheese burst", 266, 9.7, 30.7, 11.7, "slice"],
  ["Domino's Peppy Paneer, medium, hand tossed", 240, 10, 25, 11, "slice"],
  ["Domino's Peppy Paneer, regular, hand tossed", 857, 34, 91, 39, "pizza"],
  ["Domino's Peppy Paneer, medium, cheese burst", 303, 12, 30.7, 14.3, "slice"],
  ["Domino's Creamy Tomato Pasta Pizza (veg), medium, hand tossed", 228, 5.7, 27.7, 10.7, "slice"],
  ["Domino's Creamy Tomato Pasta Pizza (veg), medium, cheese burst", 291, 8, 33, 14.3, "slice"],
  ["Domino's Deluxe Veggie, medium, hand tossed", 235, 9.3, 26, 10.3, "slice"],
  ["Domino's Deluxe Veggie, regular, hand tossed", 830, 31, 94, 36, "pizza"],
  ["Domino's Deluxe Veggie, medium, cheese burst", 297, 11.7, 31.3, 13.7, "slice"],
  ["Domino's Veg Extravaganza, medium, hand tossed", 232, 9.3, 26.3, 9.7, "slice"],
  ["Domino's Veg Extravaganza, regular, hand tossed", 789, 29, 95, 32, "pizza"],
  ["Domino's Veg Extravaganza, medium, cheese burst", 296, 11.7, 31.7, 13.3, "slice"],
  ["Domino's Indi Tandoori Paneer, medium, hand tossed", 269, 8.7, 26.7, 14, "slice"],
  ["Domino's Indi Tandoori Paneer, regular, hand tossed", 952, 30, 97, 49, "pizza"],
  ["Domino's Indi Tandoori Paneer, medium, cheese burst", 331, 11, 32, 17.3, "slice"],
  ["Domino's Paneer Makhani, medium, hand tossed", 268, 10.3, 25.3, 13.7, "slice"],
  ["Domino's Paneer Makhani, regular, hand tossed", 983, 38, 93, 51, "pizza"],
  ["Domino's Paneer Makhani, medium, cheese burst", 330, 12.7, 30.7, 17, "slice"],
  ["Domino's 5 Pepper, medium, hand tossed", 200, 7.3, 25, 7.7, "slice"],
  ["Domino's 5 Pepper, regular, hand tossed", 703, 24, 90, 26, "pizza"],
  ["Domino's 5 Pepper, medium, cheese burst", 263, 9.7, 30.3, 11, "slice"],
  ["Domino's Unthinkable Pizza, medium, hand tossed", 240, 9.3, 26.3, 10.7, "slice"],
  ["Domino's Unthinkable Pizza, regular, hand tossed", 842, 31, 95, 37, "pizza"],
  ["Domino's Unthinkable Pizza, medium, cheese burst", 302, 11.7, 31.7, 14, "slice"],
  ["Domino's Kadhai Paneer, medium, hand tossed", 261, 10, 25.7, 13, "slice"],
  ["Domino's Kadhai Paneer, regular, hand tossed", 851, 30, 92, 40, "pizza"],
  ["Domino's Kadhai Paneer, medium, cheese burst", 324, 12.3, 31.3, 16.3, "slice"],
  ["Domino's 4 Cheese Pizza, medium, hand tossed", 212, 8.7, 24, 8.7, "slice"],
  ["Domino's 4 Cheese Pizza, regular, hand tossed", 739, 30, 87, 29, "pizza"],
  ["Domino's Cheese Dominator, medium, hand tossed", 216, 10, 24, 9, "slice"],
  ["Domino's Cheese Dominator, regular, hand tossed", 817, 38, 88, 34, "pizza"],
  ["Domino's Chicken Sausage, medium, hand tossed", 218, 8.7, 25.3, 9, "slice"],
  ["Domino's Chicken Sausage, regular, hand tossed", 767, 29, 91, 31, "pizza"],
  ["Domino's Chicken Sausage, medium, cheese burst", 281, 11, 30.7, 12.3, "slice"],
  ["Domino's Keema Do Pyaza, medium, hand tossed", 215, 8.3, 25.3, 8.7, "slice"],
  ["Domino's Keema Do Pyaza, regular, hand tossed", 737, 27, 90, 29, "pizza"],
  ["Domino's Keema Do Pyaza, medium, cheese burst", 278, 10.7, 31, 12, "slice"],
  ["Domino's Pepper Barbeque Chicken, medium, hand tossed", 211, 9, 25, 8, "slice"],
  ["Domino's Pepper Barbeque Chicken, regular, hand tossed", 738, 30, 90, 28, "pizza"],
  ["Domino's Pepper Barbeque Chicken, medium, cheese burst", 273, 11.3, 30.3, 11.7, "slice"],
  ["Domino's Moroccan Spice Pasta Pizza (non-veg), medium, hand tossed", 268, 8.3, 26.7, 14.3, "slice"],
  ["Domino's Moroccan Spice Pasta Pizza (non-veg), regular, hand tossed", 940, 20, 96, 49, "pizza"],
  ["Domino's Moroccan Spice Pasta Pizza (non-veg), medium, cheese burst", 331, 10.7, 32.3, 18, "slice"],
  ["Domino's Pepper BBQ Chicken & Onion, medium, hand tossed", 213, 9.3, 25.3, 8, "slice"],
  ["Domino's Pepper BBQ Chicken & Onion, regular, hand tossed", 746, 31, 91, 28, "pizza"],
  ["Domino's Pepper BBQ Chicken & Onion, medium, cheese burst", 276, 11.7, 30.7, 11.7, "slice"],
  ["Domino's Creamy Tomato Pasta Pizza (non-veg), medium, hand tossed", 231, 6.7, 27.7, 10.7, "slice"],
  ["Domino's Creamy Tomato Pasta Pizza (non-veg), regular, hand tossed", 869, 27, 100, 41, "pizza"],
  ["Domino's Creamy Tomato Pasta Pizza (non-veg), medium, cheese burst", 294, 9, 33, 14, "slice"],
  ["Domino's Chicken Fiesta, medium, hand tossed", 211, 9.7, 24.7, 8, "slice"],
  ["Domino's Chicken Fiesta, regular, hand tossed", 730, 30, 89, 27, "pizza"],
  ["Domino's Chicken Fiesta, medium, cheese burst", 274, 12, 30.3, 11.3, "slice"],
  ["Domino's Chicken Golden Delight, medium, hand tossed", 229, 9.7, 25.7, 9.3, "slice"],
  ["Domino's Chicken Golden Delight, regular, hand tossed", 733, 31, 91, 27, "pizza"],
  ["Domino's Chicken Golden Delight, medium, cheese burst", 292, 12.7, 31, 12.7, "slice"],
  ["Domino's Chicken Dominator, medium, hand tossed", 243, 12, 25.7, 9.7, "slice"],
  ["Domino's Chicken Dominator, regular, hand tossed", 801, 38, 91, 32, "pizza"],
  ["Domino's Chicken Dominator, medium, cheese burst", 305, 12.3, 31.3, 13, "slice"],
  ["Domino's Non-veg Supreme, medium, hand tossed", 226, 10.7, 25.3, 8.7, "slice"],
  ["Domino's Non-veg Supreme, regular, hand tossed", 773, 33, 91, 30, "pizza"],
  ["Domino's Non-veg Supreme, medium, cheese burst", 289, 13, 31, 12.3, "slice"],
  ["Domino's Chicken Pepperoni, medium, hand tossed", 220, 10.3, 24.7, 9.7, "slice"],
  ["Domino's Chicken Pepperoni, regular, hand tossed", 753, 32, 89, 32, "pizza"],
  ["Domino's Chicken Pepperoni, medium, cheese burst", 283, 12.7, 30.3, 13.3, "slice"],
  ["Domino's Indi Chicken Tikka, medium, hand tossed", 246, 9.7, 25.7, 11.3, "slice"],
  ["Domino's Indi Chicken Tikka, regular, hand tossed", 859, 33, 93, 39, "pizza"],
  ["Domino's Indi Chicken Tikka, medium, cheese burst", 265, 8.7, 29, 12.3, "slice"],
  ["Domino's Garlic Breadsticks", 144, 2.5, 17, 7, "stick"],
  ["Domino's Stuffed Garlic Bread", 144, 4.5, 21.5, 9.5, "piece"],
  ["Domino's Paneer Tikka Stuffed Garlic Bread", 215, 5, 22, 11.5, "piece"],
  ["Domino's Chicken Pepperoni Stuffed Garlic Bread", 187, 5, 21, 9.5, "piece"],
  ["Domino's Taco Mexicana, veg", 248, 4.5, 29.5, 12.5, "taco"],
  ["Domino's Taco Mexicana, non-veg", 219, 4.5, 28.5, 9.5, "taco"],
  ["Domino's Roasted Chicken Wings, peri-peri", 412, 21, 52, 13, "serving"],
  ["Domino's Roasted Chicken Wings, hot sauce", 439, 21, 59, 13, "serving"],
  ["Domino's Chicken Meatballs, peri-peri", 205, 18, 14, 9, "serving"],
  ["Domino's Boneless Chicken Wings, peri-peri", 253, 23, 18, 10, "serving"],
  ["Domino's Potato Cheese Shots", 144, 3, 16, 6, "serving"],
  ["Domino's Zingy Parcel, veg", 230, 6, 24, 12, "parcel"],
  ["Domino's Zingy Parcel, non-veg", 208, 5, 24, 10, "parcel"],
  ["Domino's Choco Lava Cake", 327, 6, 47, 13, "cake"],
  ["Domino's Brownie Fantasy", 372, 5, 53, 16, "serving"],
  ["Domino's Creamy Tomato Pasta, veg", 440, 7, 54, 22, "bowl"],
  ["Domino's Creamy Tomato Pasta, non-veg", 467, 11, 55, 23, "bowl"],
  ["Domino's Tikka Masala Pasta, veg", 501, 11, 57, 25, "bowl"],
  ["Domino's Tikka Masala Pasta, non-veg", 453, 14, 55, 20, "bowl"],
  ["Domino's Cheesy Jalapeno Pasta, veg", 523, 8, 50, 32, "bowl"],
  ["Domino's Cheesy Jalapeno Pasta, non-veg", 549, 12, 50, 33, "bowl"],
  ["Domino's Burger Pizza, classic veg", 356, 12, 37, 18, "burger"],
  ["Domino's Burger Pizza, premium veg", 455, 18, 38, 26, "burger"],
  ["Domino's Burger Pizza, classic non-veg", 390, 19, 38, 18, "burger"]
].map(a => ({ n: a[0], k: a[1] * 100, p: a[2] * 100, c: a[3] * 100, f: a[4] * 100, sl: a[5], sg: 1, u: a[5], src: "chain" }));

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const today = () => { const t = new Date(); return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0") };
const r1 = x => Math.round(x * 10) / 10;
const num = (v, max = 5000) => { const x = +v; return isFinite(x) && x >= 0 && x <= max ? x : 0 };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch (e) { return false } };

let log = load("pl8-diet", {});        // { "YYYY-MM-DD": [{id,n,g,k,p,c,f}] }
let mine = load("pl8-foods", []);      // custom and saved online foods, same shape as BASE
let tgt = load("pl8-diet-tgt", {});    // { kcal, pro, carb }; fat is whatever calories are left
let day = today(), pick = null, unit = "g";

// Maintenance: revised Harris-Benedict (men) × 1.55 for 6 training days a week.
function body() { const c = load("pl8-log", {}).cfg || {}; return { bw: +c.bw || 129, ht: +c.ht || 188, age: +c.age || 26 } }
function maint() { const b = body(); return Math.round((88.362 + 13.397 * b.bw + 4.799 * b.ht - 5.677 * b.age) * 1.55 / 10) * 10 }

const root = $("dietView");
root.innerHTML = `
<header class="band"><div class="wrap">
  <h1>Diet</h1>
  <p>Add what you eat; calories and macros are worked out from the food database.</p>
  <p style="font-size:13px;opacity:.7;margin-top:4px">Diet version 10 · shows workout calories</p>
  <div class="two" style="margin-top:16px;max-width:420px"><label style="color:inherit">Day<input id="dDay" type="date"></label></div>
</div></header>
<main class="band"><div class="wrap">
  <div class="dtot" id="dTot"></div>
  <h2 style="margin-top:32px">Add food</h2>
  <label class="vh" for="dQ">Search foods</label>
  <input id="dQ" type="search" placeholder="Search: chicken, rice, eggs, whey…" autocomplete="off" style="margin-top:10px">
  <div id="dRes" class="dres"></div>
  <div id="dPick"></div>
  <div class="actions"><button class="btn" id="dOnline">Search packaged foods online</button><button class="btn" id="dNew">Create a food</button></div>
  <div id="dForm"></div>
  <div class="status" id="dMsg"></div>
  <h2 style="margin-top:32px">Eaten <span id="dDayLbl" style="color:var(--mute);font-size:20px"></span></h2>
  <div id="dList"></div>
  <h2 style="margin-top:40px">Targets</h2>
  <div class="two" style="max-width:420px;margin-top:10px">
    <label>Calories (kcal)<input id="tK" type="number" inputmode="numeric" min="0" step="50"></label>
    <label>Protein (g)<input id="tP" type="number" inputmode="numeric" min="0" step="5"></label>
    <label>Carbs, max (g)<input id="tC" type="number" inputmode="numeric" min="0" step="5"></label>
    <label>Fat (g)<input id="tF" type="number" disabled></label>
  </div>
  <p class="note" id="tNote"></p>
</div></main>`;

// Cutting plan: 1600 kcal, high protein, low carb; fat fills the remaining calories.
function defaults() { return { kcal: 1600, pro: 180, carb: 40 } }
function targets() {
  const d = defaults(), t = { kcal: +tgt.kcal || d.kcal, pro: +tgt.pro || d.pro, carb: +tgt.carb || d.carb };
  t.fat = Math.max(0, Math.round((t.kcal - 4 * t.pro - 4 * t.carb) / 9)); return t;
}

function totals(list) { return list.reduce((a, e) => ({ k: a.k + e.k, p: a.p + e.p, c: a.c + e.c, f: a.f + e.f }), { k: 0, p: 0, c: 0, f: 0 }) }
function bar(label, val, goal, unitTxt, color) {
  const pct = goal ? Math.min(100, val / goal * 100) : 0;
  return `<div class="dbar"><div class="dbl"><span>${label}</span><b>${Math.round(val)}${goal ? " / " + goal : ""} ${unitTxt}</b></div><div class="dtr"><i style="width:${pct}%;background:${color}"></i></div></div>`;
}
// Calories burned in training sessions logged with this date (Training tab estimate).
function workoutBurn(d) { return Object.values(load("pl8-log", {}).sessions || {}).filter(s => s && s.date === d).reduce((a, s) => a + (+s.kcal || 0), 0) }
function renderTotals() {
  const t = totals(log[day] || []), g = targets(), kc = t.k || 1, burn = workoutBurn(day), goal = g.kcal + burn;
  $("dTot").innerHTML = `<div class="dbig"><span class="kcal" style="font-size:clamp(48px,8vw,72px)">${Math.round(t.k)}<small>kcal</small></span><span class="f">${t.k >= goal ? "Target reached" : Math.round(goal - t.k) + " kcal left of " + goal}${burn ? ` (${g.kcal} + ${burn} burned training)` : ""}</span></div>` +
    `<div class="dbl" style="margin:8px 0 4px"><span>Burned in workout${burn ? "" : " (no session logged for this day)"}</span><b>${burn} kcal</b></div>` +
    `<div class="dbl" style="margin-bottom:12px"><span>Net (eaten − burned)</span><b>${Math.round(t.k - burn)} kcal</b></div>` +
    bar("Calories", t.k, goal, "kcal", "var(--red)") + bar("Protein", t.p, g.pro, "g", "var(--blue)") +
    bar(t.c > g.carb ? "Carbs: over limit" : "Carbs (limit)", t.c, g.carb, `g · ${Math.round(t.c * 4 / kc * 100)}% of kcal`, t.c > g.carb ? "var(--red)" : "var(--mute)") + bar("Fat", t.f, g.fat, `g · ${Math.round(t.f * 9 / kc * 100)}% of kcal`, "var(--mute)");
}
function renderList() {
  const L = log[day] || [];
  $("dDayLbl").textContent = day === today() ? "today" : day;
  $("dList").innerHTML = L.length ? `<table class="hist"><thead><tr><th>Food</th><th class="r">Amount</th><th class="r">kcal</th><th class="r">P</th><th class="r">C</th><th class="r">F</th><th></th></tr></thead><tbody>${L.map(e => `<tr><td>${esc(e.n)}</td><td class="r">${esc(amount(e.g, e))}</td><td class="r">${Math.round(e.k)}</td><td class="r">${r1(e.p)}</td><td class="r">${r1(e.c)}</td><td class="r">${r1(e.f)}</td><td class="r"><button class="btn add" data-rm="${esc(e.id)}" aria-label="Remove ${esc(e.n)}">✕</button></td></tr>`).join("")}</tbody></table>`
    : `<p style="color:var(--mute)">Nothing logged for this day yet.</p>`;
}
function renderTargets() {
  const d = defaults(), b = body();
  $("tK").placeholder = d.kcal; $("tP").placeholder = d.pro; $("tC").placeholder = d.carb; $("tK").value = tgt.kcal || ""; $("tP").value = tgt.pro || ""; $("tC").value = tgt.carb || ""; $("tF").value = targets().fat;
  $("tNote").textContent = `Your plan: 1600 kcal, high protein, high fat, low carb. Defaults are 180 g protein (45% of calories), carbs capped at 40 g (10%), and fat filling the rest (about 80 g, 45%). Fat is worked out from the other three. For reference, your estimated maintenance is about ${maint()} kcal (revised Harris-Benedict × 1.55 at ${b.bw} kg, ${b.ht} cm, age ${b.age}), so 1600 kcal is a deficit of about ${maint() - 1600} kcal a day. Leave a box empty to use the default.`;
}
function render() { $("dDay").value = day; renderTotals(); renderList(); renderTargets() }

// Search: every word must appear in the name; your own foods first.
function search(q) {
  const w = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!w.length) return [];
  return mine.concat(BASE, PER).filter(f => w.every(x => f.n.toLowerCase().includes(x))).slice(0, 12);
}
function showResults(list, online) {
  $("dRes").innerHTML = list.map((f, i) => `<button class="dopt" data-i="${i}"><span>${esc(f.n)}</span><small>${f.u ? `${Math.round(f.k / 100)} kcal · P ${r1(f.p / 100)} · C ${r1(f.c / 100)} · F ${r1(f.f / 100)} per ${f.u}` : `${Math.round(f.k)} kcal · P ${r1(f.p)} · C ${r1(f.c)} · F ${r1(f.f)} per 100 ${f.ml ? "ml" : "g"}`}${online ? " · Open Food Facts" : f.src === "you" ? " · yours" : ""}</small></button>`).join("");
  $("dRes")._list = list;
}
function choose(f) {
  pick = f; unit = f.sg ? "s" : "g"; $("dRes").innerHTML = ""; $("dQ").value = "";
  $("dPick").innerHTML = `<div class="dpick"><h3>${esc(f.n)}</h3>
    <div class="two" style="margin-top:10px"><label>Amount<input id="pAmt" type="number" inputmode="decimal" min="0" step="0.5" value="${f.sg ? 1 : 100}"></label>
    <label>Unit<select id="pUnit">${f.sg ? `<option value="s">${esc(f.sl || "serving")}${f.u ? "" : ` (${r1(f.sg)} ${f.ml ? "ml" : "g"})`}</option>` : ""}${f.u ? "" : `<option value="g">${f.ml ? "ml" : "grams"}</option>`}</select></label></div>
    <p class="f" id="pPrev" style="margin:10px 0 0"></p>
    <div class="actions"><button class="btn go" id="pAdd">Add to ${day === today() ? "today" : day}</button><button class="btn" id="pX">Cancel</button></div></div>`;
  preview(); $("pAmt").focus();
}
const amount = (g, f) => f.u ? `${r1(g)} × ${f.u}` : `${r1(g)} ${f.ml ? "ml" : "g"}`;
function grams() { const a = num($("pAmt").value); return $("pUnit").value === "s" ? a * pick.sg : a }
function preview() { const g = grams(), m = g / 100; $("pPrev").textContent = `${amount(g, pick)}: ${Math.round(pick.k * m)} kcal · protein ${r1(pick.p * m)} g · carbs ${r1(pick.c * m)} g · fat ${r1(pick.f * m)} g` }
function addPicked() {
  const g = grams(); if (!(g > 0)) { msg("Enter an amount above zero."); return }
  const m = g / 100, e = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n: pick.n, g, ml: pick.ml, u: pick.u, k: pick.k * m, p: pick.p * m, c: pick.c * m, f: pick.f * m };
  (log[day] ??= []).push(e);
  if (pick.src === "OFF" && !mine.some(x => x.n === pick.n)) { mine.unshift({ ...pick, src: "you" }); mine = mine.slice(0, 200); store("pl8-foods", mine) }
  if (!store("pl8-diet", log)) msg("Phone storage is full; this entry may not be kept."); else msg(`Added ${pick.n}.`);
  pick = null; $("dPick").innerHTML = ""; render();
}
const msg = t => $("dMsg").textContent = t;

async function online() {
  const q = $("dQ").value.trim(); if (!q) { msg("Type a food or brand name first."); $("dQ").focus(); return }
  if (!navigator.onLine) { msg("You're offline. Online search needs a connection."); return }
  msg("Searching Open Food Facts…");
  try {
    const u = "https://search.openfoodfacts.org/search?page_size=15&fields=product_name,brands,nutriments,serving_quantity&q=" + encodeURIComponent(q);
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
    const res = await fetch(u, { signal: ctl.signal }); clearTimeout(t);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const j = await res.json();
    const list = (j.hits || []).map(p => {
      const n = p.nutriments || {}, k = +n["energy-kcal_100g"];
      if (!p.product_name || !(k >= 0 && k <= 950)) return null;
      const brand = String([].concat(p.brands || [])[0] || "").replace(/^[a-z]{2}:/, "").replace(/-/g, " ");
      return { n: String(p.product_name).slice(0, 80) + (brand ? " (" + brand.slice(0, 40) + ")" : ""), k, p: num(n.proteins_100g, 100), c: num(n.carbohydrates_100g, 100), f: num(n.fat_100g, 100), sl: +p.serving_quantity > 0 ? "serving" : "", sg: +p.serving_quantity > 0 && +p.serving_quantity < 2000 ? +p.serving_quantity : 0, src: "OFF" };
    }).filter(Boolean).slice(0, 12);
    showResults(list, true);
    msg(list.length ? "Results from Open Food Facts, a crowd-sourced database: check them against the label." : "No matches online. Try a brand name, or create the food yourself.");
  } catch (e) { msg("Online search failed. Check your connection, or create the food yourself.") }
}
function newForm() {
  $("dForm").innerHTML = `<div class="dpick"><h3>Create a food</h3><p class="f" style="margin:4px 0 10px">Copy the values per 100 g from the label.</p>
    <label>Name<input id="nN" type="text" maxlength="80"></label>
    <div class="two" style="margin-top:10px"><label>kcal per 100 g<input id="nK" type="number" inputmode="decimal" min="0"></label><label>Protein g<input id="nP" type="number" inputmode="decimal" min="0"></label>
    <label>Carbs g<input id="nC" type="number" inputmode="decimal" min="0"></label><label>Fat g<input id="nF" type="number" inputmode="decimal" min="0"></label>
    <label>Serving name (optional)<input id="nSl" type="text" maxlength="20" placeholder="bar, scoop"></label><label>Serving size g<input id="nSg" type="number" inputmode="decimal" min="0"></label></div>
    <div class="actions"><button class="btn go" id="nSave">Save food</button><button class="btn" id="nX">Cancel</button></div></div>`;
  $("nN").value = $("dQ").value.trim(); $("nN").focus();
}
function saveNew() {
  const n = $("nN").value.trim(), k = num($("nK").value, 950);
  if (!n || !(k > 0 || num($("nP").value) > 0)) { msg("Give the food a name and its calories per 100 g."); return }
  const sg = num($("nSg").value, 2000), f = { n, k, p: num($("nP").value, 100), c: num($("nC").value, 100), f: num($("nF").value, 100), sl: sg ? $("nSl").value.trim() || "serving" : "", sg, src: "you" };
  mine = [f].concat(mine.filter(x => x.n !== n)).slice(0, 200); store("pl8-foods", mine);
  $("dForm").innerHTML = ""; choose(f);
}

$("dDay").addEventListener("change", e => { day = e.target.value || today(); pick = null; $("dPick").innerHTML = ""; render() });
$("dQ").addEventListener("input", e => { const l = search(e.target.value); showResults(l, false); msg(e.target.value.trim() && !l.length ? "Not in the built-in list. Try the online search or create it." : "") });
$("dRes").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) choose($("dRes")._list[+b.dataset.i]) });
root.addEventListener("input", e => { if (e.target.id === "pAmt") preview() });
root.addEventListener("change", e => {
  if (e.target.id === "pUnit") { const a = num($("pAmt").value); $("pAmt").value = e.target.value === "g" ? r1(a * pick.sg) : r1(a / pick.sg) || 1; preview() }
  if (["tK", "tP", "tC"].includes(e.target.id)) { tgt = { kcal: num($("tK").value, 15000) || null, pro: num($("tP").value, 1000) || null, carb: num($("tC").value, 1000) || null }; store("pl8-diet-tgt", tgt); $("tF").value = targets().fat; renderTotals() }
});
root.addEventListener("click", e => {
  const id = e.target.id;
  if (id === "pAdd") addPicked();
  else if (id === "pX") { pick = null; $("dPick").innerHTML = "" }
  else if (id === "dOnline") online();
  else if (id === "dNew") newForm();
  else if (id === "nSave") saveNew();
  else if (id === "nX") $("dForm").innerHTML = "";
  const rm = e.target.closest("[data-rm]");
  if (rm) { log[day] = (log[day] || []).filter(x => x.id !== rm.dataset.rm); if (!log[day].length) delete log[day]; store("pl8-diet", log); render() }
});
$("dQ").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); const l = $("dRes")._list; if (l?.length) choose(l[0]); else online() } });

// Called by the backup restore in index.html after it merges diet data.
window.dietReload = () => { log = load("pl8-diet", {}); mine = load("pl8-foods", []); tgt = load("pl8-diet-tgt", {}); render() };
window.dietRender = render;
render();
}
