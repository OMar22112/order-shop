import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Image paths follow the swap-ready convention: drop real photos into
// public/media/products/ as {slug}-1.jpg, {slug}-2.jpg … and they appear
// automatically. Until then <ProductImage> renders a generated wood placeholder.
const img = (slug: string, n: number) =>
  JSON.stringify(
    Array.from({ length: n }, (_, i) => `/media/products/${slug}-${i + 1}.jpg`)
  );

const categories = [
  { slug: "keychains", nameAr: "ميداليات مفاتيح", nameEn: "Keychains", image: "/media/market-stall-keychains.jpg", sort: 1 },
  { slug: "coasters", nameAr: "قواعد أكواب", nameEn: "Coasters", image: "/media/market-stall-keychains.jpg", sort: 2 },
  { slug: "signs", nameAr: "لوحات خشبية", nameEn: "Live-edge Signs", image: "/media/live-edge-sign-workbench.jpg", sort: 3 },
  { slug: "custom", nameAr: "طلبات خاصة", nameEn: "Custom Orders", image: "/media/siwa-oasis-poster.jpg", sort: 4 },
];

const products = [
  {
    slug: "olive-slice-keychain",
    nameAr: "ميدالية شريحة زيتون",
    nameEn: "Olive Wood Slice Keychain",
    descriptionAr:
      "شريحة من خشب الزيتون السيوي، مقطوعة يدويًا ومحفورة بالحرق. كل شريحة تحتفظ بحلقات نموّها ولحائها الطبيعي، فلا توجد قطعتان متشابهتان. تُصقل بزيت طبيعي يُبرز حبيبات الخشب.",
    descriptionEn:
      "A slice of Siwan olive wood, hand-cut and burn-engraved. Every slice keeps its growth rings and natural bark edge, so no two are alike. Finished with natural oil that brings out the grain.",
    price: 120, compareAtPrice: null, category: "keychains", woodType: "olive",
    dimensions: "5 × 5 سم / 5 × 5 cm", leadTimeDays: 2, images: img("olive-slice-keychain", 3),
    allowsPersonalization: true, personalizationFee: 30, personalizationMax: 15, stock: 40, featured: true,
  },
  {
    slug: "palm-wood-keychain",
    nameAr: "ميدالية جريد النخل",
    nameEn: "Palm Wood Keychain",
    descriptionAr:
      "من جريد نخيل سيوة، خفيفة ومتينة، بحواف محروقة تعطيها إطارًا داكنًا طبيعيًا. مناسبة كهدية تذكارية من الواحة تُحفر باسم من تحب.",
    descriptionEn:
      "Cut from Siwa palm wood — light, sturdy, with scorched edges that frame it naturally in dark brown. A favourite oasis souvenir, engraved with any name you choose.",
    price: 90, compareAtPrice: 110, category: "keychains", woodType: "palm",
    dimensions: "6 × 4 سم / 6 × 4 cm", leadTimeDays: 2, images: img("palm-wood-keychain", 2),
    allowsPersonalization: true, personalizationFee: 25, personalizationMax: 15, stock: 60, featured: false,
  },
  {
    slug: "arabic-name-keychain",
    nameAr: "ميدالية اسم بالخط العربي",
    nameEn: "Arabic Calligraphy Name Keychain",
    descriptionAr:
      "اسمك بخطٍّ عربي يُرسم يدويًا ثم يُحفر بالليزر على خشب الزان. نرسل لك تصميم الخط للموافقة قبل الحفر.",
    descriptionEn:
      "Your name drawn in Arabic calligraphy, then laser-engraved on beech wood. We send you the calligraphy design for approval before we burn it.",
    price: 160, compareAtPrice: null, category: "keychains", woodType: "beech",
    dimensions: "7 × 3.5 سم / 7 × 3.5 cm", leadTimeDays: 3, images: img("arabic-name-keychain", 2),
    allowsPersonalization: true, personalizationFee: 0, personalizationMax: 20, stock: 35, featured: true,
  },
  {
    slug: "olive-coaster-set",
    nameAr: "طقم قواعد أكواب زيتون (٤ قطع)",
    nameEn: "Olive Coaster Set (4 pieces)",
    descriptionAr:
      "أربع شرائح من خشب الزيتون بسمك مريح للكوب، محفور عليها زخارف سيوية مستوحاة من التطريز المحلي. تُعالج بشمع طبيعي مقاوم للرطوبة.",
    descriptionEn:
      "Four thick-cut olive wood slices engraved with Siwan motifs inspired by local embroidery. Sealed with a natural moisture-resistant wax.",
    price: 450, compareAtPrice: 520, category: "coasters", woodType: "olive",
    dimensions: "٩–١١ سم قطر / 9–11 cm diameter", leadTimeDays: 4, images: img("olive-coaster-set", 3),
    allowsPersonalization: true, personalizationFee: 60, personalizationMax: 25, stock: 18, featured: true,
  },
  {
    slug: "engraved-logo-coasters",
    nameAr: "قواعد أكواب بشعارك",
    nameEn: "Logo Coasters for Cafés",
    descriptionAr:
      "قواعد أكواب تحمل شعار مقهاك أو مشروعك، بالحرق على شرائح خشب طبيعية. الحد الأدنى قطعة واحدة للعينة، وأسعار خاصة للكميات — كلمنا واتساب.",
    descriptionEn:
      "Coasters carrying your café or business logo, burn-engraved on natural wood slices. Order one as a sample; bulk pricing on WhatsApp.",
    price: 140, compareAtPrice: null, category: "coasters", woodType: "olive",
    dimensions: "١٠ سم قطر / 10 cm diameter", leadTimeDays: 5, images: img("engraved-logo-coasters", 2),
    allowsPersonalization: true, personalizationFee: 0, personalizationMax: 30, stock: 100, featured: false,
  },
  {
    slug: "coaster-round-classic",
    nameAr: "قاعدة كوب كلاسيك",
    nameEn: "Classic Round Coaster",
    descriptionAr:
      "قاعدة كوب واحدة من شريحة خشب طبيعية بحوافها ولحائها، محفور عليها نقش نخلة سيوة. قطعة صغيرة تحمل روح الواحة.",
    descriptionEn:
      "A single natural-edge wood slice coaster engraved with a Siwa palm motif. A small piece that carries the oasis with it.",
    price: 95, compareAtPrice: null, category: "coasters", woodType: "acacia",
    dimensions: "١٠ سم قطر / 10 cm diameter", leadTimeDays: 2, images: img("coaster-round-classic", 2),
    allowsPersonalization: true, personalizationFee: 25, personalizationMax: 20, stock: 50, featured: false,
  },
  {
    slug: "live-edge-family-sign",
    nameAr: "لوحة عائلة بحافة حية",
    nameEn: "Live-edge Family Sign",
    descriptionAr:
      "لوح خشب بحافة حية محروقة، يُحفر عليه اسم العائلة أو عبارة تختارها بخط بارز مع رسم جبال أو نخيل. كل لوح يُختار حسب شكل حبيباته، ويُشمّع ويُجهّز بعلاقة حائط.",
    descriptionEn:
      "A live-edge slab with scorched bark edges, engraved with your family name or a phrase, framed by mountain or palm linework. Each slab is picked for its grain, waxed, and fitted with a wall hanger.",
    price: 1450, compareAtPrice: 1700, category: "signs", woodType: "cedar",
    dimensions: "٦٠ × ٢٥ سم تقريبًا / ~60 × 25 cm", leadTimeDays: 10, images: img("live-edge-family-sign", 3),
    allowsPersonalization: true, personalizationFee: 0, personalizationMax: 30, stock: 6, featured: true,
  },
  {
    slug: "shop-entrance-sign",
    nameAr: "لوحة محل أو استراحة",
    nameEn: "Shop & Lodge Entrance Sign",
    descriptionAr:
      "لوحة خشبية كبيرة لواجهة محلك أو الاستراحة أو الكامب، محفورة بعمق لتتحمل الشمس والرمال. شائعة عند كامبات سيوة والمراكب النيلية.",
    descriptionEn:
      "A large wooden sign for your shop, lodge, or desert camp, engraved deep to stand up to sun and sand. A favourite of Siwa camps and Nile boats.",
    price: 2200, compareAtPrice: null, category: "signs", woodType: "pine",
    dimensions: "٨٠ × ٣٠ سم / 80 × 30 cm", leadTimeDays: 14, images: img("shop-entrance-sign", 2),
    allowsPersonalization: true, personalizationFee: 0, personalizationMax: 30, stock: 4, featured: false,
  },
  {
    slug: "ayat-wall-piece",
    nameAr: "لوحة آية أو حكمة",
    nameEn: "Verse & Proverb Wall Piece",
    descriptionAr:
      "آية كريمة أو بيت شعر أو حكمة تختارها، بخط الرقعة أو الثلث، محفورة على لوح زان مصقول بإطار مطعّم بنقش سيوي رفيع.",
    descriptionEn:
      "A verse, poem line, or proverb of your choice in Ruqʿah or Thuluth script, engraved on polished beech with a fine Siwan-pattern border.",
    price: 850, compareAtPrice: null, category: "signs", woodType: "beech",
    dimensions: "٤٠ × ٣٠ سم / 40 × 30 cm", leadTimeDays: 7, images: img("ayat-wall-piece", 2),
    allowsPersonalization: true, personalizationFee: 0, personalizationMax: 30, stock: 8, featured: true,
  },
  {
    slug: "wedding-gift-plaque",
    nameAr: "درع هدية زفاف",
    nameEn: "Wedding Gift Plaque",
    descriptionAr:
      "قطعة تُهدى ليلة الفرح: اسما العروسين والتاريخ داخل إكليل محفور من زهور النخيل. تُغلّف بقماش سيوي مطرز جاهزة للإهداء.",
    descriptionEn:
      "A piece made for the wedding night: the couple's names and date inside an engraved wreath of palm blossoms. Wrapped in embroidered Siwan cloth, ready to gift.",
    price: 600, compareAtPrice: 680, category: "custom", woodType: "walnut",
    dimensions: "٢٥ × ٢٥ سم / 25 × 25 cm", leadTimeDays: 6, images: img("wedding-gift-plaque", 2),
    allowsPersonalization: true, personalizationFee: 0, personalizationMax: 30, stock: 12, featured: true,
  },
  {
    slug: "baby-name-plaque",
    nameAr: "لوحة اسم مولود",
    nameEn: "Newborn Name Plaque",
    descriptionAr:
      "لوحة صغيرة دائرية لغرفة المولود، اسمه وتاريخ ميلاده وسط قمر ونجوم محفورة. حوافها ناعمة وألوانها من الخشب نفسه بلا أي دهانات.",
    descriptionEn:
      "A small round plaque for the nursery — the baby's name and birth date among an engraved moon and stars. Soft edges, and every colour is the wood itself; no paint at all.",
    price: 380, compareAtPrice: null, category: "custom", woodType: "maple",
    dimensions: "٢٠ سم قطر / 20 cm diameter", leadTimeDays: 5, images: img("baby-name-plaque", 2),
    allowsPersonalization: true, personalizationFee: 0, personalizationMax: 25, stock: 15, featured: false,
  },
  {
    slug: "siwa-map-slice",
    nameAr: "خريطة سيوة على شريحة خشب",
    nameEn: "Siwa Map on a Wood Slice",
    descriptionAr:
      "خريطة واحة سيوة — البحيرات المالحة وجبل الدكرور وقلعة شالي — محفورة على شريحة خشب كبيرة بلحائها. قطعة تذكارية يحملها الزوار من الواحة إلى بيوتهم حول العالم.",
    descriptionEn:
      "A map of Siwa Oasis — the salt lakes, Dakrour Mountain, Shali Fortress — engraved on a large bark-edged wood slice. The souvenir visitors carry home from the oasis all over the world.",
    price: 520, compareAtPrice: null, category: "coasters", woodType: "acacia",
    dimensions: "١٨–٢٢ سم قطر / 18–22 cm diameter", leadTimeDays: 4, images: img("siwa-map-slice", 3),
    allowsPersonalization: false, personalizationFee: 0, personalizationMax: 0, stock: 20, featured: true,
  },
];

async function main() {
  console.log("Seeding categories…");
  for (const c of categories) {
    await prisma.category.upsert({ where: { slug: c.slug }, create: c, update: c });
  }

  console.log("Seeding products…");
  for (const p of products) {
    await prisma.product.upsert({ where: { slug: p.slug }, create: p, update: p });
  }

  console.log("Seeding promo codes…");
  const promos = [
    { code: "SIWA10", type: "percent", value: 10, minOrder: 300, usageLimit: 200, active: true },
    { code: "WELCOME50", type: "fixed", value: 50, minOrder: 500, usageLimit: 100, active: true },
  ];
  for (const pc of promos) {
    await prisma.promoCode.upsert({ where: { code: pc.code }, create: pc, update: pc });
  }

  console.log(`Done: ${categories.length} categories, ${products.length} products, ${promos.length} promo codes.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
