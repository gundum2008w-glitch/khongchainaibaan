// ===================================================================
// 🍱 อาหารลูก — Kid food planner tab for ของใช้ในบ้าน
// Loaded by index.html before the main script. Everything here is prefixed kf / KF
// so nothing clashes with the main app. Uses the main app's helpers at call time:
// $, esc, toast, openSheet, closeSheet, render, softRender, save, items, stores, units,
// isMisc, isLow, syncing, SYNC, KSync, todayStr.
// ===================================================================

// ---------- Reference data ----------
// Food groups follow Canada's Food Guide plate: ½ vegetables & fruits, ¼ whole grains, ¼ protein foods (dairy counts as protein).
const KF_GROUPS = { v: '🥦 ผัก-ผลไม้', g: '🍚 ธัญพืช', p: '🍗 โปรตีน' };
// Canada's priority food allergens
const KF_ALLERGENS = {
  pn: '🥜 ถั่วลิสง', tn: '🌰 ถั่วเปลือกแข็ง', mk: '🥛 นม', eg: '🥚 ไข่', wh: '🌾 ข้าวสาลี/กลูเตน',
  so: '🫘 ถั่วเหลือง', fi: '🐟 ปลา', sh: '🦐 กุ้ง/ปู/หอย', se: '⚪ งา', mu: '🟡 มัสตาร์ด'
};
const KF_ALLERGEN_WORDS = {
  pn: ['ถั่วลิสง', 'เนยถั่ว', 'peanut'],
  tn: ['อัลมอนด์', 'วอลนัท', 'มะม่วงหิมพานต์', 'เม็ดมะม่วง', 'พิสตาชิโอ', 'เฮเซลนัท', 'พีแคน', 'แมคคาเดเมีย', 'almond', 'walnut', 'cashew', 'pecan', 'hazelnut', 'pistachio', 'nutella'],
  mk: ['นมสด', 'นมวัว', 'เนย', 'ชีส', 'โยเกิร์ต', 'ครีม', 'นมข้น', 'นมจืด', 'นมกล่อง', 'cheese', 'milk', 'yogurt', 'cream', 'butter'],
  eg: ['ไข่', 'มายองเนส', 'egg', 'mayo'],
  wh: ['แป้งสาลี', 'ขนมปัง', 'พาสต้า', 'มักกะโรนี', 'สปาเกตตี', 'ตอร์ติญ่า', 'บะหมี่', 'เกล็ดขนมปัง', 'ซาลาเปา', 'แครกเกอร์', 'ซีอิ๊ว',
    'ซอสหอยนางรม', 'เบเกิล', 'วาฟเฟิล', 'แพนเค้ก', 'มัฟฟิน', 'พิต้า', 'ซีเรียล', 'เพรทเซล', 'กราโนล่า', 'bread', 'pasta', 'flour', 'tortilla', 'cracker', 'wheat', 'bagel'],
  so: ['ซีอิ๊ว', 'ซอสถั่วเหลือง', 'เต้าหู้', 'ถั่วเหลือง', 'เอดามาเมะ', 'ถั่วแระ', 'มิโซะ', 'ซอสหอยนางรม', 'เทอริยากิ', 'tofu', 'soy', 'edamame', 'miso'],
  fi: ['ปลา', 'น้ำปลา', 'ทูน่า', 'แซลมอน', 'fish', 'tuna', 'salmon'],
  sh: ['กุ้ง', 'ปู', 'หอย', 'ปลาหมึก', 'กะปิ', 'ซอสหอยนางรม', 'shrimp', 'crab', 'prawn', 'squid', 'oyster'],
  se: ['งา', 'ฮัมมัส', 'ทาฮินี', 'sesame', 'hummus', 'tahini'],
  mu: ['มัสตาร์ด', 'mustard']
};
// words that look like an allergen but aren't (checked before the list above)
const KF_NOT_ALLERGEN = { mk: ['นมถั่วเหลือง', 'นมอัลมอนด์', 'นมโอ๊ต', 'นมข้าว', 'กะทิ', 'เนยถั่ว', 'เนยเมล็ด', 'peanut butter'], fi: ['ปลาหมึก'], pn: [], tn: [] };

// Same ingredient, other names people use in their inventory
const KF_ALIAS = {
  'ไข่': ['ไข่ไก่', 'egg', 'eggs'], 'นม': ['นมสด', 'นมจืด', 'milk'], 'ข้าว': ['ข้าวสาร', 'ข้าวหอมมะลิ', 'ข้าวกล้อง', 'rice', 'ข้าวสวย'],
  'ขนมปัง': ['ขนมปังโฮลวีท', 'ขนมปังแผ่น', 'bread'], 'กล้วย': ['banana', 'bananas'], 'ไก่': ['อกไก่', 'น่องไก่', 'สะโพกไก่', 'chicken'],
  'ไก่สับ': ['ไก่บด', 'ground chicken'], 'ไก่บด': ['ไก่สับ', 'ground chicken'], 'หมูสับ': ['หมูบด', 'ground pork'], 'หมู': ['เนื้อหมู', 'หมูสันใน', 'pork'],
  'เนื้อบด': ['ground beef', 'เนื้อวัวบด'], 'ชีส': ['cheese', 'cheddar', 'mozzarella', 'เชดดาร์', 'มอซซาเรลลา'], 'โยเกิร์ต': ['yogurt', 'yoghurt'],
  'แครอท': ['carrot', 'carrots'], 'แตงกวา': ['cucumber'], 'แอปเปิ้ล': ['apple', 'apples'], 'ส้ม': ['ส้มแมนดาริน', 'mandarin', 'orange', 'clementine'],
  'องุ่น': ['grapes'], 'สตรอว์เบอร์รี': ['สตรอเบอร์รี่', 'strawberry', 'strawberries'], 'บลูเบอร์รี่': ['blueberry', 'blueberries'],
  'บร็อคโคลี': ['บรอกโคลี', 'broccoli'], 'ข้าวโพด': ['corn', 'ข้าวโพดหวาน'], 'พริกหวาน': ['bell pepper', 'peppers'],
  'มะเขือเทศ': ['tomato', 'tomatoes'], 'มะเขือเทศเชอร์รี': ['cherry tomatoes'], 'ข้าวโอ๊ต': ['oats', 'oatmeal', 'โอ๊ต'],
  'พาสต้า': ['pasta', 'สปาเกตตี', 'spaghetti', 'เพนเน่'], 'มักกะโรนี': ['macaroni'], 'ตอร์ติญ่า': ['tortilla', 'wraps'],
  'แฮม': ['ham'], 'ทูน่า': ['tuna'], 'แซลมอน': ['salmon'], 'เต้าหู้': ['tofu'], 'ผักโขม': ['spinach'], 'ผักกาดหอม': ['lettuce'],
  'ซีเรียล': ['cereal'], 'แครกเกอร์': ['crackers'], 'ลูกแพร์': ['pear', 'pears'], 'กีวี': ['kiwi'], 'มะม่วง': ['mango'],
  'แตงโม': ['watermelon', 'แคนตาลูป', 'cantaloupe'], 'อะโวคาโด': ['avocado'], 'ฮัมมัส': ['hummus'], 'เบเกิล': ['bagel', 'bagels'],
  'ครีมชีส': ['cream cheese'], 'ซอสมะเขือเทศ': ['pasta sauce', 'tomato sauce', 'ซอสพาสต้า'], 'เนยเมล็ดทานตะวัน': ['sunbutter', 'sunflower butter'],
  'เนยถั่ว': ['peanut butter'], 'ลูกเกด': ['raisins'], 'กราโนล่า': ['granola'], 'แอปเปิ้ลซอส': ['applesauce']
};
// Staples most kitchens keep — not counted as "missing" unless the inventory says they ran out.
const KF_PANTRY = new Set(['ซีอิ๊วขาว', 'ซีอิ๊วดำ', 'น้ำปลา', 'ซอสหอยนางรม', 'กระเทียม', 'ขิง', 'ต้นหอม', 'ขึ้นฉ่าย', 'เนย', 'แป้ง', 'น้ำผึ้ง',
  'มะนาว', 'งา', 'มายองเนส', 'ซอสมะเขือเทศ', 'แยม', 'เกล็ดขนมปัง', 'ใบกะเพรา']);

// Built-in menus. [id, name, slots, groups, allergens, ingredients, minutes, flags, tip]
// slots: b breakfast · l lunchbox main · s veg/fruit side · n snack
// flags: t hot (thermos) · p make ahead on the weekend · n prep the night before · x not for under-4s (choking) · c cut small for under-4s
const KF_BUILTIN = [
  ['B01', 'ข้าวต้มหมูสับ', 'b', 'gp', 'so wh', 'ข้าว|หมูสับ|ขิง|ต้นหอม|ซีอิ๊วขาว', 15, '', 'ใช้ข้าวสวยเหลือจากเมื่อวาน ต้มกับน้ำซุป 10 นาทีก็เสร็จ'],
  ['B02', 'โจ๊กไก่ใส่ไข่', 'b', 'gp', 'eg so wh', 'ข้าว|ไก่สับ|ไข่|ขิง|ซีอิ๊วขาว', 20, '', ''],
  ['B03', 'ไข่เจียวหมูสับ + ข้าวสวย', 'bl', 'gp', 'eg fi', 'ไข่|หมูสับ|ข้าว|น้ำปลา', 10, 't', ''],
  ['B04', 'ข้าวไข่ดาว + แตงกวา', 'b', 'gpv', 'eg so wh', 'ข้าว|ไข่|แตงกวา|ซีอิ๊วขาว', 10, '', ''],
  ['B05', 'ข้าวเหนียวหมูทอด', 'bl', 'gp', 'sh so wh', 'ข้าวเหนียว|หมู|กระเทียม|ซอสหอยนางรม', 20, 'n', 'หมักหมูไว้ตั้งแต่คืนก่อน เช้าทอดอย่างเดียว'],
  ['B06', 'ขนมปังไข่ (French toast) + กล้วย', 'b', 'gpv', 'wh eg mk', 'ขนมปัง|ไข่|นม|กล้วย', 15, '', ''],
  ['B07', 'ข้าวโอ๊ตต้มนม + กล้วย', 'b', 'gpv', 'mk', 'ข้าวโอ๊ต|นม|กล้วย', 10, '', 'ข้าวโอ๊ตบางยี่ห้อปนเปื้อนกลูเตน ถ้าลูกแพ้ให้เลือกแบบ gluten-free'],
  ['B08', 'Overnight oats โยเกิร์ต + บลูเบอร์รี่', 'b', 'gpv', 'mk', 'ข้าวโอ๊ต|โยเกิร์ต|นม|บลูเบอร์รี่', 5, 'n', 'ผสมใส่ขวดโหลแช่ตู้เย็นตั้งแต่คืนก่อน เช้าหยิบกินได้เลย'],
  ['B09', 'แพนเค้ก + สตรอว์เบอร์รี', 'b', 'gpv', 'wh eg mk', 'แป้ง|ไข่|นม|สตรอว์เบอร์รี', 20, 'p', 'ทอดทีละเยอะแล้วแช่แข็ง เช้าเข้าเครื่องปิ้งขนมปัง 2 นาที'],
  ['B10', 'ไข่คนกับขนมปังโฮลวีท + มะเขือเทศ', 'b', 'gpv', 'eg wh mk', 'ไข่|ขนมปัง|เนย|มะเขือเทศ', 10, '', ''],
  ['B11', 'ซีเรียลโฮลเกรน + นม + กล้วย', 'b', 'gpv', 'wh mk', 'ซีเรียล|นม|กล้วย', 3, '', 'สำหรับเช้าที่รีบที่สุด'],
  ['B12', 'ขนมปังทาเนยถั่ว + กล้วย', 'b', 'gpv', 'wh pn', 'ขนมปัง|เนยถั่ว|กล้วย', 5, '', 'กินที่บ้านเท่านั้น อย่าใส่กล่องข้าวไปโรงเรียนที่ห้ามถั่ว'],
  ['B13', 'ไข่อบผักในถ้วยมัฟฟิน', 'bln', 'pv', 'eg mk', 'ไข่|ผักโขม|พริกหวาน|ชีส', 25, 'p', 'อบทีเดียว 12 ถ้วย เก็บในตู้เย็นได้ 3–4 วัน'],
  ['B14', 'เบอร์ริโตไข่ชีส', 'b', 'gp', 'wh eg mk', 'ตอร์ติญ่า|ไข่|ชีส|ถั่วดำ', 15, '', ''],
  ['B15', 'สมูทตี้กล้วยเบอร์รี่ + ขนมปังปิ้ง', 'b', 'gpv', 'mk wh', 'กล้วย|บลูเบอร์รี่|โยเกิร์ต|นม|ขนมปัง', 7, '', ''],
  ['B16', 'ข้าวผัดไข่ใส่ผัก', 'bl', 'gpv', 'eg so wh', 'ข้าว|ไข่|แครอท|ข้าวโพด|ซีอิ๊วขาว', 15, 't', 'ใช้ข้าวค้างคืนจะผัดได้ร่วนกว่า'],
  ['B17', 'ข้าวมันไก่', 'bl', 'gpv', 'so wh', 'ข้าว|ไก่|แตงกวา|ขิง|กระเทียม|ซีอิ๊วขาว', 40, 'p', 'ต้มไก่และหุงข้าวมันวันหยุด แบ่งกล่องแช่แข็งไว้'],
  ['B18', 'ซาลาเปาหมูสับ + นม', 'b', 'gp', 'wh mk so', 'ซาลาเปา|นม', 10, '', 'ซาลาเปาแช่แข็ง นึ่งหรือเข้าไมโครเวฟ'],
  ['B19', 'เบเกิลครีมชีส + แตงกวา', 'b', 'gpv', 'wh mk', 'เบเกิล|ครีมชีส|แตงกวา', 5, '', 'เบเกิลบางแบบโรยงา อ่านฉลาก'],
  ['B20', 'โยเกิร์ต + กราโนล่า + ผลไม้', 'b', 'gpv', 'mk wh tn', 'โยเกิร์ต|กราโนล่า|สตรอว์เบอร์รี', 5, '', 'กราโนล่าหลายยี่ห้อมีถั่ว อ่านฉลาก'],
  ['B21', 'ข้าวต้มปลา', 'b', 'gp', 'fi', 'ข้าว|ปลา|ขิง|ขึ้นฉ่าย', 20, '', 'เลาะก้างให้หมดก่อนให้ลูก'],
  ['B22', 'ไข่ตุ๋นหมูสับ + ข้าว', 'b', 'gp', 'eg fi', 'ไข่|หมูสับ|ข้าว|น้ำปลา', 15, '', ''],
  ['B23', 'ขนมปังอะโวคาโด + ไข่ต้ม', 'b', 'gpv', 'wh eg', 'ขนมปัง|อะโวคาโด|ไข่', 12, '', ''],
  ['B24', 'มัฟฟินกล้วย + นม', 'bn', 'gpv', 'wh eg mk', 'แป้ง|กล้วย|ไข่|นม|เนย', 30, 'p', 'อบวันอาทิตย์ แช่แข็งได้ทั้งเดือน'],
  ['B25', 'ข้าวหมูทอดกระเทียม', 'bl', 'gp', 'so wh fi', 'ข้าว|หมู|กระเทียม|ซีอิ๊วขาว|น้ำปลา', 15, 'n', 'หมักหมูคืนก่อน'],

  ['L01', 'ไก่อบกระเทียม + ข้าว + บร็อคโคลี', 'l', 'gpv', 'sh so wh', 'ไก่|กระเทียม|ซอสหอยนางรม|ข้าว|บร็อคโคลี', 25, 'n', 'หมักไก่คืนก่อน'],
  ['L02', 'พาสต้าซอสมะเขือเทศไก่บด', 'l', 'gpv', 'wh mk', 'พาสต้า|ซอสมะเขือเทศ|ไก่บด|ชีส', 20, 't', ''],
  ['L03', 'มักกะโรนีชีส + บร็อคโคลี', 'l', 'gpv', 'wh mk', 'มักกะโรนี|ชีส|นม|บร็อคโคลี', 20, 't', ''],
  ['L04', 'แซนด์วิชแฮมชีส + ผักกาด', 'l', 'gpv', 'wh mk', 'ขนมปัง|แฮม|ชีส|ผักกาดหอม', 5, '', ''],
  ['L05', 'แรปไก่ผักกาด', 'l', 'gpv', 'wh eg', 'ตอร์ติญ่า|ไก่|ผักกาดหอม|แครอท|มายองเนส', 10, '', 'ใช้ไก่ที่เหลือจากมื้อเย็น'],
  ['L06', 'แซนด์วิชสลัดไข่', 'l', 'gp', 'wh eg', 'ขนมปัง|ไข่|มายองเนส', 15, 'n', 'ต้มไข่ไว้คืนก่อน'],
  ['L07', 'ข้าวปั้นทูน่ามายองเนส', 'l', 'gp', 'fi eg', 'ข้าว|ทูน่า|มายองเนส|สาหร่าย', 15, '', 'แยกแผ่นสาหร่ายไว้ ห่อตอนกินจะกรอบ'],
  ['L08', 'เควซาดิยาไก่ชีส', 'l', 'gpv', 'wh mk', 'ตอร์ติญ่า|ไก่|ชีส|พริกหวาน', 12, '', ''],
  ['L09', 'มินิพิซซ่าโฮมเมด', 'l', 'gpv', 'wh mk', 'ขนมปังพิต้า|ซอสมะเขือเทศ|ชีส|แฮม|พริกหวาน', 20, 'p', 'อบวันหยุด แช่แข็งไว้ กินเย็นได้'],
  ['L10', 'ไข่ม้วนญี่ปุ่น + ข้าว', 'l', 'gpv', 'eg', 'ไข่|ข้าว|แครอท|ต้นหอม', 15, '', ''],
  ['L11', 'มีทบอลซอสมะเขือเทศ + พาสต้า', 'l', 'gpv', 'eg wh', 'เนื้อบด|ไข่|เกล็ดขนมปัง|พาสต้า|ซอสมะเขือเทศ', 40, 'pt', 'ปั้นทีละเยอะแล้วแช่แข็ง เช้าอุ่นใส่กระติกร้อน'],
  ['L12', 'ผัดซีอิ๊วเส้นใหญ่ไก่', 'l', 'gpv', 'eg so wh', 'เส้นใหญ่|ไก่|ไข่|บร็อคโคลี|ซีอิ๊วดำ', 20, 't', ''],
  ['L13', 'นักเก็ตไก่อบ + ข้าว', 'l', 'gp', 'wh eg', 'ไก่|เกล็ดขนมปัง|ไข่|ข้าว', 35, 'p', 'อบแล้วแช่แข็ง เช้าอบซ้ำ 10 นาที'],
  ['L14', 'ไข่พะโล้ + ข้าว', 'l', 'gp', 'eg so wh', 'ไข่|หมู|ซีอิ๊วดำ|ข้าว', 60, 'pt', 'ต้มหม้อใหญ่วันอาทิตย์ อุ่นกินได้ 3 วัน'],
  ['L15', 'แกงจืดเต้าหู้หมูสับ + ข้าว', 'l', 'gpv', 'so wh', 'เต้าหู้|หมูสับ|ผักกาดขาว|ข้าว|ซีอิ๊วขาว', 20, 't', ''],
  ['L16', 'ไก่เทอริยากิ + ข้าว + บร็อคโคลี', 'l', 'gpv', 'so wh se', 'ไก่|ซีอิ๊วขาว|ข้าว|บร็อคโคลี|งา', 20, '', ''],
  ['L17', 'แซลมอนอบ + ข้าว', 'l', 'gp', 'fi', 'แซลมอน|ข้าว|มะนาว', 20, 'n', 'อบคืนก่อน เช้าใส่กล่อง'],
  ['L18', 'ฮัมมัส + พิต้า + ผักแท่ง', 'l', 'gpv', 'se wh', 'ฮัมมัส|ขนมปังพิต้า|แครอท|แตงกวา', 5, '', 'โปรตีนแบบไม่มีถั่วลิสง (ฮัมมัสมีงา)'],
  ['L19', 'ชิลลี่เนื้อถั่วแดง', 'l', 'pv', '', 'เนื้อบด|ถั่วแดง|มะเขือเทศ|ข้าวโพด', 45, 'pt', 'ทำหม้อใหญ่แช่แข็งเป็นกล่อง'],
  ['L20', 'ซุปไก่เส้นพาสต้า', 'l', 'gpv', 'wh', 'ไก่|พาสต้า|แครอท|ขึ้นฉ่าย', 30, 't', ''],
  ['L21', 'แซนด์วิชเนยเมล็ดทานตะวัน + แยม', 'l', 'gp', 'wh', 'ขนมปัง|เนยเมล็ดทานตะวัน|แยม', 5, '', 'ใช้แทนเนยถั่วในโรงเรียนที่ห้ามถั่วได้'],
  ['L22', 'ข้าวกะเพราไก่ (ไม่เผ็ด)', 'l', 'gp', 'so wh sh fi', 'ไก่สับ|ใบกะเพรา|ข้าว|ซอสหอยนางรม|น้ำปลา', 15, 't', ''],
  ['L23', 'สลัดพาสต้าทูน่า', 'l', 'gpv', 'wh fi eg', 'พาสต้า|ทูน่า|ข้าวโพด|มายองเนส', 15, 'n', 'กินเย็นได้ เหมาะกับกล่องข้าว'],

  ['S01', 'แอปเปิ้ลหั่น', 's', 'v', '', 'แอปเปิ้ล', 3, '', 'แช่น้ำเกลืออ่อนๆ 1 นาที กันสีดำ'],
  ['S02', 'องุ่น', 's', 'v', '', 'องุ่น', 2, 'c', ''],
  ['S03', 'แครอท + แตงกวาแท่ง', 's', 'v', '', 'แครอท|แตงกวา', 5, 'c', ''],
  ['S04', 'กล้วย', 's', 'v', '', 'กล้วย', 1, '', ''],
  ['S05', 'ส้มแมนดาริน', 's', 'v', '', 'ส้ม', 1, '', ''],
  ['S06', 'สตรอว์เบอร์รี', 's', 'v', '', 'สตรอว์เบอร์รี', 2, 'c', ''],
  ['S07', 'บลูเบอร์รี่', 's', 'v', '', 'บลูเบอร์รี่', 1, 'c', ''],
  ['S08', 'แตงโม / แคนตาลูป', 's', 'v', '', 'แตงโม', 5, '', ''],
  ['S09', 'มะเขือเทศเชอร์รี', 's', 'v', '', 'มะเขือเทศเชอร์รี', 2, 'c', ''],
  ['S10', 'บร็อคโคลีลวก', 's', 'v', '', 'บร็อคโคลี', 5, '', ''],
  ['S11', 'ข้าวโพดหวาน', 's', 'v', '', 'ข้าวโพด', 5, '', ''],
  ['S12', 'ถั่วลันเตาหวาน', 's', 'v', '', 'ถั่วลันเตา', 2, 'c', ''],
  ['S13', 'พริกหวานหั่นแท่ง', 's', 'v', '', 'พริกหวาน', 3, '', ''],
  ['S14', 'ลูกแพร์', 's', 'v', '', 'ลูกแพร์', 2, '', ''],
  ['S15', 'กีวี', 's', 'v', '', 'กีวี', 3, '', ''],
  ['S16', 'มะม่วง', 's', 'v', '', 'มะม่วง', 3, '', ''],
  ['S17', 'แอปเปิ้ลซอส (ถ้วย)', 's', 'v', '', 'แอปเปิ้ลซอส', 1, '', ''],

  ['N01', 'ชีสแท่ง', 'n', 'p', 'mk', 'ชีส', 1, '', ''],
  ['N02', 'โยเกิร์ตถ้วย', 'n', 'p', 'mk', 'โยเกิร์ต', 1, '', ''],
  ['N03', 'แครกเกอร์โฮลเกรน', 'n', 'g', 'wh', 'แครกเกอร์', 1, '', ''],
  ['N04', 'ป๊อปคอร์น', 'n', 'g', '', 'ข้าวโพดคั่ว', 5, 'x', ''],
  ['N05', 'ไข่ต้ม', 'n', 'p', 'eg', 'ไข่', 10, 'n', ''],
  ['N06', 'ถั่วแระญี่ปุ่น (เอดามาเมะ)', 'n', 'pv', 'so', 'เอดามาเมะ', 5, 'c', ''],
  ['N07', 'ข้าวพองแผ่น', 'n', 'g', '', 'ข้าวพอง', 1, '', ''],
  ['N08', 'กราโนล่าบาร์ (แบบไม่มีถั่ว)', 'n', 'g', 'wh', 'กราโนล่าบาร์', 1, '', 'เลือกยี่ห้อที่ระบุ nut-free'],
  ['N09', 'ฮัมมัส + แครกเกอร์', 'n', 'pg', 'se wh', 'ฮัมมัส|แครกเกอร์', 2, '', ''],
  ['N10', 'สาหร่ายอบ', 'n', '', 'so se', 'สาหร่ายอบ', 1, '', ''],
  ['N11', 'ถั่วลูกไก่อบกรอบ', 'n', 'p', '', 'ถั่วลูกไก่', 30, 'px', ''],
  ['N12', 'บอลข้าวโอ๊ตเนยทานตะวัน', 'n', 'gp', '', 'ข้าวโอ๊ต|เนยเมล็ดทานตะวัน|น้ำผึ้ง', 15, 'p', 'ปั้นไว้ทั้งสัปดาห์ (ห้ามให้น้ำผึ้งเด็กต่ำกว่า 1 ขวบ)'],
  ['N13', 'เพรทเซลจิ๋ว', 'n', 'g', 'wh', 'เพรทเซล', 1, '', ''],
  ['N14', 'นมกล่อง', 'n', 'p', 'mk', 'นม', 1, '', ''],
  ['N15', 'ลูกเกด', 'n', 'v', '', 'ลูกเกด', 1, 'c', '']
].map(([id, name, slots, g, a, ing, mins, f, tip]) => ({ id, name, slots, g, a: a ? a.split(' ') : [], ing: ing.split('|'), mins, f, tip, builtin: true }));

const KF_SLOTS = { b: 'มื้อเช้า', lm: 'จานหลัก', ls: 'ผัก-ผลไม้', ln: 'ของว่าง' };
const KF_SLOT_TYPE = { b: 'b', lm: 'l', ls: 's', ln: 'n' };
const KF_TYPE_LABEL = { b: '🌅 มื้อเช้า', l: '🍱 จานหลักกล่องข้าว', s: '🥕 ผัก-ผลไม้', n: '🧃 ของว่าง' };
const KF_RATE = { all: '😋 หมด', half: '🙂 ครึ่งๆ', none: '🙅 ไม่กิน' };
const KF_EMOJI = ['👧', '👦', '🧒', '👶', '👧🏻', '👦🏻'];
const KF_MODELS = { 'claude-haiku-5-5': 'Haiku 5.5 (เร็ว ถูก)', 'claude-sonnet-5-5': 'Sonnet 5.5 (ละเอียดกว่า)' };

// ---------- State ----------
const KF = {
  docs: (() => { try { return JSON.parse(localStorage.getItem('kidFood')) || {}; } catch (e) { return {}; } })(),
  sub: 'today', date: null, weekOff: 0, mFilter: 'all', mQ: '',
  hid: null, unsub: null, remote: 'off',
  ai: { type: 'l', busy: false, list: [], err: '', note: '', useStock: true }
};
function kfSave() { try { localStorage.setItem('kidFood', JSON.stringify(KF.docs)); } catch (e) { toast('บันทึกข้อมูลอาหารลูกไม่สำเร็จ'); } }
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
const kfFmt = (s, o) => kfD(s).toLocaleDateString('th-TH', o || { weekday: 'long', day: 'numeric', month: 'short' });
function kfWeekStart() {
  const t = todayStr(), w = kfD(t).getDay();
  return kfAdd(kfAdd(t, w === 0 ? 1 : w === 6 ? 2 : 1 - w), 7 * KF.weekOff);   // weekend → plan next week
}
function kfDateLabel(s) {
  const d = kfDays(s, todayStr());
  return d === 0 ? 'วันนี้' : d === 1 ? 'พรุ่งนี้' : d === -1 ? 'เมื่อวาน' : kfFmt(s, { weekday: 'short' });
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
  return y < 3 && mo ? `${y} ขวบ ${mo} เดือน` : `${y} ขวบ`;
}
function kfPortion(k) {
  const a = kfAge(k);
  if (a === null) return '';
  return a < 4 ? 'จานเล็ก (ตัดชิ้นเล็ก)' : a < 9 ? 'จานเด็ก' : a < 14 ? 'จานเกือบผู้ใหญ่' : 'จานผู้ใหญ่';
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
  if (bad.length) return { ok: false, why: 'มี' + bad.map(a => KF_ALLERGENS[a].split(' ')[1]).join(', ') };
  if (k.nutFree && type !== 'b' && kfIsSchool(date) && (m.a || []).some(a => a === 'pn' || a === 'tn')) return { ok: false, why: 'โรงเรียนห้ามถั่ว' };
  const hit = kfAvoidHit(k, m);
  if (hit) return { ok: false, why: `ไม่กิน${hit}` };
  const age = kfAge(k);
  if (age !== null && age < 4 && (m.f || '').includes('x')) return { ok: false, why: 'เสี่ยงติดคอสำหรับเด็กต่ำกว่า 4 ขวบ' };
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
  if ((item.tags || []).some(t => kfNorm(t) === nk)) return 5;          // the "ชื่อเรียก" the family typed in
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
  const keys = [ing, ...(KF_ALIAS[ing] || [])];
  let best = null, score = 0;
  items.forEach(i => keys.forEach(k => {
    const sc = kfMatchScore(i, k);
    // among equal matches prefer something still in stock
    if (sc > score || (sc === score && sc > 0 && best && !(best.amount > 0) && i.amount > 0)) { score = sc; best = i; }
  }));
  return best;
}
// 'have' | 'out' (in the inventory but finished / on the list) | 'none' (not in the inventory) | 'pantry'
function kfHave(ing) {
  const it = kfFindItem(ing);
  if (it) return (isMisc(it) ? !it.want : it.amount > 0 && !it.want) ? 'have' : 'out';
  return KF_PANTRY.has(ing) ? 'pantry' : 'none';
}
function kfStockFrac(m) {
  const ing = (m.ing || []).filter(i => !KF_PANTRY.has(i));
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
  toast(r.empty ? `จัดเมนูแล้ว — บางช่องหาเมนูที่ปลอดภัยไม่ได้ ลองเพิ่มเมนูของคุณเอง` : r.n ? 'จัดเมนูให้แล้ว ✨' : 'ทุกมื้อมีเมนูแล้ว');
}
function kfReroll(date, kidId, slot) {
  const p = kfPlan(date, kidId), cur = p && p[slot];
  const k = kfKid(kidId), type = KF_SLOT_TYPE[slot];
  const ctx = { stats: kfStats(kidId), used: new Set(cur ? [cur] : []), stock: {}, slot, needGroups: kfNeed(p, slot) };
  const list = kfMenus().filter(m => m.slots.includes(type) && m.id !== cur && kfSafe(k, m, type, date).ok);
  const m = kfPick(list, m => kfWeight(k, m, date, ctx));
  if (!m) { toast('ไม่มีเมนูอื่นที่ปลอดภัยสำหรับลูกคนนี้'); return; }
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
  if (force && !confirm('สุ่มใหม่ทั้งสัปดาห์ (จ–ศ)? เมนูที่เลือกไว้จะถูกแทนที่')) return;
  const r = kfFill(days, { force });
  render();
  toast(r.n ? `จัดเมนู ${r.n} แผนแล้ว ✨` : 'ทุกวันมีเมนูครบแล้ว');
}

// ---------- Views ----------
function viewKidFood() {
  const segs = [['today', '📅 รายวัน'], ['week', '🗓️ สัปดาห์'], ['menus', '📖 เมนู'], ['kids', '👧 ลูก']];
  const head = `<div class="seg kfseg">${segs.map(([k, l]) => `<button class="${KF.sub === k ? 'on' : ''}" onclick="kfGo('${k}')">${l}</button>`).join('')}</div>`;
  const banner = KF.remote === 'norules' ? `<div class="kfwarn">☁️ ข้อมูลอาหารลูกยังไม่ Sync กับครอบครัว: เจ้าของบ้านต้องอัปเดต Firestore Rules ก่อน (ดูไฟล์ firestore.rules) ตอนนี้เก็บไว้ในเครื่องนี้ แล้วจะส่งขึ้นให้เองเมื่อ Rules พร้อม</div>` : '';
  const body = { today: kfViewToday, week: kfViewWeek, menus: kfViewMenus, kids: kfViewKids }[KF.sub]();
  return head + banner + body;
}

function kfNoKids() {
  return `<div class="empty big"><span>🍱</span><br>วางแผนมื้อเช้าและกล่องข้าวให้ลูก</div>
    <div class="hint" style="text-align:center">เพิ่มลูกก่อน (อายุ อาหารที่แพ้ อาหารที่ไม่กิน)<br>แล้วแอปจะจัดเมนูให้ครบหมู่และไม่ซ้ำกัน</div>
    <button class="btn blue" onclick="kfKidSheet()">➕ เพิ่มลูก</button>`;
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
  if (m.mins) bits.push(`⏱ ${m.mins} นาที`);
  if ((m.f || '').includes('t')) bits.push('🔥 ใส่กระติกร้อน');
  if ((m.f || '').includes('n')) bits.push('🌙 เตรียมคืนก่อน');
  if ((m.f || '').includes('p')) bits.push('🧊 ทำล่วงหน้าได้');
  if (age !== null && age < 4 && (m.f || '').includes('c')) bits.push('✂️ หั่นชิ้นเล็ก/ผ่าตามยาว');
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
        <div class="name">${m ? esc(m.name) : gone ? '<span style="color:var(--muted)">(เมนูนี้ถูกลบแล้ว)</span>' : '<span style="color:var(--muted)">— แตะเพื่อเลือก —</span>'}</div>
        ${m ? `<div class="meta">${kfMenuMeta(m, k)}</div>` : ''}
      </div>
      <button class="kfbtn" onclick="kfReroll('${date}','${k.id}','${slot}')" aria-label="สุ่มใหม่">🔄</button>
      <button class="kfbtn" onclick="kfChoose('${date}','${k.id}','${slot}')" aria-label="เลือกเอง">✏️</button>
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
    if (list.length) tonight = `<div class="kfwarn" onclick="kfDateGo(1)" style="cursor:pointer">🌙 <b>คืนนี้เตรียมไว้สำหรับพรุ่งนี้:</b> ${list.map(esc).join(', ')} ›</div>`;
  }
  return `
    <div class="kfdate">
      <button onclick="kfDateGo(-1)" aria-label="วันก่อน">‹</button>
      <div><b>${kfFmt(date)}</b><small>${kfDateLabel(date)} · ${school ? '🎒 วันไปโรงเรียน' : '🏠 วันหยุด'}</small></div>
      <button onclick="kfDateGo(1)" aria-label="วันถัดไป">›</button>
    </div>
    ${date !== today ? `<div class="chips" style="justify-content:center;margin-top:-4px"><button class="chip" onclick="kfDateSet(todayStr())">กลับไปวันนี้</button></div>` : ''}
    ${tonight}
    ${missing ? `<button class="btn purple" style="margin:0 0 12px" onclick="kfFillDay('${date}')">✨ จัดเมนูให้${kfDateLabel(date)}</button>` : ''}
    ${kids.map(k => {
      const p = kfPlan(date, k.id);
      return `<div class="panel">
        <div class="kfhead"><span style="font-size:26px">${esc(k.emoji || '🧒')}</span>
          <div style="flex:1;min-width:0"><b>${esc(k.name)}</b><div class="meta">${[kfAgeText(k), kfPortion(k)].filter(Boolean).join(' · ')}</div></div>
          <button class="kfbtn" onclick="kfFillDay('${date}','${k.id}')" aria-label="เติมเมนูที่ว่าง">✨</button></div>
        ${(k.allergies || []).length || k.nutFree ? `<div style="margin:-2px 0 6px">${(k.allergies || []).map(a => `<span class="kfa">แพ้${KF_ALLERGENS[a].split(' ')[1]}</span>`).join('')}${k.nutFree ? '<span class="kfa nut">🏫 โรงเรียนห้ามถั่ว</span>' : ''}</div>` : ''}
        ${kfMeter(p)}
        <div class="kfsec">🌅 มื้อเช้า</div>
        ${kfSlotRow(date, k, p, 'b', '')}
        <div class="kfsec">${school ? '🎒 กล่องข้าวไปโรงเรียน' : '🍽️ มื้อกลางวัน'}</div>
        ${kfSlotRow(date, k, p, 'lm', 'จานหลัก')}
        ${kfSlotRow(date, k, p, 'ls', 'ผัก-ผลไม้')}
        ${kfSlotRow(date, k, p, 'ln', 'ของว่าง')}
      </div>`;
    }).join('')}
    <div class="hint">🍽️ หลักจานสุขภาพ (Canada's Food Guide): ผัก-ผลไม้ครึ่งจาน ธัญพืช ¼ โปรตีน ¼ และดื่มน้ำเปล่า · แตะ 😋🙂🙅 หลังมื้อ แอปจะจำว่าลูกชอบเมนูไหน</div>
    <div class="actions">
      <button class="btn green" onclick="kfIngSheet(['${date}'])">🛒 ของที่ต้องใช้</button>
      <button class="btn blue" onclick="kfAiSheet()">✨ ไอเดียจาก AI</button>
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
      <button onclick="kfWeekGo(-1)" aria-label="สัปดาห์ก่อน">‹</button>
      <div><b>${kfFmt(days[0], { day: 'numeric', month: 'short' })} – ${kfFmt(days[6], { day: 'numeric', month: 'short' })}</b>
        <small>${KF.weekOff === 0 ? (kfD(todayStr()).getDay() % 6 === 0 ? 'สัปดาห์หน้า (Sunday prep)' : 'สัปดาห์นี้') : KF.weekOff > 0 ? `อีก ${KF.weekOff} สัปดาห์` : `${-KF.weekOff} สัปดาห์ก่อน`} · พร้อมแล้ว ${filled}/5 วันเรียน</small></div>
      <button onclick="kfWeekGo(1)" aria-label="สัปดาห์ถัดไป">›</button>
    </div>
    <button class="btn purple" style="margin:0 0 8px" onclick="kfWeekFill(false)">✨ จัดเมนูวันที่ยังว่าง (จ–ศ)</button>
    <div class="actions" style="margin:0 0 12px">
      <button class="btn green" onclick="kfIngSheet(${esc(JSON.stringify(school))})">🛒 ของที่ต้องใช้</button>
      <button class="btn blue" onclick="kfPrepSheet()">🧑‍🍳 เตรียมล่วงหน้า</button>
    </div>
    ${days.map(d => {
      const off = !kfIsSchool(d), isToday = d === todayStr();
      const any = kids.some(k => kfPlan(d, k.id));
      return `<div class="kfday ${off ? 'off' : ''} ${isToday ? 'now' : ''}" onclick="kfDateSet('${d}')">
        <div class="kfday-h"><b>${kfFmt(d, { weekday: 'short', day: 'numeric', month: 'short' })}</b><span>${isToday ? 'วันนี้ ' : ''}${off ? '🏠' : '🎒'} ›</span></div>
        ${any ? kids.map(k => {
          const p = kfPlan(d, k.id) || {};
          const nm = s => { const m = kfMenu(p[s]); return m ? esc(m.name) : '<span style="color:var(--muted)">–</span>'; };
          return `<div class="kfday-k">${kids.length > 1 ? `<b>${esc(k.emoji || '🧒')} ${esc(k.name)}</b>` : ''}
            <div>🌅 ${nm('b')}</div><div>${off ? '🍽️' : '🍱'} ${nm('lm')} · ${nm('ls')} · ${nm('ln')}</div></div>`;
        }).join('') : `<div class="meta">${off ? 'วันหยุด — แตะเพื่อวางแผน' : 'ยังไม่ได้วางแผน'}</div>`}
      </div>`;
    }).join('')}`;
}

function kfViewMenus() {
  const f = KF.mFilter;
  const chips = [['all', 'ทั้งหมด'], ['b', '🌅 เช้า'], ['l', '🍱 จานหลัก'], ['s', '🥕 ผัก-ผลไม้'], ['n', '🧃 ของว่าง'], ['mine', '⭐ ของฉัน'], ['hidden', '🙈 ซ่อน']];
  return `
    <input class="search" type="search" placeholder="🔍 ค้นหาเมนู / วัตถุดิบ..." value="${esc(KF.mQ)}" oninput="KF.mQ=this.value;$('kfMenuList').innerHTML=kfMenuListHTML()" style="margin-top:12px">
    <div class="chips">${chips.map(([k, l]) => `<button class="chip ${f === k ? 'on' : ''}" onclick="KF.mFilter='${k}';render()">${l}</button>`).join('')}</div>
    <div class="actions" style="margin:0 0 12px">
      <button class="btn green" onclick="kfMenuEdit()">➕ เพิ่มเมนูของฉัน</button>
      <button class="btn blue" onclick="kfAiSheet()">✨ ไอเดียจาก AI</button>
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
        <div class="row-main"><div class="name" style="white-space:normal">${esc(m.name)}${m.builtin ? '' : m.src === 'ai' ? ' <span class="kfa ai">AI</span>' : ' <span class="kfa me">ของฉัน</span>'}</div>
          <div class="meta" style="white-space:normal">${[...m.slots].map(s => KF_TYPE_LABEL[s].split(' ')[0]).join('')} · ${kfMenuMeta(m, null)}${fb.all || fb.none ? ` · 😋${fb.all} 🙅${fb.none}` : ''}</div>
          ${(m.a || []).length ? `<div>${kfAllergenTags(m)}</div>` : ''}</div></div>`;
    }).join('') : '<div class="empty">ไม่พบเมนู</div>'}`;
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
          <div style="flex:1"><b>${esc(k.name)}</b><div class="meta">${kfAgeText(k) || 'ยังไม่ได้ใส่วันเกิด'}</div></div><span style="color:var(--muted)">แก้ไข ›</span></div>
        <div class="meta" style="white-space:normal">แพ้: ${(k.allergies || []).map(a => KF_ALLERGENS[a]).join(', ') || 'ไม่มี'}</div>
        <div class="meta" style="white-space:normal">ไม่กิน: ${(k.avoid || []).map(esc).join(', ') || '-'}${k.nutFree ? ' · 🏫 โรงเรียนห้ามถั่ว' : ''}</div>
        ${fav.length ? `<div class="meta" style="white-space:normal;margin-top:6px">😋 ชอบ: ${fav.map(x => esc(x.m.name)).join(', ')}</div>` : ''}
        ${no.length ? `<div class="meta" style="white-space:normal">🙅 ไม่ค่อยกิน: ${no.map(x => esc(x.m.name)).join(', ')}</div>` : ''}
      </div>`;
    }).join('')}
    <button class="btn blue" style="margin:0 0 12px" onclick="kfKidSheet()">➕ เพิ่มลูก</button>
    <div class="panel"><h3>⚙️ ตั้งค่าการจัดเมนู</h3>
      <label class="switchrow"><span>ทำเมนูเดียวกันให้ลูกทุกคน<small>มื้อเช้าและจานหลัก ถ้าทุกคนกินได้ (ทำครั้งเดียว ประหยัดเวลา)</small></span>
        <input type="checkbox" ${cfg.same !== false ? 'checked' : ''} onchange="kfPut('cfg',{...kfCfg(),same:this.checked})"><i></i></label>
    </div>
    <div class="panel"><h3>✨ AI ช่วยคิดเมนู</h3>
      <div class="hint">ใช้ Claude API ของคุณเอง ใส่ API key จาก console.anthropic.com คีย์เก็บไว้ในเครื่องนี้เท่านั้น ไม่ส่งขึ้น Sync และไม่แชร์กับคนในบ้าน</div>
      <label class="field"><span>API key</span><input id="kf_key" type="password" autocomplete="off" placeholder="sk-ant-..." value="${esc(localStorage.getItem('kfAiKey') || '')}"></label>
      <label class="field"><span>โมเดล</span><select id="kf_model">${Object.entries(KF_MODELS).map(([v, l]) => `<option value="${v}" ${(localStorage.getItem('kfAiModel') || 'claude-haiku-5-5') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <button class="btn green" onclick="kfSaveKey()">💾 บันทึก</button>
    </div>
    <div class="hint">⚠️ ตัวกรองอาหารที่แพ้เป็นตัวช่วยเท่านั้น ส่วนผสมจริงขึ้นกับยี่ห้อและสูตร โปรดอ่านฉลากทุกครั้ง ถ้าลูกแพ้รุนแรงให้ปรึกษาแพทย์หรือนักโภชนาการ</div>`;
}
function kfSaveKey() {
  try { localStorage.setItem('kfAiKey', $('kf_key').value.trim()); localStorage.setItem('kfAiModel', $('kf_model').value); } catch (e) {}
  toast('บันทึกแล้ว (เฉพาะเครื่องนี้)');
}

// ---------- Sheets ----------
function kfKidSheet(id) {
  const k = id ? kfKid(id) : { name: '', emoji: '👧', born: '', allergies: [], avoid: [], nutFree: true };
  openSheet(`<h3>${id ? 'แก้ไขข้อมูลลูก' : 'เพิ่มลูก'}</h3>
    <label class="field"><span>ชื่อเล่น</span><input id="ke_name" value="${esc(k.name)}" placeholder="เช่น น้องมิว"></label>
    <div class="field"><span>ไอคอน</span><div class="chips" id="ke_emoji" style="margin:0">${KF_EMOJI.map(e => `<button type="button" class="chip ${k.emoji === e ? 'on' : ''}" data-v="${e}" onclick="kfOne(this)" style="font-size:20px;padding:4px 12px">${e}</button>`).join('')}</div></div>
    <label class="field"><span>เดือน/ปีเกิด (ใช้คำนวณอายุและขนาดจาน)</span><input id="ke_born" type="month" value="${esc(k.born || '')}" max="${todayStr().slice(0, 7)}"></label>
    <div class="field"><span>แพ้อาหาร (แตะเลือก)</span><div class="chips" id="ke_all" style="margin:0">${Object.entries(KF_ALLERGENS).map(([c, l]) =>
      `<button type="button" class="chip ${(k.allergies || []).includes(c) ? 'on' : ''}" data-v="${c}" onclick="this.classList.toggle('on')">${l}</button>`).join('')}</div></div>
    <label class="field"><span>ไม่กิน / ไม่ชอบ (คั่นด้วยจุลภาค)</span><input id="ke_avoid" value="${esc((k.avoid || []).join(', '))}" placeholder="เช่น เห็ด, หมู, ต้นหอม"></label>
    <label class="switchrow" style="margin-bottom:12px"><span>โรงเรียนห้ามถั่ว (nut-free)<small>กล่องข้าวและของว่างวันเรียนจะไม่มีถั่วลิสงและถั่วเปลือกแข็ง</small></span>
      <input type="checkbox" id="ke_nut" ${k.nutFree ? 'checked' : ''}><i></i></label>
    <button class="btn blue" onclick="kfKidSave('${id || ''}')">${id ? '💾 บันทึก' : '➕ เพิ่ม'}</button>
    ${id ? `<button class="btn danger" onclick="kfKidDelete('${id}')">🗑️ ลบ</button>` : ''}`);
}
function kfOne(el) { el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); }
const kfChipVals = id => [...document.querySelectorAll(`#${id} .chip.on`)].map(b => b.dataset.v);
function kfKidSave(id) {
  const name = $('ke_name').value.trim();
  if (!name) { toast('ใส่ชื่อเล่นก่อน'); return; }
  const old = id ? kfKid(id) : null, kid = old ? old.id : 'K' + Date.now();
  kfPut('kid_' + kid, {
    t: 'kid', id: kid, name, emoji: kfChipVals('ke_emoji')[0] || '🧒', born: $('ke_born').value,
    allergies: kfChipVals('ke_all'), avoid: $('ke_avoid').value.split(/[,،、\n]/).map(s => s.trim()).filter(Boolean),
    nutFree: $('ke_nut').checked, order: old ? old.order : kfKids().length
  });
  closeSheet(); render(); toast(id ? 'บันทึกแล้ว' : `เพิ่ม ${name} แล้ว`);
}
function kfKidDelete(id) {
  const k = kfKid(id);
  if (!confirm(`ลบ ${k.name}? แผนอาหารและบันทึกการกินของลูกคนนี้จะถูกลบด้วย`)) return;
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
    <div class="hint">${kfFmt(date)} · เรียงจากเมนูที่ลูกชอบและมีของในบ้าน${hidden ? ` · ซ่อน ${hidden} เมนูที่ไม่เหมาะกับ${esc(k.name)}` : ''}</div>
    <input class="search" type="search" placeholder="🔍 ค้นหา..." oninput="kfChooseFilter(this.value)" style="margin-bottom:10px">
    <div id="kfChooseList">${ok.map(m => {
      const e = st[m.id], f = kfStockFrac(m);
      return `<div class="row" data-q="${esc((m.name + ' ' + m.ing.join(' ')).toLowerCase())}" onclick="kfChosen('${m.id}')" style="cursor:pointer">
        <div class="row-main"><div class="name" style="white-space:normal">${esc(m.name)}</div>
        <div class="meta" style="white-space:normal">${kfMenuMeta(m, k)}${f >= 1 ? ' · ✅ มีของครบ' : f > 0 ? ` · มีของ ${Math.round(f * 100)}%` : ''}${e && (e.all || e.none) ? ` · 😋${e.all} 🙅${e.none}` : ''}</div></div></div>`;
    }).join('') || '<div class="empty">ไม่มีเมนูที่เหมาะ ลองเพิ่มเมนูของคุณเอง</div>'}</div>
    <button class="btn ghost" onclick="kfChosen('')">เว้นว่างมื้อนี้</button>
    <button class="btn green" onclick="kfMenuEdit(null,'${type}')">➕ เมนูใหม่ที่ไม่มีในรายการ</button>`);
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
    ${(m.a || []).length ? `<div style="margin-bottom:8px">${kfAllergenTags(m)}</div>` : '<div class="hint">ไม่มีสารก่อภูมิแพ้หลักตามสูตรนี้ (ตรวจฉลากวัตถุดิบอีกครั้ง)</div>'}
    <div class="panel" style="margin-bottom:10px"><h3>🧺 วัตถุดิบ</h3>
      ${m.ing.map(i => { const h = kfHave(i); return `<div class="line"><span>${have[h]} ${esc(i)}</span><small style="color:var(--muted)">${{ have: 'มีในบ้าน', out: 'หมด/ต้องซื้อ', none: 'ไม่มีในคลัง', pantry: 'เครื่องปรุง' }[h]}</small></div>`; }).join('')}
    </div>
    ${(m.steps || []).length ? `<div class="panel" style="margin-bottom:10px"><h3>👩‍🍳 วิธีทำ</h3>${m.steps.map((s, n) => `<div class="line" style="justify-content:flex-start;gap:8px"><b>${n + 1}.</b><span>${esc(s)}</span></div>`).join('')}</div>` : ''}
    ${m.tip ? `<div class="hint">💡 ${esc(m.tip)}</div>` : ''}
    ${kids.length ? `<div class="hint">${kids.map(k => { const s = kfSafe(k, m, m.slots.includes('b') ? 'b' : 'l', todayStr()); return `${esc(k.emoji || '🧒')} ${esc(k.name)}: ${s.ok ? '✅ กินได้' : '⛔ ' + s.why}`; }).join('<br>')}</div>` : ''}
    ${m.builtin ? `<button class="btn ghost" onclick="kfMenuEdit('${m.id}')">📝 คัดลอกไปแก้เป็นเมนูของฉัน</button>
      <button class="btn ${hidden ? 'green' : 'danger'}" onclick="kfHide('${m.id}')">${hidden ? '👁️ เลิกซ่อน' : '🙈 ซ่อนเมนูนี้ (ไม่สุ่มอีก)'}</button>`
      : `<button class="btn blue" onclick="kfMenuEdit('${m.id}')">✏️ แก้ไข</button>
      <button class="btn danger" onclick="kfMenuDelete('${m.id}')">🗑️ ลบเมนู</button>`}`);
}
function kfHide(id) {
  const c = kfCfg(), h = new Set(c.hidden || []);
  h.has(id) ? h.delete(id) : h.add(id);
  kfPut('cfg', { ...c, t: 'cfg', hidden: [...h] }); closeSheet(); render();
}
function kfMenuDelete(id) {
  if (!confirm('ลบเมนูนี้? (แผนที่ใช้เมนูนี้จะแสดงว่าถูกลบ)')) return;
  kfDel('menu_' + id); closeSheet(); render();
}

function kfMenuEdit(id, type) {
  if (!type) KF.choose = null;
  const src = id ? kfMenu(id) : null;
  const copy = src && src.builtin;
  const m = src ? src : { name: '', slots: type || 'l', g: '', a: [], ing: [], mins: 15, f: '', tip: '', steps: [] };
  const chip = (grp, v, l, on) => `<button type="button" class="chip ${on ? 'on' : ''}" data-v="${v}" onclick="this.classList.toggle('on')">${l}</button>`;
  KF.editing = copy ? null : id;
  openSheet(`<h3>${!src ? 'เพิ่มเมนูของฉัน' : copy ? 'เมนูของฉัน (คัดลอกจากคลัง)' : 'แก้ไขเมนู'}</h3>
    <label class="field"><span>ชื่อเมนู</span><input id="me_name" value="${esc(m.name)}" placeholder="เช่น ข้าวผัดแฮม"></label>
    <div class="field"><span>ใช้เป็น</span><div class="chips" id="me_slots" style="margin:0">${Object.entries(KF_TYPE_LABEL).map(([v, l]) => chip('s', v, l, m.slots.includes(v))).join('')}</div></div>
    <div class="field"><span>หมู่อาหารที่ได้</span><div class="chips" id="me_g" style="margin:0">${Object.entries(KF_GROUPS).map(([v, l]) => chip('g', v, l, (m.g || '').includes(v))).join('')}</div></div>
    <label class="field"><span>วัตถุดิบ (คั่นด้วยจุลภาค ใช้ชื่อเดียวกับในคลังของ จะเช็กของให้)</span><input id="me_ing" value="${esc((m.ing || []).join(', '))}" placeholder="เช่น ข้าว, ไข่, แฮม, ซีอิ๊วขาว" oninput="kfAutoAllergens()"></label>
    <div class="field"><span>สารก่อภูมิแพ้ (ตรวจอัตโนมัติจากวัตถุดิบ แก้ได้)</span><div class="chips" id="me_a" style="margin:0">${Object.entries(KF_ALLERGENS).map(([v, l]) => chip('a', v, l, (m.a || []).includes(v))).join('')}</div></div>
    <div class="grid2">
      <label class="field"><span>เวลาทำ (นาที)</span><input id="me_mins" type="number" inputmode="numeric" value="${m.mins || ''}"></label>
      <div></div>
    </div>
    <div class="field"><span>ตัวเลือก</span><div class="chips" id="me_f" style="margin:0">${[['t', '🔥 ใส่กระติกร้อน'], ['n', '🌙 เตรียมคืนก่อน'], ['p', '🧊 ทำล่วงหน้าวันหยุด'], ['c', '✂️ หั่นเล็กสำหรับเด็กเล็ก'], ['x', '⛔ ไม่ให้เด็กต่ำกว่า 4 ขวบ']].map(([v, l]) => chip('f', v, l, (m.f || '').includes(v))).join('')}</div></div>
    <label class="field"><span>วิธีทำ (บรรทัดละขั้นตอน ไม่บังคับ)</span><textarea id="me_steps" rows="3" class="kfta">${esc((m.steps || []).join('\n'))}</textarea></label>
    <label class="field"><span>เคล็ดลับ (ไม่บังคับ)</span><input id="me_tip" value="${esc(m.tip || '')}"></label>
    <button class="btn blue" onclick="kfMenuSave()">💾 บันทึกเมนู</button>`);
  if (!src) kfAutoAllergens();
}
function kfAutoAllergens() {
  const found = kfDetect($('me_name').value + ' ' + $('me_ing').value.split(',').join(' | '));
  document.querySelectorAll('#me_a .chip').forEach(c => { if (found.includes(c.dataset.v)) c.classList.add('on'); });
}
function kfMenuSave() {
  const name = $('me_name').value.trim();
  if (!name) { toast('ใส่ชื่อเมนูก่อน'); return; }
  const slots = kfChipVals('me_slots').join('');
  if (!slots) { toast('เลือกว่าใช้เป็นมื้อไหน'); return; }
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
  closeSheet(); render(); toast('บันทึกเมนูแล้ว');
}

// Ingredients for some days → have / missing, and send the missing ones to 🛒 ต้องซื้อ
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
  if (!list.length) { toast('ยังไม่มีเมนูในช่วงนี้ — จัดเมนูก่อน'); return; }
  const need = list.filter(x => x.h === 'none' || x.h === 'out');
  const label = dates.length === 1 ? kfFmt(dates[0]) : `${kfFmt(dates[0], { day: 'numeric', month: 'short' })} – ${kfFmt(dates[dates.length - 1], { day: 'numeric', month: 'short' })}`;
  openSheet(`<h3>🛒 ของที่ต้องใช้</h3>
    <div class="hint">${label} · เช็กกับ 📦 คลังของ · ติ๊กของที่จะซื้อแล้วกดส่งไปหน้า "ต้องซื้อ"</div>
    ${list.map(x => {
      const it = kfFindItem(x.ing), buy = x.h === 'none' || x.h === 'out';
      const note = { have: `✅ มี${it ? ` (${esc(it.name)}${isMisc(it) ? '' : ` ${it.amount} ${esc(it.unit)}`})` : ''}`, out: it && isLow(it) ? '🛒 อยู่ในรายการต้องซื้อแล้ว' : '⚠️ หมดแล้ว', none: 'ไม่มีในคลัง', pantry: '🧂 เครื่องปรุง (ถือว่ามี)' }[x.h];
      const already = x.h === 'out' && it && isLow(it);
      return `<label class="rec ${buy && !already ? 'on' : ''}" style="display:block">
        <span class="rec-top">${buy && !already ? `<input type="checkbox" checked data-ing="${esc(x.ing)}">` : '<span style="width:22px"></span>'}
        <span style="flex:1"><span class="name" style="font-size:15px">${esc(x.ing)}</span> <small style="color:var(--muted)">× ${x.n} มื้อ</small>
        <div class="meta">${note}</div></span></span></label>`;
    }).join('')}
    ${need.length ? `<button class="btn green" onclick="kfSendShopping()">🛒 ส่งที่ติ๊กไปหน้า "ต้องซื้อ"</button>` : '<div class="empty" style="padding:14px">ของครบแล้ว ✅</div>'}
    <div class="hint">ของมีแต่แอปหาไม่เจอ? ไปที่ 📦 คลังของ › แตะชื่อของชิ้นนั้น › ช่อง <b>ชื่อเรียก</b> ใส่ชื่อวัตถุดิบ เช่น "ไข่"</div>`);
}
function kfSendShopping() {
  const picks = [...document.querySelectorAll('#sheetBody input[data-ing]:checked')].map(c => c.dataset.ing);
  if (!picks.length) { toast('ยังไม่ได้ติ๊กของ'); return; }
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
  toast(n ? `เพิ่ม ${n} รายการในหน้า "ต้องซื้อ" แล้ว 🛒` : 'อยู่ในรายการต้องซื้อครบแล้ว');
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
  openSheet(`<h3>🧑‍🍳 เตรียมล่วงหน้า</h3>
    <div class="hint">สัปดาห์ ${kfFmt(days[0], { day: 'numeric', month: 'short' })} – ${kfFmt(days[4], { day: 'numeric', month: 'short' })}</div>
    <div class="panel"><h3>🧊 ทำวันอาทิตย์ (เก็บตู้เย็น/แช่แข็ง)</h3>
      ${batch.size ? [...batch.values()].map(m => `<div class="line"><span>• ${esc(m.name)}</span></div>${m.tip ? `<div class="hint" style="margin:0 0 6px 12px">${esc(m.tip)}</div>` : ''}`).join('') : '<div class="hint">ไม่มีเมนูที่ต้องทำล่วงหน้า</div>'}</div>
    <div class="panel"><h3>🌙 เตรียมคืนก่อน</h3>
      ${nights.length ? nights.map(([n, d, l]) => `<div class="line" style="display:block"><b>คืน${kfFmt(n, { weekday: 'long' })}</b> <small style="color:var(--muted)">สำหรับ${kfFmt(d, { weekday: 'short' })}</small><div class="meta" style="white-space:normal">${l.map(esc).join(', ')}</div></div>`).join('') : '<div class="hint">ไม่มี</div>'}</div>
    <div class="panel"><h3>🔥 ใช้กระติกร้อน</h3>
      <div class="hint" style="margin:0">${hot.size ? [...hot].map(d => kfFmt(d, { weekday: 'long' })).join(', ') + ' · ลวกกระติกด้วยน้ำร้อน 5 นาทีก่อนใส่อาหารร้อน' : 'ไม่มีวันที่ต้องใช้'}</div></div>
    <button class="btn green" onclick="kfIngSheet(${esc(JSON.stringify(days))})">🛒 ดูของที่ต้องใช้ทั้งสัปดาห์</button>`);
}

// ---------- AI ideas (Claude API, user's own key, called straight from the phone) ----------
function kfAiSheet() {
  const key = localStorage.getItem('kfAiKey');
  if (!kfKids().length) { toast('เพิ่มลูกก่อน'); kfGo('kids'); return; }
  if (!key) {
    openSheet(`<h3>✨ ไอเดียจาก AI</h3>
      <div class="hint">ต้องใส่ Claude API key ของคุณก่อน (สมัครที่ console.anthropic.com › API Keys) คีย์เก็บในเครื่องนี้เท่านั้น ค่าใช้จ่ายต่อครั้งประมาณไม่กี่เซ็นต์</div>
      <label class="field"><span>API key</span><input id="kf_key" type="password" autocomplete="off" placeholder="sk-ant-..."></label>
      <label class="field"><span>โมเดล</span><select id="kf_model">${Object.entries(KF_MODELS).map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label>
      <button class="btn green" onclick="kfSaveKey();kfAiSheet()">💾 บันทึกแล้วไปต่อ</button>`);
    return;
  }
  kfAiRender();
}
function kfAiRender() {
  const a = KF.ai, date = KF.date || todayStr();
  openSheet(`<h3>✨ ไอเดียจาก AI</h3>
    <div class="field"><span>อยากได้เมนูสำหรับ</span><div class="chips" style="margin:0">${[['b', '🌅 มื้อเช้า'], ['l', '🍱 จานหลักกล่องข้าว'], ['n', '🧃 ของว่าง']].map(([v, l]) =>
      `<button type="button" class="chip ${a.type === v ? 'on' : ''}" onclick="KF.ai.type='${v}';KF.ai.note=$('kf_note').value;kfAiRender()">${l}</button>`).join('')}</div></div>
    <label class="field"><span>ขออะไรเพิ่มไหม (ไม่บังคับ)</span><input id="kf_note" value="${esc(a.note)}" placeholder="เช่น ใช้ไก่ที่เหลือ / ไม่เกิน 10 นาที / อาหารญี่ปุ่น"></label>
    <label class="switchrow" style="margin-bottom:10px"><span>ใช้ของที่มีในบ้านก่อน<small>ส่งรายชื่อของในคลังไปให้ AI</small></span>
      <input type="checkbox" id="kf_stock" ${a.useStock ? 'checked' : ''}><i></i></label>
    <button class="btn purple" onclick="kfAiAsk()" ${a.busy ? 'disabled' : ''}>${a.busy ? '⏳ กำลังคิดเมนู...' : '✨ ขอไอเดีย 4 เมนู'}</button>
    ${a.err ? `<div class="kfwarn" style="margin-top:10px">${esc(a.err)}</div>` : ''}
    ${a.list.map((m, n) => {
      const kids = kfKids(), type = a.type, slot = { b: 'b', l: 'lm', n: 'ln' }[type];
      const safe = kids.map(k => ({ k, s: kfSafe(k, m, type, date) }));
      return `<div class="panel" style="margin-top:12px">
        <h3>${esc(m.name)}</h3>
        <div class="meta" style="white-space:normal">${kfMenuMeta(m, null)}</div>
        <div style="margin:6px 0">${kfAllergenTags(m) || '<span class="hint">ไม่มีสารก่อภูมิแพ้หลัก (ตามที่ AI ระบุ)</span>'}</div>
        <div class="meta" style="white-space:normal">🧺 ${m.ing.map(i => `${kfHave(i) === 'have' ? '✅' : ''}${esc(i)}`).join(', ')}</div>
        ${m.steps.length ? `<div class="meta" style="white-space:normal;margin-top:6px">${m.steps.map((s, i) => `${i + 1}. ${esc(s)}`).join('<br>')}</div>` : ''}
        ${m.tip ? `<div class="hint">💡 ${esc(m.tip)}</div>` : ''}
        <div class="hint">${safe.map(x => `${esc(x.k.emoji || '🧒')} ${esc(x.k.name)}: ${x.s.ok ? '✅' : '⛔ ' + x.s.why}`).join(' · ')}</div>
        <div class="actions">
          <button class="btn ghost" onclick="kfAiSave(${n})">💾 เก็บเข้าคลัง</button>
          <button class="btn blue" onclick="kfAiUse(${n},'${slot}')" ${safe.some(x => x.s.ok) ? '' : 'disabled'}>📅 ใช้${kfDateLabel(date)}</button>
        </div></div>`;
    }).join('')}
    ${a.list.length ? '<div class="hint">⚠️ AI อาจระบุส่วนผสมหรือสารก่อภูมิแพ้ไม่ครบ ตรวจวัตถุดิบและฉลากก่อนทำทุกครั้ง</div>' : ''}`);
}
function kfAiPrompt(type, note, useStock) {
  const kids = kfKids(), date = KF.date || todayStr();
  const recent = [];
  for (let i = -7; i <= 7; i++) kids.forEach(k => { const p = kfPlan(kfAdd(date, i), k.id); if (p) Object.keys(KF_SLOTS).forEach(s => { const m = kfMenu(p[s]); if (m && !recent.includes(m.name)) recent.push(m.name); }); });
  const stock = useStock ? items.filter(i => isMisc(i) ? !i.want : i.amount > 0).map(i => i.name).slice(0, 80) : [];
  const nut = type !== 'b' && kids.some(k => k.nutFree);
  const what = { b: 'มื้อเช้าวันไปโรงเรียน ทำเสร็จเร็ว (ไม่เกิน 20 นาที) หรือเตรียมคืนก่อนได้', l: 'จานหลักใส่กล่องข้าวไปโรงเรียน ต้องอร่อยและปลอดภัยแม้วางไว้ถึงเที่ยง (ถ้าเป็นอาหารร้อนให้ระบุ thermos)', n: 'ของว่างใส่กล่องข้าว หยิบกินง่าย ไม่เลอะ' }[type];
  return `คุณเป็นนักโภชนาการเด็กที่ช่วยพ่อแม่คิดเมนู ครอบครัวนี้อยู่ที่แคนาดา (หาซื้อของจาก Costco, Walmart, ร้านเอเชีย) ชอบทั้งอาหารไทยและอาหารฝรั่ง
ขอ 4 เมนูที่ต่างกันสำหรับ: ${what}

ลูก:
${kids.map(k => `- ${k.name}: อายุ ${kfAgeText(k) || 'ไม่ระบุ'}; แพ้: ${(k.allergies || []).map(a => KF_ALLERGENS[a]).join(', ') || 'ไม่มี'}; ไม่กิน: ${(k.avoid || []).join(', ') || '-'}`).join('\n')}
${nut ? '- โรงเรียนห้ามถั่ว: ห้ามมีถั่วลิสงและถั่วเปลือกแข็งทุกชนิด (รวมเนยถั่ว นูเทลล่า กราโนล่าที่มีถั่ว)\n' : ''}${kids.some(k => kfAge(k) !== null && kfAge(k) < 4) ? '- มีเด็กอายุต่ำกว่า 4 ขวบ: หลีกเลี่ยงอาหารที่เสี่ยงติดคอ (ป๊อปคอร์น ถั่วทั้งเม็ด ลูกอม) และบอกให้หั่นชิ้นเล็ก\n' : ''}
ทุกเมนูต้องปลอดภัยสำหรับลูกทุกคนข้างบน ห้ามมีสารที่แพ้และของที่ไม่กิน รวมถึงในซอสและเครื่องปรุง
ยึดหลัก Canada's Food Guide: พยายามให้มีผัก-ผลไม้ ธัญพืชไม่ขัดสี และโปรตีน
${stock.length ? `ของที่มีในบ้าน (ใช้ก่อนถ้าเหมาะ): ${stock.join(', ')}\n` : ''}${recent.length ? `เมนูที่กินไปแล้ว/วางแผนแล้วในช่วงนี้ (อย่าซ้ำ): ${recent.join(', ')}\n` : ''}${note ? `คำขอเพิ่มเติมจากพ่อแม่: ${note}\n` : ''}
ตอบเป็น JSON object {"menus": [...]} เท่านั้น ห้ามมีข้อความอื่น แต่ละเมนูมี key:
"name" (ชื่อเมนูภาษาไทย สั้น), "groups" (array จาก "v"=ผัก-ผลไม้, "g"=ธัญพืช/แป้ง, "p"=โปรตีนรวมนม),
"allergens" (array ของรหัส ใส่ทุกตัวที่มีจริง รวมในซอส: "pn" ถั่วลิสง, "tn" ถั่วเปลือกแข็ง, "mk" นม, "eg" ไข่, "wh" ข้าวสาลี/กลูเตน (รวมซีอิ๊ว), "so" ถั่วเหลือง, "fi" ปลา (รวมน้ำปลา), "sh" กุ้ง/ปู/หอย (รวมซอสหอยนางรม กะปิ), "se" งา, "mu" มัสตาร์ด),
"ing" (array ชื่อวัตถุดิบภาษาไทยสั้นๆ เช่น "ไข่", "ข้าว", "แครอท"), "mins" (นาทีที่ใช้ทำตอนเช้า), "thermos" (true ถ้าต้องใส่กระติกร้อน),
"night_before" (true ถ้าต้องเตรียมคืนก่อน), "steps" (array 2-4 ขั้นตอนสั้นๆ ภาษาไทย), "tip" (ภาษาไทย 1 ประโยค)`;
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
    if (!res.ok) throw new Error(res.status === 401 ? 'API key ไม่ถูกต้อง (แก้ได้ที่ 👧 ลูก › AI)' : res.status === 429 ? 'เรียกถี่เกินไปหรือเครดิตหมด ลองใหม่ภายหลัง' : (data.error && data.error.message) || ('HTTP ' + res.status));
    if (data.stop_reason === 'refusal') throw new Error('AI ไม่ตอบคำขอนี้ ลองเปลี่ยนข้อความในช่อง "ขออะไรเพิ่มไหม"');
    if (data.stop_reason === 'max_tokens') throw new Error('AI ตอบยาวเกินกำหนด ลองอีกครั้ง หรือขอให้สั้นลงในช่อง "ขออะไรเพิ่มไหม"');
    const text = (data.content || []).filter(c => c.type === 'text').map(c => c.text).join('').trim();
    let menus = null;
    try { const j = JSON.parse(text); menus = Array.isArray(j) ? j : j.menus; } catch (e) {
      const m = text.match(/\[[\s\S]*\]/);   // older replies: a bare array somewhere in the text
      if (m) try { menus = JSON.parse(m[0]); } catch (e2) {}
    }
    if (!Array.isArray(menus)) throw new Error('AI ตอบกลับในรูปแบบที่อ่านไม่ได้ ลองอีกครั้ง' + (text ? '' : ' (ไม่มีข้อความตอบกลับ)'));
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
    if (!a.list.length) throw new Error('ไม่ได้เมนูกลับมา ลองอีกครั้ง');
  } catch (e) {
    a.err = /Failed to fetch|NetworkError|Load failed/i.test(e.message) ? 'เชื่อมต่อ AI ไม่ได้ ตรวจอินเทอร์เน็ต' : e.message;
  }
  a.busy = false;
  if ($('backdrop').classList.contains('open')) kfAiRender();
}
function kfAiSave(n) {
  const m = KF.ai.list[n]; if (!m) return null;
  const id = 'M' + m.id.slice(1);
  if (!KF.docs['menu_' + id]) { const { builtin, ...d } = m; kfPut('menu_' + id, { ...d, t: 'menu', id }); }
  toast('เก็บเข้าคลังเมนูแล้ว ⭐');
  return id;
}
function kfAiUse(n, slot) {
  const m = KF.ai.list[n], id = kfAiSave(n), date = KF.date || todayStr();
  let used = 0;
  kfKids().forEach(k => { if (kfSafe(k, m, KF.ai.type, date).ok) { kfSetSlot(date, k.id, slot, id); used++; } });
  closeSheet(); KF.sub = 'today'; render();
  toast(`ใส่ "${m.name}" ให้ลูก ${used} คนแล้ว`);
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
