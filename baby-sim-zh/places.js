// What the parent typed about the place decides the background; anything unknown stays in the child's own room.
export const PLACES = [
  ['store', /超市|商店|便利店|商场|收银|购物/], ['car', /车上|车里|开车|汽车|安全座椅|后座/], ['school', /幼儿园|托班|托儿所|学校|放学|校门|教室|接孩子/],
  ['room', /卧室|房间|婴儿房|儿童房|宝宝房|小床|婴儿床|床上/], ['kitchen', /厨房|餐桌|家里吃饭/], ['restaurant', /餐厅|饭店|餐馆|饭馆|咖啡|快餐/], ['playground', /游乐场|游乐园|滑梯|秋千|沙坑|沙池|操场/],
  ['clinic', /医院|诊所|医生|打针|体检|疫苗|牙科/], ['bath', /浴室|洗澡|卫生间|厕所|洗手间|刷牙|浴缸|马桶/], ['park', /公园|草地|户外|野餐|小区|楼下|路上|街|广场|外面/],
  ['hall', /玄关|出门|门口|换鞋|穿鞋/], ['living', /客厅|沙发|在家|家里|奶奶家|外婆家|朋友家|亲戚/],
];
export const knownPlace = text => PLACES.find(([, r]) => r.test(String(text || '')))?.[0] || null;
export const placeFor = text => knownPlace(text) || 'room';
