// ===================================================================
// 🍱 Kid Meals — kid food planner tab for Home Pantry
// Loaded by index.html before the main script. Everything here is prefixed kf / KF
// so nothing clashes with the main app. Uses the main app's helpers at call time:
// $, esc, toast, openSheet, closeSheet, render, softRender, save, items, stores, units,
// isMisc, isLow, syncing, SYNC, KSync, todayStr.
// ===================================================================

// ---------- Reference data ----------
// Food groups follow Canada's Food Guide plate: ½ vegetables & fruits, ¼ whole grains, ¼ protein foods (dairy counts as protein).
const KF_GROUPS = { v: '🥦 Veg & fruit', g: '🍚 Grains', p: '🍗 Protein' };
// Canada's priority food allergens
const KF_ALLERGENS = {
  pn: '🥜 Peanuts', tn: '🌰 Tree nuts', mk: '🥛 Milk', eg: '🥚 Eggs', wh: '🌾 Wheat/gluten',
  so: '🫘 Soy', fi: '🐟 Fish', sh: '🦐 Shellfish', se: '⚪ Sesame', mu: '🟡 Mustard'
};
// Words that reveal an allergen in a menu name or ingredient (English + Thai, so older Thai menus still work)
const KF_ALLERGEN_WORDS = {
  pn: ['peanut', 'ถั่วลิสง', 'เนยถั่ว'],
  tn: ['almond', 'walnut', 'cashew', 'pecan', 'hazelnut', 'pistachio', 'macadamia', 'nutella', 'mixed nuts', 'อัลมอนด์', 'วอลนัท', 'มะม่วงหิมพานต์', 'เม็ดมะม่วง', 'พิสตาชิโอ', 'เฮเซลนัท', 'พีแคน', 'แมคคาเดเมีย'],
  mk: ['milk', 'cheese', 'yogurt', 'yoghurt', 'cream', 'butter', 'นมสด', 'นมวัว', 'เนย', 'ชีส', 'โยเกิร์ต', 'ครีม', 'นมข้น', 'นมจืด', 'นมกล่อง'],
  eg: ['egg', 'mayo', 'ไข่', 'มายองเนส'],
  wh: ['bread', 'pasta', 'flour', 'tortilla', 'cracker', 'wheat', 'bagel', 'noodle', 'macaroni', 'spaghetti', 'pancake', 'waffle', 'muffin', 'pita', 'cereal', 'pretzel', 'granola', 'soy sauce', 'oyster sauce', 'teriyaki', 'bao', 'couscous', 'pizza', 'nugget',
    'แป้งสาลี', 'ขนมปัง', 'พาสต้า', 'มักกะโรนี', 'สปาเกตตี', 'ตอร์ติญ่า', 'บะหมี่', 'เกล็ดขนมปัง', 'ซาลาเปา', 'แครกเกอร์', 'ซีอิ๊ว', 'ซอสหอยนางรม', 'เบเกิล', 'วาฟเฟิล', 'แพนเค้ก', 'มัฟฟิน', 'พิต้า', 'ซีเรียล', 'เพรทเซล', 'กราโนล่า'],
  so: ['soy', 'soya', 'tofu', 'edamame', 'miso', 'teriyaki', 'oyster sauce', 'ซีอิ๊ว', 'ซอสถั่วเหลือง', 'เต้าหู้', 'ถั่วเหลือง', 'เอดามาเมะ', 'ถั่วแระ', 'มิโซะ', 'ซอสหอยนางรม', 'เทอริยากิ'],
  fi: ['fish', 'tuna', 'salmon', 'anchovy', 'cod', 'tilapia', 'ปลา', 'น้ำปลา', 'ทูน่า', 'แซลมอน'],
  sh: ['shrimp', 'crab', 'prawn', 'squid', 'oyster', 'clam', 'mussel', 'lobster', 'scallop', 'กุ้ง', 'ปู', 'หอย', 'ปลาหมึก', 'กะปิ', 'ซอสหอยนางรม'],
  se: ['sesame', 'hummus', 'tahini', 'งา', 'ฮัมมัส', 'ทาฮินี'],
  mu: ['mustard', 'มัสตาร์ด']
};
// words that look like an allergen but aren't (checked before the list above)
const KF_NOT_ALLERGEN = {
  mk: ['soy milk', 'almond milk', 'oat milk', 'rice milk', 'coconut milk', 'peanut butter', 'sunflower seed butter', 'sunflower butter', 'sunbutter', 'cream of tartar',
    'นมถั่วเหลือง', 'นมอัลมอนด์', 'นมโอ๊ต', 'นมข้าว', 'กะทิ', 'เนยถั่ว', 'เนยเมล็ด'],
  eg: ['eggplant'], fi: ['ปลาหมึก', 'goldfish'], pn: [], tn: []
};

// Same ingredient, other names people use in their pantry (any word in a group finds the others).
// Thai names are kept so Thai-named pantry items and older Thai menus still match.
const KF_ALIAS_GROUPS = [
  ['eggs', 'egg', 'ไข่', 'ไข่ไก่'], ['milk', 'นม', 'นมสด', 'นมจืด'], ['rice', 'ข้าว', 'ข้าวสาร', 'ข้าวหอมมะลิ', 'ข้าวกล้อง', 'ข้าวสวย', 'jasmine rice', 'cooked rice'],
  ['bread', 'ขนมปัง', 'ขนมปังโฮลวีท', 'ขนมปังแผ่น', 'whole wheat bread'], ['banana', 'bananas', 'กล้วย'], ['chicken', 'ไก่', 'อกไก่', 'น่องไก่', 'สะโพกไก่', 'chicken breast', 'chicken thigh'],
  ['ground chicken', 'ไก่สับ', 'ไก่บด'], ['ground pork', 'หมูสับ', 'หมูบด'], ['pork', 'หมู', 'เนื้อหมู', 'หมูสันใน', 'pork loin'],
  ['ground beef', 'เนื้อบด', 'เนื้อวัวบด'], ['cheese', 'ชีส', 'cheddar', 'mozzarella', 'เชดดาร์', 'มอซซาเรลลา'], ['yogurt', 'yoghurt', 'โยเกิร์ต'],
  ['carrot', 'carrots', 'แครอท'], ['cucumber', 'แตงกวา'], ['apple', 'apples', 'แอปเปิ้ล'], ['mandarin', 'ส้ม', 'ส้มแมนดาริน', 'orange', 'clementine'],
  ['grapes', 'องุ่น'], ['strawberries', 'strawberry', 'สตรอว์เบอร์รี', 'สตรอเบอร์รี่'], ['blueberries', 'blueberry', 'บลูเบอร์รี่'],
  ['broccoli', 'บร็อคโคลี', 'บรอกโคลี'], ['corn', 'ข้าวโพด', 'ข้าวโพดหวาน', 'sweet corn'], ['bell pepper', 'peppers', 'พริกหวาน'],
  ['tomato', 'tomatoes', 'มะเขือเทศ'], ['cherry tomatoes', 'มะเขือเทศเชอร์รี'], ['oats', 'oatmeal', 'ข้าวโอ๊ต', 'โอ๊ต'],
  ['pasta', 'พาสต้า', 'สปาเกตตี', 'spaghetti', 'penne', 'เพนเน่'], ['macaroni', 'มักกะโรนี'], ['tortilla', 'tortillas', 'wraps', 'ตอร์ติญ่า'],
  ['ham', 'แฮม'], ['tuna', 'ทูน่า'], ['salmon', 'แซลมอน'], ['tofu', 'เต้าหู้'], ['spinach', 'ผักโขม'], ['lettuce', 'ผักกาดหอม'],
  ['cereal', 'ซีเรียล'], ['crackers', 'แครกเกอร์'], ['pear', 'pears', 'ลูกแพร์'], ['kiwi', 'กีวี'], ['mango', 'มะม่วง'],
  ['watermelon', 'แตงโม', 'cantaloupe', 'แคนตาลูป'], ['avocado', 'อะโวคาโด'], ['hummus', 'ฮัมมัส'], ['bagel', 'bagels', 'เบเกิล'],
  ['cream cheese', 'ครีมชีส'], ['tomato sauce', 'pasta sauce', 'ซอสมะเขือเทศ', 'ซอสพาสต้า'], ['sunflower seed butter', 'sunbutter', 'sunflower butter', 'เนยเมล็ดทานตะวัน'],
  ['peanut butter', 'เนยถั่ว'], ['raisins', 'ลูกเกด'], ['granola', 'กราโนล่า'], ['applesauce', 'แอปเปิ้ลซอส'],
  ['soy sauce', 'ซีอิ๊วขาว', 'ซีอิ๊ว', 'light soy sauce'], ['dark soy sauce', 'ซีอิ๊วดำ'], ['fish sauce', 'น้ำปลา'], ['oyster sauce', 'ซอสหอยนางรม'],
  ['garlic', 'กระเทียม'], ['ginger', 'ขิง'], ['green onion', 'ต้นหอม', 'scallion'], ['celery', 'ขึ้นฉ่าย'], ['butter', 'เนย'], ['flour', 'แป้ง'],
  ['honey', 'น้ำผึ้ง'], ['lime', 'มะนาว', 'lemon'], ['sesame seeds', 'งา'], ['mayonnaise', 'มายองเนส', 'mayo'], ['ketchup', 'ซอสมะเขือเทศขวด'],
  ['jam', 'แยม'], ['breadcrumbs', 'เกล็ดขนมปัง', 'panko'], ['thai basil', 'ใบกะเพรา', 'holy basil'], ['sticky rice', 'ข้าวเหนียว', 'glutinous rice'],
  ['frozen bao', 'ซาลาเปา', 'steamed buns'], ['black beans', 'ถั่วดำ'], ['kidney beans', 'ถั่วแดง'], ['napa cabbage', 'ผักกาดขาว'],
  ['wide rice noodles', 'เส้นใหญ่'], ['nori', 'สาหร่าย'], ['roasted seaweed', 'สาหร่ายอบ'], ['pita', 'ขนมปังพิต้า', 'pita bread'],
  ['fish fillet', 'ปลา'], ['green peas', 'ถั่วลันเตา', 'snap peas'], ['popcorn', 'ข้าวโพดคั่ว'], ['edamame', 'เอดามาเมะ'],
  ['rice cakes', 'ข้าวพอง'], ['granola bar', 'กราโนล่าบาร์'], ['chickpeas', 'ถั่วลูกไก่'], ['pretzels', 'เพรทเซล']
];
const KF_ALIAS = {};
KF_ALIAS_GROUPS.forEach(g => g.forEach(w => { KF_ALIAS[w.toLowerCase()] = g.filter(x => x !== w); }));
// Staples most kitchens keep — not counted as "missing" unless the pantry says they ran out.
const KF_PANTRY = new Set(['soy sauce', 'dark soy sauce', 'fish sauce', 'oyster sauce', 'garlic', 'ginger', 'green onion', 'celery', 'butter', 'flour', 'honey',
  'lime', 'sesame seeds', 'mayonnaise', 'tomato sauce', 'jam', 'breadcrumbs', 'thai basil',
  'ซีอิ๊วขาว', 'ซีอิ๊วดำ', 'น้ำปลา', 'ซอสหอยนางรม', 'กระเทียม', 'ขิง', 'ต้นหอม', 'ขึ้นฉ่าย', 'เนย', 'แป้ง', 'น้ำผึ้ง', 'มะนาว', 'งา', 'มายองเนส', 'ซอสมะเขือเทศ', 'แยม', 'เกล็ดขนมปัง', 'ใบกะเพรา']);

// Built-in menus. [id, name, slots, groups, allergens, ingredients, minutes, flags, tip]
// slots: b breakfast · l lunchbox main · s veg/fruit side · n snack
// flags: t hot (thermos) · p make ahead on the weekend · n prep the night before · x not for under-4s (choking) · c cut small for under-4s
const KF_BUILTIN = [
  ['B01', 'Rice porridge with ground pork', 'b', 'gp', 'so wh', 'rice|ground pork|ginger|green onion|soy sauce', 15, '', 'Use leftover rice; simmer in broth for 10 minutes'],
  ['B02', 'Chicken congee with egg', 'b', 'gp', 'eg so wh', 'rice|ground chicken|eggs|ginger|soy sauce', 20, '', ''],
  ['B03', 'Thai pork omelette + rice', 'bl', 'gp', 'eg fi', 'eggs|ground pork|rice|fish sauce', 10, 't', ''],
  ['B04', 'Fried egg on rice + cucumber', 'b', 'gpv', 'eg so wh', 'rice|eggs|cucumber|soy sauce', 10, '', ''],
  ['B05', 'Sticky rice with garlic pork', 'bl', 'gp', 'sh so wh', 'sticky rice|pork|garlic|oyster sauce', 20, 'n', 'Marinate the pork the night before; just fry it in the morning'],
  ['B06', 'French toast + banana', 'b', 'gpv', 'wh eg mk', 'bread|eggs|milk|banana', 15, '', ''],
  ['B07', 'Oatmeal with milk + banana', 'b', 'gpv', 'mk', 'oats|milk|banana', 10, '', 'Some oats contain gluten traces — pick gluten-free oats if needed'],
  ['B08', 'Yogurt overnight oats + blueberries', 'b', 'gpv', 'mk', 'oats|yogurt|milk|blueberries', 5, 'n', 'Mix in a jar and refrigerate the night before; grab and eat'],
  ['B09', 'Pancakes + strawberries', 'b', 'gpv', 'wh eg mk', 'flour|eggs|milk|strawberries', 20, 'p', 'Make a big batch and freeze; 2 minutes in the toaster'],
  ['B10', 'Scrambled eggs on whole wheat toast + tomato', 'b', 'gpv', 'eg wh mk', 'eggs|bread|butter|tomato', 10, '', ''],
  ['B11', 'Whole-grain cereal + milk + banana', 'b', 'gpv', 'wh mk', 'cereal|milk|banana', 3, '', 'For the busiest mornings'],
  ['B12', 'Peanut butter toast + banana', 'b', 'gpv', 'wh pn', 'bread|peanut butter|banana', 5, '', 'Eat at home only — never in a nut-free school lunch'],
  ['B13', 'Veggie egg muffin cups', 'bln', 'pv', 'eg mk', 'eggs|spinach|bell pepper|cheese', 25, 'p', 'Bake 12 at once; keeps 3–4 days in the fridge'],
  ['B14', 'Egg and cheese breakfast burrito', 'b', 'gp', 'wh eg mk', 'tortilla|eggs|cheese|black beans', 15, '', ''],
  ['B15', 'Banana berry smoothie + toast', 'b', 'gpv', 'mk wh', 'banana|blueberries|yogurt|milk|bread', 7, '', ''],
  ['B16', 'Veggie egg fried rice', 'bl', 'gpv', 'eg so wh', 'rice|eggs|carrot|corn|soy sauce', 15, 't', 'Day-old rice fries up fluffier'],
  ['B17', 'Hainanese chicken rice', 'bl', 'gpv', 'so wh', 'rice|chicken|cucumber|ginger|garlic|soy sauce', 40, 'p', 'Poach the chicken and cook the rice on the weekend; freeze in portions'],
  ['B18', 'Pork bao + milk', 'b', 'gp', 'wh mk so', 'frozen bao|milk', 10, '', 'Frozen bao: steam or microwave'],
  ['B19', 'Bagel with cream cheese + cucumber', 'b', 'gpv', 'wh mk', 'bagel|cream cheese|cucumber', 5, '', 'Some bagels have sesame — check the label'],
  ['B20', 'Yogurt + granola + fruit', 'b', 'gpv', 'mk wh tn', 'yogurt|granola|strawberries', 5, '', 'Many granolas contain nuts — check the label'],
  ['B21', 'Fish rice soup', 'b', 'gp', 'fi', 'rice|fish fillet|ginger|celery', 20, '', 'Remove every bone before serving'],
  ['B22', 'Steamed egg with pork + rice', 'b', 'gp', 'eg fi', 'eggs|ground pork|rice|fish sauce', 15, '', ''],
  ['B23', 'Avocado toast + boiled egg', 'b', 'gpv', 'wh eg', 'bread|avocado|eggs', 12, '', ''],
  ['B24', 'Banana muffins + milk', 'bn', 'gpv', 'wh eg mk', 'flour|banana|eggs|milk|butter', 30, 'p', 'Bake on Sunday; freezes for a month'],
  ['B25', 'Garlic pork on rice', 'bl', 'gp', 'so wh fi', 'rice|pork|garlic|soy sauce|fish sauce', 15, 'n', 'Marinate the pork the night before'],

  ['L01', 'Garlic baked chicken + rice + broccoli', 'l', 'gpv', 'sh so wh', 'chicken|garlic|oyster sauce|rice|broccoli', 25, 'n', 'Marinate the chicken the night before'],
  ['L02', 'Pasta with tomato sauce and ground chicken', 'l', 'gpv', 'wh mk', 'pasta|tomato sauce|ground chicken|cheese', 20, 't', ''],
  ['L03', 'Mac and cheese + broccoli', 'l', 'gpv', 'wh mk', 'macaroni|cheese|milk|broccoli', 20, 't', ''],
  ['L04', 'Ham and cheese sandwich + lettuce', 'l', 'gpv', 'wh mk', 'bread|ham|cheese|lettuce', 5, '', ''],
  ['L05', 'Chicken lettuce wrap', 'l', 'gpv', 'wh eg', 'tortilla|chicken|lettuce|carrot|mayonnaise', 10, '', 'Use leftover chicken from dinner'],
  ['L06', 'Egg salad sandwich', 'l', 'gp', 'wh eg', 'bread|eggs|mayonnaise', 15, 'n', 'Boil the eggs the night before'],
  ['L07', 'Tuna mayo rice balls', 'l', 'gp', 'fi eg', 'rice|tuna|mayonnaise|nori', 15, '', 'Pack the nori separately and wrap at lunch so it stays crisp'],
  ['L08', 'Chicken and cheese quesadilla', 'l', 'gpv', 'wh mk', 'tortilla|chicken|cheese|bell pepper', 12, '', ''],
  ['L09', 'Homemade mini pizzas', 'l', 'gpv', 'wh mk', 'pita|tomato sauce|cheese|ham|bell pepper', 20, 'p', 'Bake on the weekend and freeze; fine eaten cold'],
  ['L10', 'Japanese rolled omelette + rice', 'l', 'gpv', 'eg', 'eggs|rice|carrot|green onion', 15, '', ''],
  ['L11', 'Meatballs in tomato sauce + pasta', 'l', 'gpv', 'eg wh', 'ground beef|eggs|breadcrumbs|pasta|tomato sauce', 40, 'pt', 'Roll a big batch and freeze; reheat into a thermos in the morning'],
  ['L12', 'Pad see ew with chicken', 'l', 'gpv', 'eg so wh', 'wide rice noodles|chicken|eggs|broccoli|dark soy sauce', 20, 't', ''],
  ['L13', 'Baked chicken nuggets + rice', 'l', 'gp', 'wh eg', 'chicken|breadcrumbs|eggs|rice', 35, 'p', 'Bake and freeze; re-bake 10 minutes in the morning'],
  ['L14', 'Thai five-spice eggs and pork + rice', 'l', 'gp', 'eg so wh', 'eggs|pork|dark soy sauce|rice', 60, 'pt', 'Cook a big pot on Sunday; reheats for 3 days'],
  ['L15', 'Tofu and pork clear soup + rice', 'l', 'gpv', 'so wh', 'tofu|ground pork|napa cabbage|rice|soy sauce', 20, 't', ''],
  ['L16', 'Chicken teriyaki + rice + broccoli', 'l', 'gpv', 'so wh se', 'chicken|soy sauce|rice|broccoli|sesame seeds', 20, '', ''],
  ['L17', 'Baked salmon + rice', 'l', 'gp', 'fi', 'salmon|rice|lime', 20, 'n', 'Bake the night before; pack in the morning'],
  ['L18', 'Hummus + pita + veggie sticks', 'l', 'gpv', 'se wh', 'hummus|pita|carrot|cucumber', 5, '', 'Peanut-free protein (hummus has sesame)'],
  ['L19', 'Beef and bean chili', 'l', 'pv', '', 'ground beef|kidney beans|tomato|corn', 45, 'pt', 'Make a big pot and freeze in portions'],
  ['L20', 'Chicken noodle soup', 'l', 'gpv', 'wh', 'chicken|pasta|carrot|celery', 30, 't', ''],
  ['L21', 'Sunflower seed butter and jam sandwich', 'l', 'gp', 'wh', 'bread|sunflower seed butter|jam', 5, '', 'A nut-free school swap for peanut butter'],
  ['L22', 'Thai basil chicken on rice (not spicy)', 'l', 'gp', 'so wh sh fi', 'ground chicken|thai basil|rice|oyster sauce|fish sauce', 15, 't', ''],
  ['L23', 'Tuna pasta salad', 'l', 'gpv', 'wh fi eg', 'pasta|tuna|corn|mayonnaise', 15, 'n', 'Good cold — great for lunchboxes'],

  ['S01', 'Apple slices', 's', 'v', '', 'apple', 3, '', 'Soak 1 minute in lightly salted water so they don\'t brown'],
  ['S02', 'Grapes', 's', 'v', '', 'grapes', 2, 'c', ''],
  ['S03', 'Carrot + cucumber sticks', 's', 'v', '', 'carrot|cucumber', 5, 'c', ''],
  ['S04', 'Banana', 's', 'v', '', 'banana', 1, '', ''],
  ['S05', 'Mandarin orange', 's', 'v', '', 'mandarin', 1, '', ''],
  ['S06', 'Strawberries', 's', 'v', '', 'strawberries', 2, 'c', ''],
  ['S07', 'Blueberries', 's', 'v', '', 'blueberries', 1, 'c', ''],
  ['S08', 'Watermelon / cantaloupe', 's', 'v', '', 'watermelon', 5, '', ''],
  ['S09', 'Cherry tomatoes', 's', 'v', '', 'cherry tomatoes', 2, 'c', ''],
  ['S10', 'Steamed broccoli', 's', 'v', '', 'broccoli', 5, '', ''],
  ['S11', 'Sweet corn', 's', 'v', '', 'corn', 5, '', ''],
  ['S12', 'Snap peas', 's', 'v', '', 'green peas', 2, 'c', ''],
  ['S13', 'Bell pepper strips', 's', 'v', '', 'bell pepper', 3, '', ''],
  ['S14', 'Pear', 's', 'v', '', 'pear', 2, '', ''],
  ['S15', 'Kiwi', 's', 'v', '', 'kiwi', 3, '', ''],
  ['S16', 'Mango', 's', 'v', '', 'mango', 3, '', ''],
  ['S17', 'Applesauce cup', 's', 'v', '', 'applesauce', 1, '', ''],

  ['N01', 'Cheese stick', 'n', 'p', 'mk', 'cheese', 1, '', ''],
  ['N02', 'Yogurt cup', 'n', 'p', 'mk', 'yogurt', 1, '', ''],
  ['N03', 'Whole-grain crackers', 'n', 'g', 'wh', 'crackers', 1, '', ''],
  ['N04', 'Popcorn', 'n', 'g', '', 'popcorn', 5, 'x', ''],
  ['N05', 'Boiled egg', 'n', 'p', 'eg', 'eggs', 10, 'n', ''],
  ['N06', 'Edamame', 'n', 'pv', 'so', 'edamame', 5, 'c', ''],
  ['N07', 'Rice cakes', 'n', 'g', '', 'rice cakes', 1, '', ''],
  ['N08', 'Granola bar (nut-free)', 'n', 'g', 'wh', 'granola bar', 1, '', 'Pick a brand labelled nut-free'],
  ['N09', 'Hummus + crackers', 'n', 'pg', 'se wh', 'hummus|crackers', 2, '', ''],
  ['N10', 'Roasted seaweed snacks', 'n', '', 'so se', 'roasted seaweed', 1, '', ''],
  ['N11', 'Crispy roasted chickpeas', 'n', 'p', '', 'chickpeas', 30, 'px', ''],
  ['N12', 'Oat sunflower butter energy balls', 'n', 'gp', '', 'oats|sunflower seed butter|honey', 15, 'p', 'Roll a week\'s worth (no honey for babies under 1)'],
  ['N13', 'Mini pretzels', 'n', 'g', 'wh', 'pretzels', 1, '', ''],
  ['N14', 'Milk box', 'n', 'p', 'mk', 'milk', 1, '', ''],
  ['N15', 'Raisins', 'n', 'v', '', 'raisins', 1, 'c', '']
].map(([id, name, slots, g, a, ing, mins, f, tip]) => ({ id, name, slots, g, a: a ? a.split(' ') : [], ing: ing.split('|'), mins, f, tip, builtin: true }));

const KF_SLOTS = { b: 'Breakfast', lm: 'Main', ls: 'Veg & fruit', ln: 'Snack' };
const KF_SLOT_TYPE = { b: 'b', lm: 'l', ls: 's', ln: 'n' };
const KF_TYPE_LABEL = { b: '🌅 Breakfast', l: '🍱 Lunchbox main', s: '🥕 Veg & fruit', n: '🧃 Snack' };
const KF_RATE = { all: '😋 Ate it all', half: '🙂 Half', none: '🙅 Didn\'t eat' };
const KF_EMOJI = ['👧', '👦', '🧒', '👶', '👧🏻', '👦🏻'];
const KF_MODELS = { 'claude-haiku-5-5': 'Haiku 5.5 (fast, cheap)', 'claude-sonnet-5-5': 'Sonnet 5.5 (more detailed)' };

// ---------- State ----------
const KF = {
  docs: (() => { try { return JSON.parse(localStorage.getItem('kidFood')) || {}; } catch (e) { return {}; } })(),
  sub: 'today', date: null, weekOff: 0, mFilter: 'all', mQ: '',
  hid: null, unsub: null, remote: 'off',
  ai: { type: 'l', busy: false, list: [], err: '', note: '', useStock: true }
};
function kfSave() { try { localStorage.setItem('kidFood', JSON.stringify(KF.docs)); } catch (e) { toast('Could not save Kid Meals data'); } }
function kfTabVisible() { return localStorage.getItem('kfShowTab') !== '0'; }

// ---------- Sync (one Firestore subcollection: households/{hid}/kidfood) ----------
function kfLive() { return typeof syncing === 'function' && syncing() && KF.hid === SYNC.hid && KF.remote !== 'norules' && !!KSync.putKidFood; }
function kfSyncedHids() { try { return JSON.parse(localStorage.getItem('kidFoodSynced')) || []; } catch (e) { return []; } }
function kfMarkSynced(hid) { const l = kfSyncedHids(); if (!l.includes(hid)) { l.push(hid); localStorage.setItem('kidFoodSynced', JSON.stringify(l)); } }

function kfAttach(hid) {
  kfDetach();
  if (!window.KSync || !KSync.subscribeKidFood) return;
  KF.hid = hid; KF.remote = 'pending';
  KF.unsub = KSync.subscribeKidFood(hid, (list, fromCache) => {
    const remote = {};
    list.forEach(({ _id, ...d }) => { remote[_id] = d; });
    if (!kfSyncedHids().includes(hid)) {
      // First sync of this household on this phone: keep whatever was made here before (e.g. before the rules were published).
      if (fromCache && !list.length) return;
      const localOnly = Object.entries(KF.docs).filter(([id]) => !remote[id]);
      if (localOnly.length) KSync.putKidFoodMany(hid, localOnly).catch(() => {});
      KF.docs = { ...remote, ...Object.fromEntries(localOnly) };
      kfMarkSynced(hid);
    } else KF.docs = remote;
    KF.remote = 'ok'; kfSave(); softRender();
  }, e => {
    KF.unsub = null;
    KF.remote = /permission/i.test((e && (e.code || e.message)) || '') ? 'norules' : 'error';
    if (tab === 'kidfood') softRender();
  });
}
function kfDetach() { if (KF.unsub) { KF.unsub(); KF.unsub = null; } KF.hid = null; KF.remote = 'off'; }
// Joining someone else's household: their data replaces this phone's (same rule as the rest of the app).
function kfBeforeJoin(hid) { KF.docs = {}; kfSave(); kfMarkSynced(hid); }
// Creating a household: send this phone's data up first so the first snapshot already has it.
async function kfUploadAll(hid) {
  kfMarkSynced(hid);
  if (window.KSync && KSync.putKidFoodMany && Object.keys(KF.docs).length) {
    try { await KSync.putKidFoodMany(hid, Object.entries(KF.docs)); } catch (e) {}
  }
}

function kfPut(id, data) { KF.docs[id] = data; kfSave(); if (kfLive()) KSync.putKidFood(KF.hid, id, data); }
function kfDel(id) { delete KF.docs[id]; kfSave(); if (kfLive()) KSync.deleteKidFood(KF.hid, id); }

// ---------- Accessors ----------
const kfKids = () => Object.values(KF.docs).filter(d => d.t === 'kid').sort((a, b) => (a.order || 0) - (b.order || 0) || String(a.id).localeCompare(String(b.id)));
const kfKid = id => KF.docs['kid_' + id];
const kfCfg = () => KF.docs.cfg || { t: 'cfg', hidden: [], same: true };
const kfPlan = (date, kidId) => KF.docs[`plan_${date}_${kidId}`];
const kfCustom = () => Object.values(KF.docs).filter(d => d.t === 'menu');
function kfAllMenus() { return [...KF_BUILTIN, ...kfCustom()]; }
function kfMenus() { const h = new Set(kfCfg().hidden || []); return kfAllMenus().filter(m => !h.has(m.id)); }
function kfMenu(id) { return id ? (KF_BUILTIN.find(m => m.id === id) || KF.docs['menu_' + id] || null) : null; }

// ---------- Dates ----------
const kfD = s => new Date(s + 'T12:00:00');
const kfStr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const kfAdd = (s, n) => { const d = kfD(s); d.setDate(d.getDate() + n); return kfStr(d); };
const kfDays = (a, b) => Math.round((kfD(a) - kfD(b)) / 86400000);
const kfIsSchool = s => { const w = kfD(s).getDay(); return w >= 1 && w <= 5; };
const kfFmt = (s, o) => kfD(s).toLocaleDateString('en-CA', o || { weekday: 'long', day: 'numeric', month: 'short' });
function kfWeekStart() {
  const t = todayStr(), w = kfD(t).getDay();
  return kfAdd(kfAdd(t, w === 0 ? 1 : w === 6 ? 2 : 1 - w), 7 * KF.weekOff);   // weekend → plan next week
}
function kfDateLabel(s) {
  const d = kfDays(s, todayStr());
  return d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : d === -1 ? 'Yesterday' : kfFmt(s, { weekday: 'short' });
}

// ---------- Kids ----------
function kfAge(k) {
  if (!k || !k.born) return null;
  const [y, m] = k.born.split('-').map(Number), now = new Date();
  return Math.max(0, (now.getFullYear() - y) + (now.getMonth() + 1 - m) / 12);
}
function kfAgeText(k) {
  const a = kfAge(k);
  if (a === null) return '';
  const y = Math.floor(a), mo = Math.round((a - y) * 12);
  return y < 3 && mo ? `${y} yr ${mo} mo` : `${y} yr${y === 1 ? '' : 's'}`;
}
function kfPortion(k) {
  const a = kfAge(k);
  if (a === null) return '';
  return a < 4 ? 'small plate (cut small)' : a < 9 ? 'kid plate' : a < 14 ? 'near-adult plate' : 'adult plate';
}

// ---------- Safety ----------
function kfDetect(text) {
  const t = String(text || '').toLowerCase(), found = [];
  Object.entries(KF_ALLERGEN_WORDS).forEach(([code, words]) => {
    let s = t;
    (KF_NOT_ALLERGEN[code] || []).forEach(w => { s = s.split(w.toLowerCase()).join(' '); });
    if (code === 'mk' && /(^|[\s,|/+])นม($|[\s,|/+])/.test(s)) { found.push(code); return; }
    if (words.some(w => s.includes(w.toLowerCase()))) found.push(code);
  });
  return found;
}
const kfAvoidHit = (k, m) => (k.avoid || []).find(w => w && (m.name + ' ' + (m.ing || []).join(' ')).toLowerCase().includes(w.toLowerCase()));

function kfSafe(k, m, type, date) {
  const bad = (m.a || []).filter(a => (k.allergies || []).includes(a));
  if (bad.length) return { ok: false, why: 'contains ' + bad.map(a => KF_ALLERGENS[a].replace(/^\S+\s/, '')).join(', ') };
  if (k.nutFree && type !== 'b' && kfIsSchool(date) && (m.a || []).some(a => a === 'pn' || a === 'tn')) return { ok: false, why: 'nut-free school' };
  const hit = kfAvoidHit(k, m);
  if (hit) return { ok: false, why: `won't eat ${hit}` };
  const age = kfAge(k);
  if (age !== null && age < 4 && (m.f || '').includes('x')) return { ok: false, why: 'choking risk for under-4s' };
  return { ok: true };
}

// ---------- Inventory link ----------
const kfNorm = s => String(s || '').toLowerCase().replace(/\s+/g, '');
// Words that turn a food into a different product ("Orange juice" is not an orange, "Tomato sauce" is not a tomato)
const KF_NOT_RAW = ['juice', 'sauce', 'drink', 'bar', 'bars', 'chips', 'candy', 'flavour', 'flavor', 'flavored', 'flavoured', 'jam', 'syrup', 'soda', 'powder', 'soup'];
const kfWords = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9\u0E00-\u0E7F]+/).filter(Boolean);
const kfSingular = w => w.length > 3 && w.endsWith('es') && !w.endsWith('ees') ? [w, w.slice(0, -2), w.slice(0, -1)] : w.length > 2 && w.endsWith('s') ? [w, w.slice(0, -1)] : [w];
// How well an inventory item matches one name for an ingredient (0 = no match)
function kfMatchScore(item, key) {
  const nk = kfNorm(key), nm = kfNorm(item.name);
  if (!nk) return 0;
  if ((item.tags || []).some(t => kfNorm(t) === nk)) return 5;          // the "Also called" names the family typed in
  if (nm === nk) return 4;
  if (/[a-z]/.test(nk)) {                                                  // English: whole words, plural-tolerant ("Extra Large Eggs" ⇢ egg)
    const kw = kfWords(key), iw = kfWords(item.name);
    if (iw.some(w => KF_NOT_RAW.includes(w)) && !kw.some(w => KF_NOT_RAW.includes(w))) return 0;
    const iwS = iw.map(w => kfSingular(w).slice(-1)[0]), kwS = kw.map(w => kfSingular(w).slice(-1)[0]);
    for (let i = 0; i + kwS.length <= iwS.length; i++) if (kwS.every((w, j) => iwS[i + j] === w)) return 3;
    return 0;
  }
  // Thai: substring, but only when little else is in the name ("ขนมปัง" must not count as "นม")
  if (nk.length >= 2 && nm.includes(nk) && nm.length - nk.length <= 4) return 2;
  if (nm.length >= 3 && nk.includes(nm) && nk.length - nm.length <= 2) return 1;
  return 0;
}
function kfFindItem(ing) {
  const keys = [ing, ...(KF_ALIAS[String(ing).toLowerCase()] || [])];
  let best = null, score = 0;
  items.forEach(i => keys.forEach(k => {
    let sc = kfMatchScore(i, k);
    // among good matches (whole word or better) prefer something still in stock: "Extra Large Eggs" (have) beats "ไข่ไก่" (out)
    if (sc >= 3 && (isMisc(i) ? !i.want : i.amount > 0)) sc += 2;
    if (sc > score) { score = sc; best = i; }
  }));
  return best;
}
// 'have' | 'out' (in the inventory but finished / on the list) | 'none' (not in the inventory) | 'pantry'
function kfHave(ing) {
  const it = kfFindItem(ing);
  if (it) return (isMisc(it) ? !it.want : it.amount > 0 && !it.want) ? 'have' : 'out';
  return KF_PANTRY.has(String(ing).toLowerCase()) ? 'pantry' : 'none';
}
function kfStockFrac(m) {
  const ing = (m.ing || []).filter(i => !KF_PANTRY.has(String(i).toLowerCase()));
  if (!ing.length) return 1;
  return ing.filter(i => kfHave(i) === 'have').length / ing.length;
}

// ---------- Ratings & choosing ----------
function kfStats(kidId) {
  const st = {};
  Object.values(KF.docs).forEach(p => {
    if (p.t !== 'plan' || p.kid !== kidId) return;
    Object.keys(KF_SLOTS).forEach(s => {
      const id = p[s]; if (!id) return;
      const e = st[id] = st[id] || { all: 0, half: 0, none: 0, dates: [] };
      e.dates.push(p.date);
      const r = (p.r || {})[s]; if (r) e[r]++;
    });
  });
  return st;
}

function kfWeight(k, m, date, ctx) {
  let w = 1;
  const e = ctx.stats[m.id];
  if (e) {
    w *= Math.exp(0.35 * (e.all - 1.3 * e.none));
    if (e.none >= 2 && !e.all) w *= 0.15;
    const near = Math.min(99, ...e.dates.filter(d => d !== date).map(d => Math.abs(kfDays(d, date))));
    w *= near <= 1 ? 0.05 : near <= 3 ? 0.25 : near <= 6 ? 0.6 : 1;
  }
  if (ctx.used.has(m.id)) w *= 0.2;
  w *= 0.6 + 0.8 * (ctx.stock[m.id] ??= kfStockFrac(m));
  const type = m.slots.includes('b') && ctx.slot === 'b' ? 'b' : KF_SLOT_TYPE[ctx.slot];
  if (type === 'b' && kfIsSchool(date)) w *= m.mins <= 15 || (m.f || '').includes('p') || (m.f || '').includes('n') ? 1.4 : 0.35;
  if (ctx.needGroups.length && ctx.needGroups.some(g => (m.g || '').includes(g))) w *= 3;
  return w;
}
function kfPick(list, wf) {
  const ws = list.map(wf), tot = ws.reduce((a, b) => a + b, 0);
  if (!tot) return null;
  let r = Math.random() * tot;
  for (let i = 0; i < list.length; i++) { r -= ws[i]; if (r <= 0) return list[i]; }
  return list[list.length - 1];
}
function kfGroupsOf(p, upto) {
  const got = { v: 0, g: 0, p: 0 };
  (upto || Object.keys(KF_SLOTS)).forEach(s => { const m = p && kfMenu(p[s]); if (m) [...(m.g || '')].forEach(g => { got[g]++; }); });
  return got;
}
function kfNeed(p, slot) {
  const order = Object.keys(KF_SLOTS), got = kfGroupsOf(p, order.slice(0, order.indexOf(slot)));
  const need = ['v', 'g', 'p'].filter(g => !got[g]);
  if (got.v < 2 && !need.includes('v')) need.push('v');
  return need;
}

// Fill empty slots (or all with force) for these dates and kids.
function kfFill(dates, { force = false, slots = Object.keys(KF_SLOTS), kidId = null } = {}) {
  const kids = kfKids().filter(k => !kidId || k.id === kidId);
  const cfg = kfCfg(), all = kfMenus(), stock = {};
  const ctxOf = {};
  kids.forEach(k => {
    const used = new Set();
    dates.forEach(d => { const p = kfPlan(d, k.id); if (p && !force) Object.keys(KF_SLOTS).forEach(s => p[s] && used.add(p[s])); });
    ctxOf[k.id] = { stats: kfStats(k.id), used, stock };
  });
  let n = 0, empty = 0;
  dates.forEach(date => {
    const plans = {};
    kids.forEach(k => { const p = kfPlan(date, k.id); plans[k.id] = p ? { ...p, r: { ...(p.r || {}) } } : { t: 'plan', date, kid: k.id, r: {} }; });
    const set = (k, slot, m) => {
      if (plans[k.id][slot] !== m.id) { plans[k.id][slot] = m.id; delete plans[k.id].r[slot]; plans[k.id].changed = true; }
      ctxOf[k.id].used.add(m.id);
    };
    Object.keys(KF_SLOTS).forEach(slot => {
      if (!slots.includes(slot)) return;
      const type = KF_SLOT_TYPE[slot];
      const need = kids.filter(k => force || !plans[k.id][slot]);
      if (!need.length) return;
      const W = (k, m) => kfWeight(k, m, date, { ...ctxOf[k.id], slot, needGroups: kfNeed(plans[k.id], slot) });
      if (cfg.same !== false && need.length > 1 && (slot === 'b' || slot === 'lm')) {
        const common = all.filter(m => m.slots.includes(type) && need.every(k => kfSafe(k, m, type, date).ok));
        const m = kfPick(common, m => Math.pow(need.reduce((a, k) => a * W(k, m), 1), 1 / need.length));
        if (m) { need.forEach(k => set(k, slot, m)); return; }
      }
      need.forEach(k => {
        const m = kfPick(all.filter(m => m.slots.includes(type) && kfSafe(k, m, type, date).ok), m => W(k, m));
        if (m) set(k, slot, m); else empty++;
      });
    });
    kids.forEach(k => {
      const p = plans[k.id];
      if (p.changed) { delete p.changed; kfPut(`plan_${date}_${k.id}`, p); n++; }
    });
  });
  return { n, empty };
}

function kfSetSlot(date, kidId, slot, menuId) {
  const id = `plan_${date}_${kidId}`, p = { ...(KF.docs[id] || { t: 'plan', date, kid: kidId }), r: { ...((KF.docs[id] || {}).r || {}) } };
  if (menuId) p[slot] = menuId; else delete p[slot];
  delete p.r[slot];
  kfPut(id, p);
}

// ---------- Actions ----------
function kfGo(sub) { KF.sub = sub; window.scrollTo(0, 0); render(); }
function kfDateGo(n) { KF.date = kfAdd(KF.date || todayStr(), n); render(); }
function kfDateSet(s) { KF.date = s; KF.sub = 'today'; window.scrollTo(0, 0); render(); }
function kfWeekGo(n) { KF.weekOff += n; render(); }

function kfFillDay(date, kidId) {
  const r = kfFill([date], { kidId });
  render();
  toast(r.empty ? `Menus planned — no safe menu for some slots; try adding your own` : r.n ? 'Menus planned ✨' : 'Every meal already has a menu');
}
function kfReroll(date, kidId, slot) {
  const p = kfPlan(date, kidId), cur = p && p[slot];
  const k = kfKid(kidId), type = KF_SLOT_TYPE[slot];
  const ctx = { stats: kfStats(kidId), used: new Set(cur ? [cur] : []), stock: {}, slot, needGroups: kfNeed(p, slot) };
  const list = kfMenus().filter(m => m.slots.includes(type) && m.id !== cur && kfSafe(k, m, type, date).ok);
  const m = kfPick(list, m => kfWeight(k, m, date, ctx));
  if (!m) { toast('No other safe menu for this child'); return; }
  kfSetSlot(date, kidId, slot, m.id); render();
}
function kfRate(date, kidId, slot, v) {
  const id = `plan_${date}_${kidId}`, p = KF.docs[id]; if (!p) return;
  const r = { ...(p.r || {}) };
  if (r[slot] === v) delete r[slot]; else r[slot] = v;
  kfPut(id, { ...p, r }); render();
}
function kfWeekFill(force) {
  const start = kfWeekStart(), days = [0, 1, 2, 3, 4].map(i => kfAdd(start, i));
  if (force && !confirm('Re-plan the whole week (Mon–Fri)? Menus already chosen will be replaced')) return;
  const r = kfFill(days, { force });
  render();
  toast(r.n ? `Planned ${r.n} meal${r.n === 1 ? '' : 's'} ✨` : 'Every day is already planned');
}

// ---------- Views ----------
function viewKidFood() {
  const segs = [['today', '📅 Day'], ['week', '🗓️ Week'], ['menus', '📖 Menus'], ['kids', '👧 Kids']];
  const head = `<div class="seg kfseg">${segs.map(([k, l]) => `<button class="${KF.sub === k ? 'on' : ''}" onclick="kfGo('${k}')">${l}</button>`).join('')}</div>`;
  const banner = KF.remote === 'norules' ? `<div class="kfwarn">☁️ Kid Meals isn't syncing with your household yet: the household owner needs to update the Firestore Rules (see firestore.rules). It's saved on this device and will upload by itself once the rules are ready</div>` : '';
  const body = { today: kfViewToday, week: kfViewWeek, menus: kfViewMenus, kids: kfViewKids }[KF.sub]();
  return head + banner + body;
}

function kfNoKids() {
  return `<div class="empty big"><span>🍱</span><br>Plan breakfasts and lunchboxes for your kids</div>
    <div class="hint" style="text-align:center">Add your kids first (age, allergies, foods they won't eat)<br>and the app plans balanced menus without repeats</div>
    <button class="btn blue" onclick="kfKidSheet()">➕ Add a child</button>`;
}

function kfMeter(p) {
  const got = kfGroupsOf(p);
  return `<div class="kfmeter">${Object.entries(KF_GROUPS).map(([g, l]) => {
    const ok = g === 'v' ? got.v >= 2 : got[g] > 0;
    return `<span class="kfg ${ok ? 'ok' : ''}">${ok ? '✓' : '·'} ${l}${g === 'v' ? ` ${got.v}/2` : ''}</span>`;
  }).join('')}</div>`;
}
const kfAllergenTags = m => (m.a || []).map(a => `<span class="kfa">${KF_ALLERGENS[a] || a}</span>`).join('');
function kfMenuMeta(m, k) {
  if (!m) return '';
  const age = kfAge(k), bits = [];
  if (m.g) bits.push([...m.g].map(g => KF_GROUPS[g].split(' ')[0]).join(''));
  if (m.mins) bits.push(`⏱ ${m.mins} min`);
  if ((m.f || '').includes('t')) bits.push('🔥 hot thermos');
  if ((m.f || '').includes('n')) bits.push('🌙 prep the night before');
  if ((m.f || '').includes('p')) bits.push('🧊 make ahead');
  if (age !== null && age < 4 && (m.f || '').includes('c')) bits.push('✂️ cut small / quarter lengthwise');
  return bits.join(' · ');
}

function kfSlotRow(date, k, p, slot, label) {
  const m = p && kfMenu(p[slot]);
  const gone = p && p[slot] && !m;
  const rateable = m && date <= todayStr();
  const r = p && (p.r || {})[slot];
  return `<div class="kfslot">
      <div class="kfslot-main" onclick="${m ? `kfMenuSheet('${m.id}')` : `kfChoose('${date}','${k.id}','${slot}')`}">
        ${label ? `<div class="kflab">${label}</div>` : ''}
        <div class="name">${m ? esc(m.name) : gone ? '<span style="color:var(--muted)">(this menu was deleted)</span>' : '<span style="color:var(--muted)">— tap to choose —</span>'}</div>
        ${m ? `<div class="meta">${kfMenuMeta(m, k)}</div>` : ''}
      </div>
      <button class="kfbtn" onclick="kfReroll('${date}','${k.id}','${slot}')" aria-label="Shuffle">🔄</button>
      <button class="kfbtn" onclick="kfChoose('${date}','${k.id}','${slot}')" aria-label="Choose">✏️</button>
    </div>
    ${rateable ? `<div class="kfrate">${Object.entries(KF_RATE).map(([v, l]) =>
      `<button class="${r === v ? 'on ' + v : ''}" onclick="kfRate('${date}','${k.id}','${slot}','${v}')">${l}</button>`).join('')}</div>` : ''}`;
}

function kfViewToday() {
  const kids = kfKids();
  if (!kids.length) return kfNoKids();
  const date = KF.date || (KF.date = todayStr());
  const school = kfIsSchool(date), today = todayStr();
  const missing = kids.some(k => { const p = kfPlan(date, k.id); return !p || Object.keys(KF_SLOTS).some(s => !p[s]); });
  // Tonight: things to get ready for tomorrow
  let tonight = '';
  if (date === today) {
    const tm = kfAdd(today, 1), list = [];
    kids.forEach(k => { const p = kfPlan(tm, k.id); if (p) Object.keys(KF_SLOTS).forEach(s => { const m = kfMenu(p[s]); if (m && (m.f || '').includes('n') && !list.includes(m.name)) list.push(m.name); }); });
    if (list.length) tonight = `<div class="kfwarn" onclick="kfDateGo(1)" style="cursor:pointer">🌙 <b>Prep tonight for tomorrow:</b> ${list.map(esc).join(', ')} ›</div>`;
  }
  return `
    <div class="kfdate">
      <button onclick="kfDateGo(-1)" aria-label="Previous day">‹</button>
      <div><b>${kfFmt(date)}</b><small>${kfDateLabel(date)} · ${school ? '🎒 School day' : '🏠 Day off'}</small></div>
      <button onclick="kfDateGo(1)" aria-label="Next day">›</button>
    </div>
    ${date !== today ? `<div class="chips" style="justify-content:center;margin-top:-4px"><button class="chip" onclick="kfDateSet(todayStr())">Back to today</button></div>` : ''}
    ${tonight}
    ${missing ? `<button class="btn purple" style="margin:0 0 12px" onclick="kfFillDay('${date}')">✨ Plan ${kfDateLabel(date).replace(/^(Today|Tomorrow|Yesterday)$/, w => w.toLowerCase())}</button>` : ''}
    ${kids.map(k => {
      const p = kfPlan(date, k.id);
      return `<div class="panel">
        <div class="kfhead"><span style="font-size:26px">${esc(k.emoji || '🧒')}</span>
          <div style="flex:1;min-width:0"><b>${esc(k.name)}</b><div class="meta">${[kfAgeText(k), kfPortion(k)].filter(Boolean).join(' · ')}</div></div>
          <button class="kfbtn" onclick="kfFillDay('${date}','${k.id}')" aria-label="Fill empty slots">✨</button></div>
        ${(k.allergies || []).length || k.nutFree ? `<div style="margin:-2px 0 6px">${(k.allergies || []).map(a => `<span class="kfa">${KF_ALLERGENS[a].replace(/^\S+\s/, '')} allergy</span>`).join('')}${k.nutFree ? '<span class="kfa nut">🏫 Nut-free school</span>' : ''}</div>` : ''}
        ${kfMeter(p)}
        <div class="kfsec">🌅 Breakfast</div>
        ${kfSlotRow(date, k, p, 'b', '')}
        <div class="kfsec">${school ? '🎒 School lunchbox' : '🍽️ Lunch'}</div>
        ${kfSlotRow(date, k, p, 'lm', 'Main')}
        ${kfSlotRow(date, k, p, 'ls', 'Veg & fruit')}
        ${kfSlotRow(date, k, p, 'ln', 'Snack')}
      </div>`;
    }).join('')}
    <div class="hint">🍽️ Healthy plate (Canada's Food Guide): ½ vegetables & fruit, ¼ whole grains, ¼ protein, and water to drink · tap 😋🙂🙅 after meals and the app learns what your kids like</div>
    <div class="actions">
      <button class="btn green" onclick="kfIngSheet(['${date}'])">🛒 Ingredients needed</button>
      <button class="btn blue" onclick="kfAiSheet()">✨ AI ideas</button>
    </div>`;
}

function kfViewWeek() {
  const kids = kfKids();
  if (!kids.length) return kfNoKids();
  const start = kfWeekStart(), days = [0, 1, 2, 3, 4, 5, 6].map(i => kfAdd(start, i));
  const school = days.slice(0, 5);
  const filled = school.filter(d => kids.every(k => { const p = kfPlan(d, k.id); return p && Object.keys(KF_SLOTS).every(s => p[s]); })).length;
  return `
    <div class="kfdate">
      <button onclick="kfWeekGo(-1)" aria-label="Previous week">‹</button>
      <div><b>${kfFmt(days[0], { day: 'numeric', month: 'short' })} – ${kfFmt(days[6], { day: 'numeric', month: 'short' })}</b>
        <small>${KF.weekOff === 0 ? (kfD(todayStr()).getDay() % 6 === 0 ? 'Next week (Sunday prep)' : 'This week') : KF.weekOff > 0 ? `In ${KF.weekOff} week${KF.weekOff === 1 ? '' : 's'}` : `${-KF.weekOff} week${KF.weekOff === -1 ? '' : 's'} ago`} · ${filled}/5 school days ready</small></div>
      <button onclick="kfWeekGo(1)" aria-label="Next week">›</button>
    </div>
    <button class="btn purple" style="margin:0 0 8px" onclick="kfWeekFill(false)">✨ Plan the empty days (Mon–Fri)</button>
    <div class="actions" style="margin:0 0 12px">
      <button class="btn green" onclick="kfIngSheet(${esc(JSON.stringify(school))})">🛒 Ingredients needed</button>
      <button class="btn blue" onclick="kfPrepSheet()">🧑‍🍳 Prep ahead</button>
    </div>
    ${days.map(d => {
      const off = !kfIsSchool(d), isToday = d === todayStr();
      const any = kids.some(k => kfPlan(d, k.id));
      return `<div class="kfday ${off ? 'off' : ''} ${isToday ? 'now' : ''}" onclick="kfDateSet('${d}')">
        <div class="kfday-h"><b>${kfFmt(d, { weekday: 'short', day: 'numeric', month: 'short' })}</b><span>${isToday ? 'Today ' : ''}${off ? '🏠' : '🎒'} ›</span></div>
        ${any ? kids.map(k => {
          const p = kfPlan(d, k.id) || {};
          const nm = s => { const m = kfMenu(p[s]); return m ? esc(m.name) : '<span style="color:var(--muted)">–</span>'; };
          return `<div class="kfday-k">${kids.length > 1 ? `<b>${esc(k.emoji || '🧒')} ${esc(k.name)}</b>` : ''}
            <div>🌅 ${nm('b')}</div><div>${off ? '🍽️' : '🍱'} ${nm('lm')} · ${nm('ls')} · ${nm('ln')}</div></div>`;
        }).join('') : `<div class="meta">${off ? 'Day off — tap to plan' : 'Not planned yet'}</div>`}
      </div>`;
    }).join('')}`;
}

function kfViewMenus() {
  const f = KF.mFilter;
  const chips = [['all', 'All'], ['b', '🌅 Breakfast'], ['l', '🍱 Mains'], ['s', '🥕 Veg & fruit'], ['n', '🧃 Snacks'], ['mine', '⭐ Mine'], ['hidden', '🙈 Hidden']];
  return `
    <input class="search" type="search" placeholder="🔍 Search menus / ingredients..." value="${esc(KF.mQ)}" oninput="KF.mQ=this.value;$('kfMenuList').innerHTML=kfMenuListHTML()" style="margin-top:12px">
    <div class="chips">${chips.map(([k, l]) => `<button class="chip ${f === k ? 'on' : ''}" onclick="KF.mFilter='${k}';render()">${l}</button>`).join('')}</div>
    <div class="actions" style="margin:0 0 12px">
      <button class="btn green" onclick="kfMenuEdit()">➕ Add my own menu</button>
      <button class="btn blue" onclick="kfAiSheet()">✨ AI ideas</button>
    </div>
    <div id="kfMenuList">${kfMenuListHTML()}</div>`;
}
function kfMenuListHTML() {
  const f = KF.mFilter, q = KF.mQ.trim().toLowerCase(), hidden = new Set(kfCfg().hidden || []);
  const list = kfAllMenus().filter(m => (f === 'hidden' ? hidden.has(m.id) : !hidden.has(m.id))
    && (f === 'all' || f === 'hidden' || (f === 'mine' ? !m.builtin : m.slots.includes(f)))
    && (!q || (m.name + ' ' + (m.ing || []).join(' ')).toLowerCase().includes(q)));
  const kids = kfKids(), stats = Object.fromEntries(kids.map(k => [k.id, kfStats(k.id)]));
  return `${list.length ? list.map(m => {
      const fb = kids.map(k => stats[k.id][m.id]).filter(Boolean).reduce((a, e) => ({ all: a.all + e.all, none: a.none + e.none }), { all: 0, none: 0 });
      return `<div class="row" onclick="kfMenuSheet('${m.id}')" style="cursor:pointer">
        <div class="row-main"><div class="name" style="white-space:normal">${esc(m.name)}${m.builtin ? '' : m.src === 'ai' ? ' <span class="kfa ai">AI</span>' : ' <span class="kfa me">Mine</span>'}</div>
          <div class="meta" style="white-space:normal">${[...m.slots].map(s => KF_TYPE_LABEL[s].split(' ')[0]).join('')} · ${kfMenuMeta(m, null)}${fb.all || fb.none ? ` · 😋${fb.all} 🙅${fb.none}` : ''}</div>
          ${(m.a || []).length ? `<div>${kfAllergenTags(m)}</div>` : ''}</div></div>`;
    }).join('') : '<div class="empty">No menus found</div>'}`;
}

function kfViewKids() {
  const kids = kfKids(), cfg = kfCfg();
  return `<div style="height:12px"></div>
    ${kids.map(k => {
      const st = kfStats(k.id);
      const ranked = Object.entries(st).map(([id, e]) => ({ m: kfMenu(id), s: e.all - 1.3 * e.none, e })).filter(x => x.m && (x.e.all || x.e.none));
      const fav = ranked.filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 4);
      const no = ranked.filter(x => x.s < 0).sort((a, b) => a.s - b.s).slice(0, 4);
      return `<div class="panel" onclick="kfKidSheet('${k.id}')" style="cursor:pointer">
        <div class="kfhead"><span style="font-size:30px">${esc(k.emoji || '🧒')}</span>
          <div style="flex:1"><b>${esc(k.name)}</b><div class="meta">${kfAgeText(k) || 'No birth date yet'}</div></div><span style="color:var(--muted)">Edit ›</span></div>
        <div class="meta" style="white-space:normal">Allergies: ${(k.allergies || []).map(a => KF_ALLERGENS[a]).join(', ') || 'none'}</div>
        <div class="meta" style="white-space:normal">Won't eat: ${(k.avoid || []).map(esc).join(', ') || '-'}${k.nutFree ? ' · 🏫 Nut-free school' : ''}</div>
        ${fav.length ? `<div class="meta" style="white-space:normal;margin-top:6px">😋 Likes: ${fav.map(x => esc(x.m.name)).join(', ')}</div>` : ''}
        ${no.length ? `<div class="meta" style="white-space:normal">🙅 Rarely eats: ${no.map(x => esc(x.m.name)).join(', ')}</div>` : ''}
      </div>`;
    }).join('')}
    <button class="btn blue" style="margin:0 0 12px" onclick="kfKidSheet()">➕ Add a child</button>
    <div class="panel"><h3>⚙️ Planning settings</h3>
      <label class="switchrow"><span>Same menu for all kids<small>Breakfast and main, when everyone can eat it (cook once, save time)</small></span>
        <input type="checkbox" ${cfg.same !== false ? 'checked' : ''} onchange="kfPut('cfg',{...kfCfg(),same:this.checked})"><i></i></label>
    </div>
    <div class="panel"><h3>✨ AI menu ideas</h3>
      <div class="hint">Uses your own Claude API key from console.anthropic.com. The key is stored on this device only — it is never synced or shared with your household</div>
      <label class="field"><span>API key</span><input id="kf_key" type="password" autocomplete="off" placeholder="sk-ant-..." value="${esc(localStorage.getItem('kfAiKey') || '')}"></label>
      <label class="field"><span>Model</span><select id="kf_model">${Object.entries(KF_MODELS).map(([v, l]) => `<option value="${v}" ${(localStorage.getItem('kfAiModel') || 'claude-haiku-5-5') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <button class="btn green" onclick="kfSaveKey()">💾 Save</button>
    </div>
    <div class="hint">⚠️ The allergy filter is only a helper. Real ingredients depend on the brand and recipe — always read the label. For severe allergies, talk to a doctor or dietitian</div>`;
}
function kfSaveKey() {
  try { localStorage.setItem('kfAiKey', $('kf_key').value.trim()); localStorage.setItem('kfAiModel', $('kf_model').value); } catch (e) {}
  toast('Saved (this device only)');
}

// ---------- Sheets ----------
function kfKidSheet(id) {
  const k = id ? kfKid(id) : { name: '', emoji: '👧', born: '', allergies: [], avoid: [], nutFree: true };
  openSheet(`<h3>${id ? 'Edit child' : 'Add a child'}</h3>
    <label class="field"><span>Name</span><input id="ke_name" value="${esc(k.name)}" placeholder="e.g. Mia"></label>
    <div class="field"><span>Icon</span><div class="chips" id="ke_emoji" style="margin:0">${KF_EMOJI.map(e => `<button type="button" class="chip ${k.emoji === e ? 'on' : ''}" data-v="${e}" onclick="kfOne(this)" style="font-size:20px;padding:4px 12px">${e}</button>`).join('')}</div></div>
    <label class="field"><span>Birth month/year (for age and portion size)</span><input id="ke_born" type="month" value="${esc(k.born || '')}" max="${todayStr().slice(0, 7)}"></label>
    <div class="field"><span>Food allergies (tap to select)</span><div class="chips" id="ke_all" style="margin:0">${Object.entries(KF_ALLERGENS).map(([c, l]) =>
      `<button type="button" class="chip ${(k.allergies || []).includes(c) ? 'on' : ''}" data-v="${c}" onclick="this.classList.toggle('on')">${l}</button>`).join('')}</div></div>
    <label class="field"><span>Won't eat / dislikes (comma separated)</span><input id="ke_avoid" value="${esc((k.avoid || []).join(', '))}" placeholder="e.g. mushrooms, pork, green onion"></label>
    <label class="switchrow" style="margin-bottom:12px"><span>Nut-free school<small>School-day lunches and snacks will have no peanuts or tree nuts</small></span>
      <input type="checkbox" id="ke_nut" ${k.nutFree ? 'checked' : ''}><i></i></label>
    <button class="btn blue" onclick="kfKidSave('${id || ''}')">${id ? '💾 Save' : '➕ Add'}</button>
    ${id ? `<button class="btn danger" onclick="kfKidDelete('${id}')">🗑️ Delete</button>` : ''}`);
}
function kfOne(el) { el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); }
const kfChipVals = id => [...document.querySelectorAll(`#${id} .chip.on`)].map(b => b.dataset.v);
function kfKidSave(id) {
  const name = $('ke_name').value.trim();
  if (!name) { toast('Enter a name first'); return; }
  const old = id ? kfKid(id) : null, kid = old ? old.id : 'K' + Date.now();
  kfPut('kid_' + kid, {
    t: 'kid', id: kid, name, emoji: kfChipVals('ke_emoji')[0] || '🧒', born: $('ke_born').value,
    allergies: kfChipVals('ke_all'), avoid: $('ke_avoid').value.split(/[,،、\n]/).map(s => s.trim()).filter(Boolean),
    nutFree: $('ke_nut').checked, order: old ? old.order : kfKids().length
  });
  closeSheet(); render(); toast(id ? 'Saved' : `Added ${name}`);
}
function kfKidDelete(id) {
  const k = kfKid(id);
  if (!confirm(`Delete ${k.name}? This child's meal plans and eating notes are deleted too`)) return;
  Object.keys(KF.docs).filter(d => KF.docs[d].t === 'plan' && KF.docs[d].kid === id).forEach(kfDel);
  kfDel('kid_' + id); closeSheet(); render();
}

function kfChoose(date, kidId, slot) {
  const k = kfKid(kidId), type = KF_SLOT_TYPE[slot], st = kfStats(kidId);
  const all = kfMenus().filter(m => m.slots.includes(type));
  const ok = all.filter(m => kfSafe(k, m, type, date).ok).sort((a, b) => {
    const s = m => (st[m.id] ? st[m.id].all - 1.3 * st[m.id].none : 0) + kfStockFrac(m);
    return s(b) - s(a);
  });
  const hidden = all.length - ok.length;
  KF.choose = { date, kidId, slot };
  openSheet(`<h3>${KF_TYPE_LABEL[type]} · ${esc(k.name)}</h3>
    <div class="hint">${kfFmt(date)} · sorted by what your child likes and what's at home${hidden ? ` · ${hidden} menu${hidden === 1 ? '' : 's'} hidden as unsuitable for ${esc(k.name)}` : ''}</div>
    <input class="search" type="search" placeholder="🔍 Search..." oninput="kfChooseFilter(this.value)" style="margin-bottom:10px">
    <div id="kfChooseList">${ok.map(m => {
      const e = st[m.id], f = kfStockFrac(m);
      return `<div class="row" data-q="${esc((m.name + ' ' + m.ing.join(' ')).toLowerCase())}" onclick="kfChosen('${m.id}')" style="cursor:pointer">
        <div class="row-main"><div class="name" style="white-space:normal">${esc(m.name)}</div>
        <div class="meta" style="white-space:normal">${kfMenuMeta(m, k)}${f >= 1 ? ' · ✅ all at home' : f > 0 ? ` · ${Math.round(f * 100)}% at home` : ''}${e && (e.all || e.none) ? ` · 😋${e.all} 🙅${e.none}` : ''}</div></div></div>`;
    }).join('') || '<div class="empty">No suitable menus — try adding your own</div>'}</div>
    <button class="btn ghost" onclick="kfChosen('')">Leave this meal empty</button>
    <button class="btn green" onclick="kfMenuEdit(null,'${type}')">➕ New menu not in the list</button>`);
}
function kfChooseFilter(q) {
  q = q.trim().toLowerCase();
  document.querySelectorAll('#kfChooseList .row').forEach(r => { r.style.display = !q || r.dataset.q.includes(q) ? '' : 'none'; });
}
function kfChosen(id) {
  const c = KF.choose; if (!c) return;
  kfSetSlot(c.date, c.kidId, c.slot, id);
  KF.choose = null; closeSheet(); render();
}

function kfMenuSheet(id) {
  const m = kfMenu(id); if (!m) return;
  const hidden = (kfCfg().hidden || []).includes(id), kids = kfKids();
  const have = { have: '✅', out: '🛒', none: '➖', pantry: '🧂' };
  openSheet(`<h3>${esc(m.name)}</h3>
    <div class="meta" style="white-space:normal;margin-bottom:8px">${[...m.slots].map(s => KF_TYPE_LABEL[s]).join(' · ')}<br>${kfMenuMeta(m, null)}</div>
    ${(m.a || []).length ? `<div style="margin-bottom:8px">${kfAllergenTags(m)}</div>` : '<div class="hint">No major allergens in this recipe (still check ingredient labels)</div>'}
    <div class="panel" style="margin-bottom:10px"><h3>🧺 Ingredients</h3>
      ${m.ing.map(i => { const h = kfHave(i); return `<div class="line"><span>${have[h]} ${esc(i)}</span><small style="color:var(--muted)">${{ have: 'at home', out: 'out / to buy', none: 'not in pantry', pantry: 'staple' }[h]}</small></div>`; }).join('')}
    </div>
    ${(m.steps || []).length ? `<div class="panel" style="margin-bottom:10px"><h3>👩‍🍳 Steps</h3>${m.steps.map((s, n) => `<div class="line" style="justify-content:flex-start;gap:8px"><b>${n + 1}.</b><span>${esc(s)}</span></div>`).join('')}</div>` : ''}
    ${m.tip ? `<div class="hint">💡 ${esc(m.tip)}</div>` : ''}
    ${kids.length ? `<div class="hint">${kids.map(k => { const s = kfSafe(k, m, m.slots.includes('b') ? 'b' : 'l', todayStr()); return `${esc(k.emoji || '🧒')} ${esc(k.name)}: ${s.ok ? '✅ can eat' : '⛔ ' + s.why}`; }).join('<br>')}</div>` : ''}
    ${m.builtin ? `<button class="btn ghost" onclick="kfMenuEdit('${m.id}')">📝 Copy and edit as my menu</button>
      <button class="btn ${hidden ? 'green' : 'danger'}" onclick="kfHide('${m.id}')">${hidden ? '👁️ Unhide' : '🙈 Hide this menu (never pick it)'}</button>`
      : `<button class="btn blue" onclick="kfMenuEdit('${m.id}')">✏️ Edit</button>
      <button class="btn danger" onclick="kfMenuDelete('${m.id}')">🗑️ Delete menu</button>`}`);
}
function kfHide(id) {
  const c = kfCfg(), h = new Set(c.hidden || []);
  h.has(id) ? h.delete(id) : h.add(id);
  kfPut('cfg', { ...c, t: 'cfg', hidden: [...h] }); closeSheet(); render();
}
function kfMenuDelete(id) {
  if (!confirm('Delete this menu? (Plans using it will show it as deleted)')) return;
  kfDel('menu_' + id); closeSheet(); render();
}

function kfMenuEdit(id, type) {
  if (!type) KF.choose = null;
  const src = id ? kfMenu(id) : null;
  const copy = src && src.builtin;
  const m = src ? src : { name: '', slots: type || 'l', g: '', a: [], ing: [], mins: 15, f: '', tip: '', steps: [] };
  const chip = (grp, v, l, on) => `<button type="button" class="chip ${on ? 'on' : ''}" data-v="${v}" onclick="this.classList.toggle('on')">${l}</button>`;
  KF.editing = copy ? null : id;
  openSheet(`<h3>${!src ? 'Add my own menu' : copy ? 'My menu (copied from the library)' : 'Edit menu'}</h3>
    <label class="field"><span>Menu name</span><input id="me_name" value="${esc(m.name)}" placeholder="e.g. Ham fried rice"></label>
    <div class="field"><span>Use for</span><div class="chips" id="me_slots" style="margin:0">${Object.entries(KF_TYPE_LABEL).map(([v, l]) => chip('s', v, l, m.slots.includes(v))).join('')}</div></div>
    <div class="field"><span>Food groups</span><div class="chips" id="me_g" style="margin:0">${Object.entries(KF_GROUPS).map(([v, l]) => chip('g', v, l, (m.g || '').includes(v))).join('')}</div></div>
    <label class="field"><span>Ingredients (comma separated — use the same names as your pantry so the app can check them)</span><input id="me_ing" value="${esc((m.ing || []).join(', '))}" placeholder="e.g. rice, eggs, ham, soy sauce" oninput="kfAutoAllergens()"></label>
    <div class="field"><span>Allergens (auto-detected from ingredients, editable)</span><div class="chips" id="me_a" style="margin:0">${Object.entries(KF_ALLERGENS).map(([v, l]) => chip('a', v, l, (m.a || []).includes(v))).join('')}</div></div>
    <div class="grid2">
      <label class="field"><span>Prep time (min)</span><input id="me_mins" type="number" inputmode="numeric" value="${m.mins || ''}"></label>
      <div></div>
    </div>
    <div class="field"><span>Options</span><div class="chips" id="me_f" style="margin:0">${[['t', '🔥 Hot thermos'], ['n', '🌙 Prep the night before'], ['p', '🧊 Make ahead on the weekend'], ['c', '✂️ Cut small for little ones'], ['x', '⛔ Not for under-4s']].map(([v, l]) => chip('f', v, l, (m.f || '').includes(v))).join('')}</div></div>
    <label class="field"><span>Steps (one per line, optional)</span><textarea id="me_steps" rows="3" class="kfta">${esc((m.steps || []).join('\n'))}</textarea></label>
    <label class="field"><span>Tip (optional)</span><input id="me_tip" value="${esc(m.tip || '')}"></label>
    <button class="btn blue" onclick="kfMenuSave()">💾 Save menu</button>`);
  if (!src) kfAutoAllergens();
}
function kfAutoAllergens() {
  const found = kfDetect($('me_name').value + ' ' + $('me_ing').value.split(',').join(' | '));
  document.querySelectorAll('#me_a .chip').forEach(c => { if (found.includes(c.dataset.v)) c.classList.add('on'); });
}
function kfMenuSave() {
  const name = $('me_name').value.trim();
  if (!name) { toast('Enter a menu name first'); return; }
  const slots = kfChipVals('me_slots').join('');
  if (!slots) { toast('Choose which meal it is for'); return; }
  const id = KF.editing || 'M' + Date.now(), old = KF.docs['menu_' + id] || {};
  kfPut('menu_' + id, {
    ...old, t: 'menu', id, name, slots, g: kfChipVals('me_g').join(''), a: kfChipVals('me_a'),
    ing: $('me_ing').value.split(/[,،、\n]/).map(s => s.trim()).filter(Boolean),
    mins: Math.max(0, parseInt($('me_mins').value) || 0), f: kfChipVals('me_f').join(''),
    steps: $('me_steps').value.split('\n').map(s => s.trim()).filter(Boolean), tip: $('me_tip').value.trim(), src: old.src || 'user'
  });
  KF.editing = null;
  const c = KF.choose;
  if (c && slots.includes(KF_SLOT_TYPE[c.slot])) { kfSetSlot(c.date, c.kidId, c.slot, id); KF.choose = null; }
  closeSheet(); render(); toast('Menu saved');
}

// Ingredients for some days → have / missing, and send the missing ones to 🛒 To Buy
function kfIngList(dates) {
  const count = {};
  dates.forEach(d => kfKids().forEach(k => {
    const p = kfPlan(d, k.id); if (!p) return;
    Object.keys(KF_SLOTS).forEach(s => { const m = kfMenu(p[s]); if (m) m.ing.forEach(i => { count[i] = (count[i] || 0) + 1; }); });
  }));
  return Object.entries(count).map(([ing, n]) => ({ ing, n, h: kfHave(ing) }))
    .sort((a, b) => ['none', 'out', 'have', 'pantry'].indexOf(a.h) - ['none', 'out', 'have', 'pantry'].indexOf(b.h) || b.n - a.n);
}
function kfIngSheet(dates) {
  const list = kfIngList(dates);
  KF.ingDates = dates;
  if (!list.length) { toast('No menus planned for these days yet — plan first'); return; }
  const need = list.filter(x => x.h === 'none' || x.h === 'out');
  const label = dates.length === 1 ? kfFmt(dates[0]) : `${kfFmt(dates[0], { day: 'numeric', month: 'short' })} – ${kfFmt(dates[dates.length - 1], { day: 'numeric', month: 'short' })}`;
  openSheet(`<h3>🛒 Ingredients needed</h3>
    <div class="hint">${label} · checked against 📦 Pantry · tick what to buy and send it to "To Buy"</div>
    ${list.map(x => {
      const it = kfFindItem(x.ing), buy = x.h === 'none' || x.h === 'out';
      const note = { have: `✅ have${it ? ` (${esc(it.name)}${isMisc(it) ? '' : ` ${it.amount} ${esc(it.unit)}`})` : ''}`, out: it && isLow(it) ? '🛒 already on the shopping list' : '⚠️ ran out', none: 'not in pantry', pantry: '🧂 staple (assumed at home)' }[x.h];
      const already = x.h === 'out' && it && isLow(it);
      return `<label class="rec ${buy && !already ? 'on' : ''}" style="display:block">
        <span class="rec-top">${buy && !already ? `<input type="checkbox" checked data-ing="${esc(x.ing)}">` : '<span style="width:22px"></span>'}
        <span style="flex:1"><span class="name" style="font-size:15px">${esc(x.ing)}</span> <small style="color:var(--muted)">× ${x.n} meal${x.n === 1 ? '' : 's'}</small>
        <div class="meta">${note}</div></span></span></label>`;
    }).join('')}
    ${need.length ? `<button class="btn green" onclick="kfSendShopping()">🛒 Send ticked items to "To Buy"</button>` : '<div class="empty" style="padding:14px">You have everything ✅</div>'}
    <div class="hint">Have it but the app can't find it? Go to 📦 Pantry › tap the item › <b>Also called</b> and enter the ingredient name, e.g. "eggs"</div>`);
}
function kfSendShopping() {
  const picks = [...document.querySelectorAll('#sheetBody input[data-ing]:checked')].map(c => c.dataset.ing);
  if (!picks.length) { toast('Nothing ticked yet'); return; }
  let n = 0;
  picks.forEach((ing, k) => {
    const it = kfFindItem(ing);
    if (it) {
      if (isLow(it)) return;
      it.want = true; n++;
      if (syncing()) KSync.setFields(SYNC.hid, it.id, { want: true });
    } else {
      const ni = { id: Date.now() + k, name: ing, amount: 0, price: 0, minAmount: 0, store: stores[0], unit: units[0], barcode: '', kind: 'misc', want: true, lifeDays: 0 };
      items.push(ni); n++;
      if (syncing()) KSync.putItem(SYNC.hid, ni);
    }
  });
  save(); closeSheet(); render();
  toast(n ? `Added ${n} item${n === 1 ? '' : 's'} to "To Buy" 🛒` : 'Already all on the shopping list');
}

function kfPrepSheet() {
  const start = kfWeekStart(), days = [0, 1, 2, 3, 4].map(i => kfAdd(start, i)), kids = kfKids();
  const batch = new Map(), nights = [], hot = new Set();
  days.forEach(d => {
    const tonight = [];
    kids.forEach(k => {
      const p = kfPlan(d, k.id); if (!p) return;
      Object.keys(KF_SLOTS).forEach(s => {
        const m = kfMenu(p[s]); if (!m) return;
        if ((m.f || '').includes('p')) batch.set(m.id, m);
        if ((m.f || '').includes('n') && !tonight.includes(m.name)) tonight.push(m.name);
        if ((m.f || '').includes('t') && s !== 'b') hot.add(d);
      });
    });
    if (tonight.length) nights.push([kfAdd(d, -1), d, tonight]);
  });
  openSheet(`<h3>🧑‍🍳 Prep ahead</h3>
    <div class="hint">Week of ${kfFmt(days[0], { day: 'numeric', month: 'short' })} – ${kfFmt(days[4], { day: 'numeric', month: 'short' })}</div>
    <div class="panel"><h3>🧊 Make on Sunday (fridge / freezer)</h3>
      ${batch.size ? [...batch.values()].map(m => `<div class="line"><span>• ${esc(m.name)}</span></div>${m.tip ? `<div class="hint" style="margin:0 0 6px 12px">${esc(m.tip)}</div>` : ''}`).join('') : '<div class="hint">Nothing to make ahead</div>'}</div>
    <div class="panel"><h3>🌙 Prep the night before</h3>
      ${nights.length ? nights.map(([n, d, l]) => `<div class="line" style="display:block"><b>${kfFmt(n, { weekday: 'long' })} night</b> <small style="color:var(--muted)">for ${kfFmt(d, { weekday: 'short' })}</small><div class="meta" style="white-space:normal">${l.map(esc).join(', ')}</div></div>`).join('') : '<div class="hint">None</div>'}</div>
    <div class="panel"><h3>🔥 Hot thermos days</h3>
      <div class="hint" style="margin:0">${hot.size ? [...hot].map(d => kfFmt(d, { weekday: 'long' })).join(', ') + ' · preheat the thermos with boiling water for 5 minutes before filling' : 'None this week'}</div></div>
    <button class="btn green" onclick="kfIngSheet(${esc(JSON.stringify(days))})">🛒 See ingredients for the whole week</button>`);
}

// ---------- AI ideas (Claude API, user's own key, called straight from the phone) ----------
function kfAiSheet() {
  const key = localStorage.getItem('kfAiKey');
  if (!kfKids().length) { toast('Add a child first'); kfGo('kids'); return; }
  if (!key) {
    openSheet(`<h3>✨ AI ideas</h3>
      <div class="hint">Enter your Claude API key first (from console.anthropic.com › API Keys). The key is stored on this device only. Each request costs about a few cents</div>
      <label class="field"><span>API key</span><input id="kf_key" type="password" autocomplete="off" placeholder="sk-ant-..."></label>
      <label class="field"><span>Model</span><select id="kf_model">${Object.entries(KF_MODELS).map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label>
      <button class="btn green" onclick="kfSaveKey();kfAiSheet()">💾 Save and continue</button>`);
    return;
  }
  kfAiRender();
}
function kfAiRender() {
  const a = KF.ai, date = KF.date || todayStr();
  openSheet(`<h3>✨ AI ideas</h3>
    <div class="field"><span>Menus for</span><div class="chips" style="margin:0">${[['b', '🌅 Breakfast'], ['l', '🍱 Lunchbox main'], ['n', '🧃 Snack']].map(([v, l]) =>
      `<button type="button" class="chip ${a.type === v ? 'on' : ''}" onclick="KF.ai.type='${v}';KF.ai.note=$('kf_note').value;kfAiRender()">${l}</button>`).join('')}</div></div>
    <label class="field"><span>Anything else? (optional)</span><input id="kf_note" value="${esc(a.note)}" placeholder="e.g. use leftover chicken / under 10 min / Japanese food"></label>
    <label class="switchrow" style="margin-bottom:10px"><span>Use what's at home first<small>Sends your pantry item names to the AI</small></span>
      <input type="checkbox" id="kf_stock" ${a.useStock ? 'checked' : ''}><i></i></label>
    <button class="btn purple" onclick="kfAiAsk()" ${a.busy ? 'disabled' : ''}>${a.busy ? '⏳ Thinking up menus...' : '✨ Get 4 menu ideas'}</button>
    ${a.err ? `<div class="kfwarn" style="margin-top:10px">${esc(a.err)}</div>` : ''}
    ${a.list.map((m, n) => {
      const kids = kfKids(), type = a.type, slot = { b: 'b', l: 'lm', n: 'ln' }[type];
      const safe = kids.map(k => ({ k, s: kfSafe(k, m, type, date) }));
      return `<div class="panel" style="margin-top:12px">
        <h3>${esc(m.name)}</h3>
        <div class="meta" style="white-space:normal">${kfMenuMeta(m, null)}</div>
        <div style="margin:6px 0">${kfAllergenTags(m) || '<span class="hint">No major allergens (as reported by the AI)</span>'}</div>
        <div class="meta" style="white-space:normal">🧺 ${m.ing.map(i => `${kfHave(i) === 'have' ? '✅' : ''}${esc(i)}`).join(', ')}</div>
        ${m.steps.length ? `<div class="meta" style="white-space:normal;margin-top:6px">${m.steps.map((s, i) => `${i + 1}. ${esc(s)}`).join('<br>')}</div>` : ''}
        ${m.tip ? `<div class="hint">💡 ${esc(m.tip)}</div>` : ''}
        <div class="hint">${safe.map(x => `${esc(x.k.emoji || '🧒')} ${esc(x.k.name)}: ${x.s.ok ? '✅' : '⛔ ' + x.s.why}`).join(' · ')}</div>
        <div class="actions">
          <button class="btn ghost" onclick="kfAiSave(${n})">💾 Save to library</button>
          <button class="btn blue" onclick="kfAiUse(${n},'${slot}')" ${safe.some(x => x.s.ok) ? '' : 'disabled'}>📅 Use ${kfDateLabel(date).replace(/^(Today|Tomorrow|Yesterday)$/, w => w.toLowerCase())}</button>
        </div></div>`;
    }).join('')}
    ${a.list.length ? '<div class="hint">⚠️ The AI may miss ingredients or allergens. Always check ingredients and labels before cooking</div>' : ''}`);
}
function kfAiPrompt(type, note, useStock) {
  const kids = kfKids(), date = KF.date || todayStr();
  const recent = [];
  for (let i = -7; i <= 7; i++) kids.forEach(k => { const p = kfPlan(kfAdd(date, i), k.id); if (p) Object.keys(KF_SLOTS).forEach(s => { const m = kfMenu(p[s]); if (m && !recent.includes(m.name)) recent.push(m.name); }); });
  const stock = useStock ? items.filter(i => isMisc(i) ? !i.want : i.amount > 0).map(i => i.name).slice(0, 80) : [];
  const nut = type !== 'b' && kids.some(k => k.nutFree);
  const what = { b: 'a school-day breakfast that is quick to make (20 minutes or less) or can be prepped the night before', l: 'a lunchbox main for school that tastes good and stays safe until lunchtime (mark thermos if it should be packed hot)', n: 'a lunchbox snack that is easy to eat and not messy' }[type];
  return `You are a children's nutritionist helping parents plan meals. The family lives in Canada (shops at Costco, Walmart and Asian grocery stores) and enjoys both Thai and Western food.
Suggest 4 different menus for: ${what}

Kids:
${kids.map(k => `- ${k.name}: age ${kfAgeText(k) || 'not given'}; allergies: ${(k.allergies || []).map(a => KF_ALLERGENS[a]).join(', ') || 'none'}; won't eat: ${(k.avoid || []).join(', ') || '-'}`).join('\n')}
${nut ? '- Nut-free school: no peanuts or tree nuts of any kind (including peanut butter, Nutella, granola with nuts)\n' : ''}${kids.some(k => kfAge(k) !== null && kfAge(k) < 4) ? '- There is a child under 4: avoid choking hazards (popcorn, whole nuts, hard candy) and say to cut food small\n' : ''}
Every menu must be safe for every child above: no allergens and nothing they won't eat, including in sauces and seasonings.
Follow Canada's Food Guide: aim for vegetables & fruits, whole grains and protein.
${stock.length ? `Already at home (use first when it fits): ${stock.join(', ')}\n` : ''}${recent.length ? `Menus already eaten/planned around now (don't repeat): ${recent.join(', ')}\n` : ''}${note ? `Extra request from the parents: ${note}\n` : ''}
Reply only with a JSON object {"menus": [...]} and no other text. Each menu has the keys:
"name" (short menu name in English), "groups" (array of "v"=vegetables & fruit, "g"=grains/starches, "p"=protein incl. dairy),
"allergens" (array of codes, every one actually present, including in sauces: "pn" peanuts, "tn" tree nuts, "mk" milk, "eg" eggs, "wh" wheat/gluten (incl. soy sauce), "so" soy, "fi" fish (incl. fish sauce), "sh" shellfish (incl. oyster sauce, shrimp paste), "se" sesame, "mu" mustard),
"ing" (array of short English ingredient names, lowercase, e.g. "eggs", "rice", "carrot"), "mins" (minutes of work in the morning), "thermos" (true if it should go in a hot thermos),
"night_before" (true if it needs prep the night before), "steps" (array of 2-4 short steps in English), "tip" (one sentence in English)`;
}
// Shape of the AI answer (sent as output_config.format)
const KF_AI_SCHEMA = (() => {
  const str = { type: 'string' }, arr = items => ({ type: 'array', items });
  return {
    type: 'object', additionalProperties: false, required: ['menus'],
    properties: { menus: arr({
      type: 'object', additionalProperties: false,
      required: ['name', 'groups', 'allergens', 'ing', 'mins', 'thermos', 'night_before', 'steps', 'tip'],
      properties: {
        name: str,
        groups: arr({ type: 'string', enum: ['v', 'g', 'p'] }),
        allergens: arr({ type: 'string', enum: ['pn', 'tn', 'mk', 'eg', 'wh', 'so', 'fi', 'sh', 'se', 'mu'] }),
        ing: arr(str), mins: { type: 'integer' }, thermos: { type: 'boolean' }, night_before: { type: 'boolean' },
        steps: { type: 'array', items: str, description: 'cooking steps' }, tip: str
      }
    }) }
  };
})();

async function kfAiAsk() {
  const a = KF.ai;
  a.note = $('kf_note').value.trim(); a.useStock = $('kf_stock').checked;
  a.busy = true; a.err = ''; a.list = []; kfAiRender();
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json', 'x-api-key': localStorage.getItem('kfAiKey'),
        'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true'
      },
      // Claude 5.5 models think before answering and that thinking counts toward max_tokens, so leave plenty of room;
      // output_config.format makes the answer always valid JSON in the shape below.
      body: JSON.stringify({
        model: localStorage.getItem('kfAiModel') || 'claude-haiku-5-5', max_tokens: 16000,
        messages: [{ role: 'user', content: kfAiPrompt(a.type, a.note, a.useStock) }],
        output_config: { effort: 'low', format: { type: 'json_schema', schema: KF_AI_SCHEMA } }
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(res.status === 401 ? 'Invalid API key (change it in 👧 Kids › AI)' : res.status === 429 ? 'Too many requests or out of credit — try again later' : (data.error && data.error.message) || ('HTTP ' + res.status));
    if (data.stop_reason === 'refusal') throw new Error('The AI declined this request — try changing the "Anything else?" text');
    if (data.stop_reason === 'max_tokens') throw new Error('The AI answer was too long — try again, or ask for shorter answers in "Anything else?"');
    const text = (data.content || []).filter(c => c.type === 'text').map(c => c.text).join('').trim();
    let menus = null;
    try { const j = JSON.parse(text); menus = Array.isArray(j) ? j : j.menus; } catch (e) {
      const m = text.match(/\[[\s\S]*\]/);   // older replies: a bare array somewhere in the text
      if (m) try { menus = JSON.parse(m[0]); } catch (e2) {}
    }
    if (!Array.isArray(menus)) throw new Error('The AI reply could not be read — try again' + (text ? '' : ' (empty reply)'));
    a.list = menus.filter(x => x && x.name).slice(0, 6).map((x, n) => {
      const ing = (Array.isArray(x.ing) ? x.ing : []).map(String).map(s => s.trim()).filter(Boolean);
      const codes = (Array.isArray(x.allergens) ? x.allergens : []).filter(c => KF_ALLERGENS[c]);
      const detected = kfDetect(x.name + ' | ' + ing.join(' | '));
      return {
        id: 'A' + Date.now() + n, name: String(x.name).slice(0, 80), slots: a.type,
        g: (Array.isArray(x.groups) ? x.groups : []).filter(g => KF_GROUPS[g]).join(''),
        a: [...new Set([...codes, ...detected])], ing, mins: Math.max(0, parseInt(x.mins) || 0),
        f: (x.thermos ? 't' : '') + (x.night_before ? 'n' : ''),
        steps: (Array.isArray(x.steps) ? x.steps : []).map(String).slice(0, 6), tip: String(x.tip || '').slice(0, 200), src: 'ai'
      };
    });
    if (!a.list.length) throw new Error('No menus came back — try again');
  } catch (e) {
    a.err = /Failed to fetch|NetworkError|Load failed/i.test(e.message) ? 'Could not reach the AI — check your internet' : e.message;
  }
  a.busy = false;
  if ($('backdrop').classList.contains('open')) kfAiRender();
}
function kfAiSave(n) {
  const m = KF.ai.list[n]; if (!m) return null;
  const id = 'M' + m.id.slice(1);
  if (!KF.docs['menu_' + id]) { const { builtin, ...d } = m; kfPut('menu_' + id, { ...d, t: 'menu', id }); }
  toast('Saved to your menu library ⭐');
  return id;
}
function kfAiUse(n, slot) {
  const m = KF.ai.list[n], id = kfAiSave(n), date = KF.date || todayStr();
  let used = 0;
  kfKids().forEach(k => { if (kfSafe(k, m, KF.ai.type, date).ok) { kfSetSlot(date, k.id, slot, id); used++; } });
  closeSheet(); KF.sub = 'today'; render();
  toast(`Added "${m.name}" for ${used} kid${used === 1 ? '' : 's'}`);
}

// ---------- Styles ----------
(function kfStyles() {
  const s = document.createElement('style');
  s.textContent = `
.seg.kfseg{grid-template-columns:repeat(4,1fr)}
.seg.kfseg button{font-size:13px;padding:9px 2px}
.kfdate{display:flex;align-items:center;gap:8px;margin:12px 0}
.kfdate button{flex-shrink:0;width:44px;height:44px;border-radius:12px;border:1px solid var(--line);background:var(--card2);color:var(--text);font-size:22px}
.kfdate div{flex:1;text-align:center}.kfdate b{display:block;font-size:17px}.kfdate small{color:var(--muted);font-size:12px}
.kfhead{display:flex;align-items:center;gap:10px;margin-bottom:8px}.kfhead b{font-size:17px}
.kfmeter{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 2px}
.kfg{font-size:12px;border-radius:999px;padding:3px 9px;background:var(--bg);color:var(--muted);border:1px solid var(--line)}
.kfg.ok{background:rgba(22,163,74,.16);border-color:rgba(22,163,74,.6);color:#86efac}
.kfsec{font-size:13px;color:var(--muted);font-weight:600;margin:12px 2px 6px}
.kfslot{display:flex;align-items:center;gap:6px;background:var(--card2);border-radius:12px;padding:8px 8px 8px 12px;margin-bottom:6px}
.kfslot-main{flex:1;min-width:0;cursor:pointer}
.kflab{font-size:11px;color:var(--muted)}
.kfslot .name{font-size:15px;white-space:normal}.kfslot .meta{white-space:normal}
.kfbtn{flex-shrink:0;width:40px;height:40px;border:none;border-radius:10px;background:var(--bg);color:var(--text);font-size:17px}
.kfrate{display:flex;gap:6px;margin:0 0 8px}
.kfrate button{flex:1;padding:7px 2px;border-radius:10px;border:1px solid var(--line);background:transparent;color:var(--muted);font-size:13px}
.kfrate button.on.all{background:var(--green);border-color:var(--green);color:#fff}
.kfrate button.on.half{background:#ca8a04;border-color:#ca8a04;color:#fff}
.kfrate button.on.none{background:#dc2626;border-color:#dc2626;color:#fff}
.kfa{display:inline-block;font-size:11px;border-radius:6px;padding:1px 6px;background:rgba(239,68,68,.15);color:#fca5a5;margin:3px 4px 0 0}
.kfa.nut{background:rgba(234,88,12,.18);color:#fdba74}.kfa.ai{background:rgba(147,51,234,.25);color:#d8b4fe}.kfa.me{background:rgba(59,130,246,.22);color:#93c5fd}
.kfwarn{background:rgba(250,204,21,.1);border:1px solid rgba(250,204,21,.45);color:#fde68a;border-radius:12px;padding:10px 12px;font-size:14px;margin:0 0 12px;line-height:1.5}
.kfday{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin-bottom:8px;cursor:pointer}
.kfday.off{opacity:.72}.kfday.now{border-color:var(--blue)}
.kfday-h{display:flex;justify-content:space-between;font-size:15px;margin-bottom:4px}.kfday-h span{color:var(--muted);font-size:13px}
.kfday-k{font-size:13px;color:#cbd5e1;line-height:1.55;margin-top:2px}.kfday-k b{font-size:13px;color:var(--text)}
.kfta{width:100%;padding:12px;background:var(--bg);border:1px solid var(--line);border-radius:12px;color:var(--text);font:inherit;font-size:16px;resize:vertical}
.btn[disabled]{opacity:.5}
`;
  document.head.appendChild(s);
})();
