// Curated links to individual retailer listings. Prices, availability and reviews
// are deliberately not cached; the retailer is the source of truth.
const products = [
// Amazon
['EASE LIVE King & Queen Mug Set','Amazon','Romantic','EASE LIVE','https://www.amazon.in/EASE-LIVE-Engegment-Anniversary-Valantine/dp/B0DFWDWK7L'],
['Personalised Multi Photo Collage','Amazon','Personalized','Riddhi Siddhi Creation','https://www.amazon.in/dp/B0HBK5QG94'],
['A4 Black Photo Frame','Amazon','Personalized','Shree Shyam Enterprize','https://www.amazon.in/dp/B0HK8CWVRK'],
['American Diamond Ring Set of 4','Amazon','Jewelry','The Jewel Store India','https://www.amazon.in/dp/B0HNNMQPHM'],
['Siyera Unisex Mini Perfume Set','Amazon','Fragrance','Siyera','https://www.amazon.in/dp/B0FQ6ZN5ST'],
['Olevs Monday Unisex Perfume','Amazon','Fragrance','Olevs','https://www.amazon.in/dp/B0FRXK7R1H'],
// Flipkart
['Skycart Heart Couple Bracelets','Flipkart','Jewelry','Skycart','https://www.flipkart.com/skycart-couple-bracelet-gifts-heart-shape-men-women/p/itm5611c7b34fc3f'],
['Ruhi Adjustable Couple Ring Set','Flipkart','Jewelry','Ruhi','https://www.flipkart.com/ruhi-valentine-gift-couple-ring-lovers-girlfriend-boyfriend-husband-wife-stainless-steel-cubic-zirconia-platinum-plated-set/p/itma2e5379a29df8'],
['LIBRA Mr & Mrs Ceramic Mugs','Flipkart','Romantic','LIBRA','https://www.flipkart.com/libra-best-gifts-couples-friend-wedding-gift-gift-husband-wife-mr-mrs-ceramic-coffee-mug/p/itm2ffe001c68b23'],
['RELish Wallet & Perfume Gift Box','Flipkart','Accessories','RELish','https://www.flipkart.com/relish-pu-leather-wallet-cfs-perfume-combo-men-premium-fragrance-paper-gift-box/p/itmc98782c26cae9'],
['RELish Wallet, Perfume & Keychain','Flipkart','Accessories','RELish','https://www.flipkart.com/relish-brown-pu-wallet-perfume-keychain-men-combo-pack-paper-gift-box/p/itme204ce707c266'],
['Theworldofgifts Men’s Gift Set','Flipkart','Accessories','Theworldofgifts','https://www.flipkart.com/theworldofgifts-wallet-mug-keychain-pen-perfume-gift-set/p/itm61b00a5ac7796'],
['The Man Company Polo Woods Perfume Set','Flipkart','Fragrance','The Man Company','https://www.flipkart.com/man-company-perfume-men-gift-set-4-20ml-polo-woods-collection-long-lasting-80-ml/p/itm6938b8d2b4c14'],
['AMKK Mug & Soft Toy Gift Set','Flipkart','Romantic','AMKK','https://www.flipkart.com/amkk-mug-keychain-jewelry-soft-toy-gift-set/p/itm0429e0b02e650'],
['MUGKIN Love Couple Mug','Flipkart','Romantic','MUGKIN','https://www.flipkart.com/mugkin-love-couple-mug-lovers-boyfriend-girlfriend-husband-wife-ceramic/p/itmf48y9h273zmsn'],
['Magnetic Heart Couple Bracelets','Flipkart','Jewelry','ruby collection','https://www.flipkart.com/ruby-collection-magnetic-heart-shape-bracelet-best-gift-fir-couple-friendship-pack-2-alloy-anklet/p/itm67e3a95f55be3'],
// Myntra
['Vanesa Divine Perfume Gift Set','Myntra','Fragrance','Vanesa','https://www.myntra.com/fragrance-gift-set/vanesa/vanesa-women-4-pc-divine-perfume-gift-set---20-ml-each/30486796/buy'],
['Body Cupid Luxury Perfume Gift Set','Myntra','Fragrance','Body Cupid','https://www.myntra.com/fragrance-gift-set/bodycupid/body-cupid-women-long-lasting-premium-fragrances-luxury-perfume-gift-set---80-ml/21830546/buy'],
['Carlton London Exotique Gift Set','Myntra','Fragrance','Carlton London','https://www.myntra.com/fragrance-gift-set/carltonlondon/carlton-london-women-4-pcs-exotique-gift-set---30ml-each/25923910/buy'],
['Plum Vanilla Duo Perfumes','Myntra','Fragrance','Plum','https://www.myntra.com/perfume/plum/plum-set-of-2-vanilla-duo-long-lasting-perfume-gift-set-for-women---15-ml-each/33479606/buy'],
['NISARA Set of 4 Perfumes','Myntra','Fragrance','NISARA','https://www.myntra.com/perfume/nisara/nisara-women-gift-set-of-4-eau-de-parfum---15-ml-each/31032260/buy'],
['WOW SKIN SCIENCE Perfume Gift Set','Myntra','Fragrance','WOW SKIN SCIENCE','https://www.myntra.com/fragrance-gift-set/wowskinscience/wow-skin-science-women-valentines-day-gift-set-of-4-eau-de-parfum---20-ml-each/25231012/buy'],
['La French City of Dreams Set','Myntra','Fragrance','La French','https://www.myntra.com/fragrance-gift-set/lafrench/la-french-men-perfume-gift-set---paris-tokyo-new-york-rio---20ml-each/21711070/buy'],
['Envy Luxury Perfume Gift Set','Myntra','Fragrance','Envy','https://www.myntra.com/fragrance-gift-set/envy/envy-men-4-pcs-luxury-perfume-gift-set---80-ml/31116924/buy'],
['ZEVORA Pen & Wallet Gift Set','Myntra','Accessories','ZEVORA','https://www.myntra.com/accessory-gift-set/zevora/zevora-men-pen--wallet-leather-accessory-gift-set/25105548/buy'],
['Amicraft Wallet & Belt Set','Myntra','Accessories','Amicraft','https://www.myntra.com/accessory-gift-set/amicraft/amicraft-men-black-wallet--belt-combo-accessory-gift-set/17555100/buy'],
['WildHorn Wallet & Belt Gift Set','Myntra','Accessories','WildHorn','https://www.myntra.com/accessory-gift-set/wildhorn/wildhorn-men-maroon-genuine-leather-rfid-protected-wallet--belt-combo-gift-set/12346830/buy'],
['Louis Philippe Wallet & Belt Set','Myntra','Accessories','Louis Philippe','https://www.myntra.com/accessory-gift-set/louisphilippe/louis-philippe-men-solid-leather-wallet--reversible-belt-gift-set/21257042/buy'],
// Meesho
['Married Couple Figurine','Meesho','Romantic','decor club','https://www.meesho.com/married-couple-newly-married-couple-gift-for-your-life-partner-best-and-precious-valentine-gift-for-your-girlfriend-boyfriend-loved-one-and-someone-special-decorative-showpiece-for-home-and-office-decoration-23-cm/p/1frd83'],
['Romantic Couple Showpiece','Meesho','Romantic','Gifts mall','https://www.meesho.com/awesome-gift-romantic-couple-showpiece-love-couple-statue-gift-idol-for-valentines-day-showpiece-gifts-for-boyfriend-girlfriend/p/1ol7m6'],
['Light-Up Couple Showpiece','Meesho','Romantic','Gifts mall','https://www.meesho.com/electronic-couple-gift-with-lighting-for-room-for-special-birthday-gift-for-girlfriend-couple-lighting-decor-of-room/p/2vmpfa'],
['Personalised Birthday Photo Frame','Meesho','Personalized','Heartsy & Petals co.','https://www.meesho.com/photo-frames-personalized-photo-frames-for-birthday-giftphoto-frame-for-girlfriends-photo-frame-for-girls-anniversary-couple-family-customized-photo-frames-collage-with-8x12-inch-size-unique-gift-for-boyfriend-husband-best-friends/p/9wjbhv'],
['Hapnix Birthday Collage Frame','Meesho','Personalized','Hapnix','https://www.meesho.com/hapnix-customized-birthday-photo-frame-personalized-6-photo-collage-frame-with-name-birthday-calendar-custom-picture-frame-gift-for-girlfriend-boyfriend-wife-husband-best-friend-sister-birthday-decoration-wall-decor-frame/p/h2u6h6'],
['Engraved Wooden Photo Frame','Meesho','Personalized','Rakesh Craft Kingdom','https://www.meesho.com/customize-engraved-natural-slice-wooden-round-photo-frame-personalized-picture-gift-for-birthday-wedding-real-wood-plaque-with-wood-stand-tabletop-6-inch/p/8ep3bq'],
['GiftsWale Birthday Frame','Meesho','Personalized','GiftsWale','https://www.meesho.com/giftswale-happy-birthday-customized-photo-frame-with-name-best-gift-for-birthday-friend-sister-girlfriend-boyfriend-husbandwife-teacher-table-top/p/4xl6yt'],
['Anniversary Calendar Photo Frame','Meesho','Personalized','HK Store Online','https://www.meesho.com/personalized-anniversary-photo-frame-with-calendar-custom-couple-photo-frame-multi-photo-collage-frame-happy-anniversary-gift-for-husband-wife-customized-name-date-frame-black-wooden-look-frame/p/gislvo'],
['Infinity Couple Bracelet Set','Meesho','Jewelry','BLUSHIARA','https://www.meesho.com/infinity-couple-bracelet-set-matching-his-hers-bracelets-adjustable-black-white-cord-jewelry-infinity-love-symbol-bracelet-relationship-friendship-gift-long-distance-couple-gift-anniversary-valentine-gift/p/ewqu4s'],
['Panda Magnetic Matching Bracelets','Meesho','Jewelry','AMITFASHION','https://www.meesho.com/panda-magnetic-matching-bracelet-bff-bracelet-couple-bracelet-friend-bracelet-soulmate-bracelet-pack-of-2/p/6ppw8y'],
['Matching Heart Pendant Necklaces','Meesho','Jewelry','JSS Mart','https://www.meesho.com/matching-necklace-for-couples-magnetic-heart-pendant-couples-necklace-for-him-and-her/p/6dcww8'],
['Sun & Moon Projection Necklace','Meesho','Jewelry','Nishu','https://www.meesho.com/personalized-matching-necklaces-for-couples-brass-sun-moon-projection-necklace-female-male-accessories-magnetic-couple-necklaces-gift-for-couples/p/4gy9ty']
];
const images = {
  'amazon-B0DFWDWK7L': 'https://m.media-amazon.com/images/I/61Q83UsOKmL._SX355_.jpg',
  'amazon-B0HBK5QG94': 'https://m.media-amazon.com/images/I/71Ge1-2+6rL._SY355_.jpg',
  'amazon-B0HNNMQPHM': 'https://m.media-amazon.com/images/I/61tPqZVm9sL._SY395_.jpg',
  'flipkart-itm5611c7b34fc3f': 'https://rukminim2.flixcart.com/image/300/300/xif0q/wrist-band/p/w/d/couple-bracelet-gifts-heart-shape-1-sky-cart-resized-original-imagg42yjbge3tyq.jpeg',
  'flipkart-itm2ffe001c68b23': 'https://rukminim2.flixcart.com/image/300/300/l5jxt3k0/mug/m/c/m/best-gifts-for-couples-friend-wedding-gift-gift-for-husband-wife-original-imagg7kpfn2ccbgz.jpeg',
  'myntra-30486796': 'https://assets.myntassets.com/h_200,w_200,c_fill,g_auto/h_1440,q_75,w_1080/v1/assets/images/30486796/2025/7/29/96f10ad1-3741-43e7-9672-a574dc4831fe1753777477912-Vanesa-Women-4-Pc-Divine-Perfume-Gift-Set---20-ml-each-71417-1.jpg',
  'myntra-25105548': 'https://assets.myntassets.com/h_200,w_200,c_fill,g_auto/h_1440,q_75,w_1080/v1/assets/images/2026/NOVEMBER/7/ff4527ab461d412185fff65c8eb6e897.jpg',
  'meesho-6ppw8y': 'https://images.meesho.com/images/products/405995650/riqwl_512.avif?width=512',
  'meesho-8ep3bq': 'https://images.meesho.com/images/products/508414742/ktqxr_512.avif?width=512'
};
export const catalog = products.map(([name,store,category,brand,url]) => {
  const listing = url.match(/\/dp\/([^/?]+)|\/p\/([^/?]+)|\/(\d+)\/buy/);
  if (!listing) throw new Error(`Missing listing ID for ${url}`);
  const id = `${store.toLowerCase()}-${listing[1] || listing[2] || listing[3]}`;
  return { id, name, store, category, brand, url, image: images[id] }; 
});
export const catalogStores = ['Amazon','Flipkart','Meesho','Myntra'];
export const catalogCategories = ['Romantic','Personalized','Jewelry','Fragrance','Accessories'];
