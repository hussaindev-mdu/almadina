/**
 * Every business fact lives here. Edit this file, rebuild, and the whole site updates
 * (all three languages, structured data, sitemap, links).
 *
 * Anything marked PLACEHOLDER must be confirmed with the client before launch.
 */

export type Locale = 'ar' | 'en' | 'ur'
export type Localized = Record<Locale, string>

export const locales: Locale[] = ['ar', 'en', 'ur']
export const defaultLocale: Locale = 'ar'
export const rtlLocales: Locale[] = ['ar', 'ur']

export const site = {
  /**
   * Public address of the site, WITHOUT a trailing slash, including the sub-path.
   * GitHub Pages (project site): https://<user>.github.io/<repo>
   * TODO: when the custom domain is bought, set it here (e.g. https://almadina-jeddah.com)
   *       and set `basePath` to '/'.
   */
  url: 'https://hussaindev-mdu.github.io/almadina',
  /** Sub-path the site is served from. '/almadina/' on GitHub Pages, '/' on a custom domain or Vercel. */
  basePath: '/almadina/',

  name: {
    ar: 'المدينة للتبريد جدة',
    en: 'Al Madina Refrigeration Jeddah',
    ur: 'المدینہ ریفریجریشن جدہ',
  } satisfies Localized,
  shortName: { ar: 'المدينة للتبريد', en: 'Al Madina', ur: 'المدینہ' } satisfies Localized,

  technician: {
    ar: 'المهندس ناصر',
    en: 'Engineer Nasir',
    ur: 'ماہر انجینئر ناصر',
  } satisfies Localized,

  phone: {
    /** As dialled locally */
    local: '0580551304',
    /** Shown on the page */
    display: '058 055 1304',
    international: '+966 58 055 1304',
    e164: '+966580551304',
    tel: 'tel:+966580551304',
  },

  /** TODO: confirm with the client that WhatsApp is on the same number. */
  whatsapp: {
    number: '966580551304',
    url: 'https://wa.me/966580551304',
  },

  city: { ar: 'جدة', en: 'Jeddah', ur: 'جدہ' } satisfies Localized,
  country: { ar: 'المملكة العربية السعودية', en: 'Saudi Arabia', ur: 'سعودی عرب' } satisfies Localized,
  countryCode: 'SA',
  /** Approximate city centre, used only for the map embed and structured data area. */
  geo: { lat: 21.5433, lng: 39.1728 },
  hours: { open24x7: true },

  services: [
    { id: 'ac', icon: 'ac', name: { ar: 'تصليح مكيفات الهواء', en: 'AC repair', ur: 'اے سی مرمت' } },
    { id: 'fridge', icon: 'fridge', name: { ar: 'صيانة الثلاجات', en: 'Refrigerator repair', ur: 'فریج کی مرمت' } },
    { id: 'washer', icon: 'washer', name: { ar: 'تصليح الغسالات', en: 'Washing machine repair', ur: 'واشنگ مشین کی مرمت' } },
    { id: 'oven', icon: 'oven', name: { ar: 'تصليح الأفران', en: 'Oven repair', ur: 'اوون کی مرمت' } },
    { id: 'vacuum', icon: 'vacuum', name: { ar: 'تصليح المكانس الكهربائية', en: 'Vacuum cleaner repair', ur: 'ویکیوم کلینر کی مرمت' } },
  ] as const,

  /**
   * PLACEHOLDER: service districts. Confirm the real list with the client.
   */
  districts: [
    { ar: 'الحمراء', en: 'Al Hamra', ur: 'الحمراء' },
    { ar: 'الروضة', en: 'Al Rawdah', ur: 'الروضہ' },
    { ar: 'السلامة', en: 'Al Salamah', ur: 'السلامہ' },
    { ar: 'الزهراء', en: 'Al Zahra', ur: 'الزہراء' },
    { ar: 'النعيم', en: 'Al Naeem', ur: 'النعیم' },
    { ar: 'الصفا', en: 'Al Safa', ur: 'الصفا' },
    { ar: 'المروة', en: 'Al Marwah', ur: 'المروہ' },
    { ar: 'الفيصلية', en: 'Al Faisaliyah', ur: 'الفیصلیہ' },
    { ar: 'العزيزية', en: 'Al Aziziyah', ur: 'العزیزیہ' },
    { ar: 'الشاطئ', en: 'Al Shati', ur: 'الشاطی' },
    { ar: 'أبحر', en: 'Obhur', ur: 'ابحر' },
    { ar: 'الرحاب', en: 'Al Rehab', ur: 'الرحاب' },
  ] satisfies Localized[],

  /**
   * PLACEHOLDER business claims. Leave as null until the client confirms them.
   * The "Why choose us" section only shows a claim once it has a value. Never invent these.
   */
  claims: {
    yearsExperience: null as number | null, // PLACEHOLDER e.g. 10
    warranty: null as Localized | null, // PLACEHOLDER e.g. { en: '3-month warranty on parts', ... }
    certifications: null as Localized | null, // PLACEHOLDER
    pricing: null as Localized | null, // PLACEHOLDER e.g. call-out fee wording
  },

  /**
   * PLACEHOLDER reviews: replace with real customer reviews (with permission) before launch.
   * While `placeholder: true`, each card is visibly labelled as an example on the page.
   * Never add star ratings that did not come from real customers.
   */
  reviews: [
    {
      placeholder: true,
      quote: {
        ar: 'توقف المكيف عن التبريد في الليل، واتصلت فجاء المهندس وأصلحه في نفس الزيارة.',
        en: 'Our AC stopped cooling late at night. One call and the engineer fixed it in the same visit.',
        ur: 'رات کو ہمارا اے سی ٹھنڈا کرنا بند ہو گیا۔ ایک کال کی اور انجینئر نے اسی وزٹ میں ٹھیک کر دیا۔',
      },
      author: { ar: 'عميل، حي الروضة', en: 'Customer, Al Rawdah', ur: 'گاہک، الروضہ' },
      service: 'ac',
    },
    {
      placeholder: true,
      quote: {
        ar: 'شرح لي سبب عطل الثلاجة والسعر قبل أن يبدأ، وكان العمل نظيفاً.',
        en: 'I was told what was wrong with the fridge and the price before any work started. Clean, careful work.',
        ur: 'کام شروع کرنے سے پہلے فریج کی خرابی اور قیمت سمجھا دی۔ صاف ستھرا کام۔',
      },
      author: { ar: 'عميل، حي الصفا', en: 'Customer, Al Safa', ur: 'گاہک، الصفا' },
      service: 'fridge',
    },
    {
      placeholder: true,
      quote: {
        ar: 'الغسالة كانت لا تصرف الماء، والآن تعمل كأنها جديدة.',
        en: 'The washing machine would not drain. Now it runs like new.',
        ur: 'واشنگ مشین پانی نہیں نکال رہی تھی، اب بالکل نئی جیسی چل رہی ہے۔',
      },
      author: { ar: 'عميل، حي السلامة', en: 'Customer, Al Salamah', ur: 'گاہک، السلامہ' },
      service: 'washer',
    },
  ],
} as const

export type ServiceId = (typeof site.services)[number]['id']

export const isRtl = (l: Locale) => rtlLocales.includes(l)

/** Absolute URL for a locale page, e.g. https://…/almadina/ar/ */
export const localeUrl = (l: Locale) => `${site.url}/${l}/`

/** wa.me link with a prefilled message */
export const whatsappLink = (message: string) => `${site.whatsapp.url}?text=${encodeURIComponent(message)}`
