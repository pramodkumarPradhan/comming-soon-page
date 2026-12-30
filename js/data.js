/* ==========================================================================
   RAMGOLD — Strength & Recovery Club
   Centralized Editable Content Store (window.GYM_DATA)
   ========================================================================== */

window.GYM_DATA = {
  brand: {
    name: "RAMGOLD FITNESS",
    subtitle: "Strength & Recovery Club",
    locationShort: "Bagbrundaban · Gopalgaon, Balasore",
    address: "The Biswal, Infront of Old Stadium, Bagbrundaban, Balasore - 756001 (Odisha)",
    phone: "+91 99373 48262 / 95563 28262",
    whatsapp: "919937348262",
    email: "concierge@ramgoldgym.com",
    instagram: "@ramgold_fitness",
    instagramUrl: "https://www.instagram.com/ramgold_fitness?jplx=Z2RnaWs5eTdlbmt2",
    established: "EST. 2026 · 15,000 SQ FT"
  },

  navLinks: [
    { label: "Stations", href: "#hero" },
    { label: "Plans & Services", href: "#builder" },
    { label: "Price Table", href: "#floor" },
    { label: "10 Zones", href: "#zones" },
    { label: "Smart Kiosk", href: "#smart-kiosk" },
    { label: "Programs", href: "#programs" },
    { label: "The Book", href: "#book" },
    { label: "Inquiry", href: "#booking" }
  ],

  // Keyed by Date.prototype.getDay() (0 = Sunday .. 6 = Saturday)
  hours: {
    0: { open: "05:30", close: "12:00", label: "Sun: 05:30 – 12:00" },
    1: { open: "05:30", close: "23:00", label: "Mon: 05:30 – 23:00" },
    2: { open: "05:30", close: "23:00", label: "Tue: 05:30 – 23:00" },
    3: { open: "05:30", close: "23:00", label: "Wed: 05:30 – 23:00" },
    4: { open: "05:30", close: "23:00", label: "Thu: 05:30 – 23:00" },
    5: { open: "05:30", close: "23:00", label: "Fri: 05:30 – 23:00" },
    6: { open: "05:30", close: "23:00", label: "Sat: 05:30 – 23:00" }
  },

  hero: {
    eyebrow: "BALASORE · BIOMETRIC ENTRY · SMART KIOSK · OPEN 7 DAYS",
    headline: "STRENGTH BUILT IN IRON. RESTORED IN COLD.",
    subcopy: "Drag the training ring or tap any station to inspect lifting bays, Zumba studio, biometric entry, cafeteria & recovery.",
    props: [
      "assets/props/prop-chalk.png",
      "assets/props/prop-strap.png",
      "assets/props/prop-shaker.png",
      "assets/props/prop-timer.png"
    ],
    stations: [
      {
        id: "barbell",
        name: "Olympic Barbell",
        category: "Strength Floor",
        metric: "20 kg · IPF Spec",
        sm: "assets/stations/barbell-sm.png",
        lg: "assets/stations/barbell-lg.png",
        desc: "Competition-calibrated steel shafts with volcanic knurling and color-coded bumper plates across 8 dedicated lifting platforms.",
        specs: ["28.5 mm Steel Shaft", "Calibrated 25–1.25 kg", "Zero-Bounce Platforms"]
      },
      {
        id: "leg-workout",
        name: "Leg Workout",
        category: "Lower Body Power",
        metric: "Squat · Press · Hack",
        sm: "assets/stations/leg-workout-sm.png",
        lg: "assets/stations/leg-workout-lg.png",
        desc: "Heavy barbell back squats, 45° plate-loaded leg press, pendulum & hack squats built for deep quad sweep, hamstring power, and bulletproof knees.",
        specs: ["8 Heavy Squat Racks", "45° Plate Leg Press", "Hack & Calf Machines"]
      },
      {
        id: "sled",
        name: "Weighted Turf Sled",
        category: "Turf Track",
        metric: "25m Sprint Lane",
        sm: "assets/stations/sled-sm.png",
        lg: "assets/stations/sled-lg.png",
        desc: "Dual-post push & harness pull prowler sleds running on low-friction shock-absorbent sprint turf for knee-friendly lower-body power.",
        specs: ["25m Indoor Turf", "High & Low Posts", "Harness Pull Ready"]
      },
      {
        id: "assault-bike",
        name: "Assault AirBike",
        category: "Conditioning Bay",
        metric: "Unlimited Watts",
        sm: "assets/stations/assault-bike-sm.png",
        lg: "assets/stations/assault-bike-lg.png",
        desc: "27-inch steel fan resistance that scales exponentially with your cadence—built for brutal 20-second sprints and lactate threshold intervals.",
        specs: ["Dual-Action Arms", "Instant Interval Timer", "Zero Motor Drag"]
      },
      {
        id: "zumba",
        name: "Zumba Dance Studio",
        category: "Zumba & Rhythm",
        metric: "600+ kcal · Live Beats",
        sm: "assets/stations/zumba-sm.png",
        lg: "assets/stations/zumba-lg.png",
        desc: "High-energy mirrored Zumba studio powered by Bollywood & Latin choreography—torch 600+ kcal per session with concert sound.",
        specs: ["Sprung Floor", "Concert Audio", "AM & PM Batches"]
      },
      {
        id: "ropes",
        name: "Heavy Battle Ropes",
        category: "Metabolic Engine",
        metric: "15m · 50 mm",
        sm: "assets/stations/ropes-sm.png",
        lg: "assets/stations/ropes-lg.png",
        desc: "High-density braided poly-dacron ropes anchored to floor steel plates for alternating wave finishers, slams, and grip endurance.",
        specs: ["50 mm Thick Braid", "Heat-Shrink Grips", "Floor Anchor Mount"]
      },
      {
        id: "sauna",
        name: "Infrared Sauna",
        category: "Recovery Suite",
        metric: "85°C Full-Spectrum",
        sm: "assets/stations/sauna-sm.png",
        lg: "assets/stations/sauna-lg.png",
        desc: "Red-cedar cabin fitted with volcanic basalt heaters and deep-tissue infrared panels to flush soreness and boost growth-hormone recovery.",
        specs: ["Western Red Cedar", "Volcanic Basalt Rock", "Guided 15-Min Cycles"]
      },
      {
        id: "plunge",
        name: "Ice Bath",
        category: "Contrast Therapy",
        metric: "4°C – 8°C Chilled",
        sm: "assets/stations/plunge-sm.png",
        lg: "assets/stations/plunge-lg.png",
        desc: "Ozone-filtered cedar & stainless ice bath tubs held at a crisp 4°C to tame systemic inflammation, sharpen dopamine, and reset the CNS.",
        specs: ["Dual Chiller Units", "UV + Ozone Filtered", "Breathwork Timer"]
      }
    ]
  },

  builder: {
    eyebrow: "MEMBERSHIP PLANS · BALASORE",
    title: "CHOOSE YOUR MEMBERSHIP PLAN",
    subtitle: "Tap + to add Monthly, Quarterly, Half Yearly, or Annual plans onto your pass—One-Time Admission is FREE on Annual.",
    categories: ["Memberships"],
    items: [
      { id: "mem-monthly", category: "Memberships", name: "Monthly Plan (1 Month)", meta: "One-Time Adm ₹4,000 · 1× Sauna, Steam & Jacuzzi/mo (No Ice Bath)", price: 1800, img: "assets/builder/squat-sm.png", tag: "Monthly" },
      { id: "mem-quarterly", category: "Memberships", name: "Quarterly Plan (3 Months)", meta: "One-Time Adm ₹3,000 (Save ₹1,600) · 1× Sauna, Steam, Jacuzzi & Ice Bath/mo", price: 4800, img: "assets/builder/bench-sm.png", tag: "3 Months" },
      { id: "mem-halfyearly", category: "Memberships", name: "Half Yearly (6 Months)", meta: "One-Time Adm ₹2,000 (Save ₹3,800) · 1× Sauna, Steam, Jacuzzi & Ice Bath/mo", price: 9000, img: "assets/builder/deadlift-sm.png", tag: "6 Months" },
      { id: "mem-annual", category: "Memberships", name: "Annual Plan (12 Months)", meta: "₹1,500/mo effective · Save ₹7,600 total · 1× Sauna, Steam, Jacuzzi & Ice Bath/mo", price: 18000, img: "assets/builder/hypertrophy-sm.png", tag: "ADMISSION FREE" }
    ]
  },

  floorSection: {
    eyebrow: "THE TRAINING FLOOR",
    headline: "Heavy iron, clean form, real recovery",
    ctaLabel: "See the programs",
    video: {
      desktop: "assets/video/floor-banner.webm",
      mobile: "assets/video/floor-banner-mobile.webm",
      poster: "assets/video/floor-banner.webp"
    },
    combos: [
      {
        id: "combo-monthly",
        tag: "Monthly · 1 Month",
        title: "Monthly Plan + Admission",
        desc: "Full floor, Zumba & Posing Room access. 1× Sauna & 1× Steam & 1× Jacuzzi per month (No Ice Bath). One-time Admission ₹4,000.",
        rating: "4.9",
        reviews: "₹4,000 One-Time Adm.",
        oldPrice: "Adm ₹4,000",
        price: "₹1,800",
        period: "/ month",
        saving: "1× Sauna, Steam & Jacuzzi",
        image: "assets/photos/prog-power.jpg"
      },
      {
        id: "combo-quarterly",
        tag: "Quarterly · 3 Months",
        title: "Quarterly + 1× Ice Bath/mo",
        desc: "Effective ₹1,600/mo with ₹1,000 off one-time admission (₹3,000). Includes 1× Sauna & 1× Steam & 1× Jacuzzi & 1× Ice Bath per month.",
        rating: "4.9",
        reviews: "₹1,600 / mo effective",
        oldPrice: "₹5,400",
        price: "₹4,800",
        period: "/ 3 months",
        saving: "Save ₹1,600",
        image: "assets/photos/zone-conditioning.jpg"
      },
      {
        id: "combo-halfyearly",
        tag: "Half Yearly · 6 Months",
        title: "Half Yearly · Save ₹3,800",
        desc: "Effective ₹1,500/mo with ₹2,000 off one-time admission (₹2,000). Includes 1× Sauna & 1× Steam & 1× Jacuzzi & 1× Ice Bath per month.",
        rating: "5.0",
        reviews: "₹1,500 / mo effective",
        oldPrice: "₹10,800",
        price: "₹9,000",
        period: "/ 6 months",
        saving: "Save ₹3,800",
        image: "assets/photos/prog-hypertrophy.jpg"
      },
      {
        id: "combo-annual",
        tag: "Best Value · FREE Admission",
        title: "Annual · ₹0 Admission",
        desc: "Effective ₹1,500/mo with Admission completely FREE (save ₹4,000). Includes 1× Sauna & 1× Steam & 1× Jacuzzi & 1× Ice Bath per month.",
        rating: "5.0",
        reviews: "Once-in-a-lifetime FREE",
        oldPrice: "₹21,600",
        price: "₹18,000",
        period: "/ 12 months",
        saving: "Save ₹7,600",
        image: "assets/photos/zone-lifting.jpg"
      }
    ],
    membershipTable: {
      eyebrow: "OFFICIAL MEMBERSHIP & RECOVERY PRICE LIST",
      title: "TRANSPARENT PLANS & TOTAL SAVINGS",
      note: "Admission is a One-Time Payment (Once in a Lifetime) · Desk: 9937348262 / 9556328262",
      rows: [
        {
          plan: "Monthly",
          duration: "1 Month",
          planFee: "₹1,800/-",
          admission: "₹4,000/-",
          admissionFree: false,
          effective: "₹1,800/-",
          monthlySave: "Standard",
          admissionSave: "—",
          totalSave: "Base Plan",
          recovery: "1× Sauna & 1× Steam & 1× Jacuzzi per month (No Ice Bath)"
        },
        {
          plan: "Quarterly",
          duration: "3 Months",
          planFee: "₹4,800/-",
          admission: "₹3,000/-",
          admissionFree: false,
          effective: "₹1,600/-",
          monthlySave: "₹200/-",
          admissionSave: "₹1,000/-",
          totalSave: "₹1,600/-",
          recovery: "1× Sauna & 1× Steam & 1× Jacuzzi & 1× Ice Bath per month"
        },
        {
          plan: "Half Yearly",
          duration: "6 Months",
          planFee: "₹9,000/-",
          admission: "₹2,000/-",
          admissionFree: false,
          effective: "₹1,500/-",
          monthlySave: "₹300/-",
          admissionSave: "₹2,000/-",
          totalSave: "₹3,800/-",
          recovery: "1× Sauna & 1× Steam & 1× Jacuzzi & 1× Ice Bath per month"
        },
        {
          plan: "Annual",
          duration: "12 Months",
          planFee: "₹18,000/-",
          admission: "FREE",
          admissionFree: true,
          effective: "₹1,500/-",
          monthlySave: "₹300/-",
          admissionSave: "₹4,000/-",
          totalSave: "₹7,600/-",
          recovery: "1× Sauna & 1× Steam & 1× Jacuzzi & 1× Ice Bath per month"
        }
      ],
      onceNote: "Admission is for One time Payment (Once in a Life time)",
      savingsTitle: "HOW MUCH YOU SAVE?",
      recoveryTitle: "RECOVERY SERVICES",
      recoveryCards: [
        { badge: "12", name: "Annual (Yearly) Membership", detail: "1× Sauna & 1× Steam & 1× Jacuzzi & 1× Ice Bath per month" },
        { badge: "6", name: "Half Yearly Membership", detail: "1× Sauna & 1× Steam & 1× Jacuzzi & 1× Ice Bath per month" },
        { badge: "3", name: "Quarterly Membership", detail: "1× Sauna & 1× Steam & 1× Jacuzzi & 1× Ice Bath per month" },
        { badge: "1", name: "Monthly Membership", detail: "1× Sauna & 1× Steam & 1× Jacuzzi per month (No Ice Bath)" }
      ]
    }
  },

  barbellLab: {
    eyebrow: "IPF CALIBRATED IRON",
    title: "LOAD THE BAR",
    subtitle: "Stack calibrated pairs onto a 20 kg IPF steel shaft. Tap any plate on the bar to strip a pair.",
    barKg: 20,
    maxPairs: 6,
    plates: [
      { kg: 50, color: "#FF7A18", edge: "#A64400", height: 186, text: "#171110" },
      { kg: 40, color: "#9D4EDD", edge: "#5A189A", height: 178, text: "#FFFFFF" },
      { kg: 30, color: "#00B4D8", edge: "#006494", height: 172, text: "#FFFFFF" },
      { kg: 25, color: "#D61F2C", edge: "#8B111C", height: 164, text: "#FFFFFF" },
      { kg: 20, color: "#2D6BFF", edge: "#163F9E", height: 148, text: "#FFFFFF" },
      { kg: 15, color: "#F5C518", edge: "#A68206", height: 132, text: "#171110" },
      { kg: 10, color: "#27AE60", edge: "#176B3A", height: 114, text: "#FFFFFF" },
      { kg: 5, color: "#F6EFE2", edge: "#B8AD99", height: 94, text: "#171110" }
    ],
    presets: [
      { label: "100 kg · 2 Plates", pairs: [20, 20] },
      { label: "170 kg · Heavy", pairs: [25, 25, 25] },
      { label: "260 kg · Elite", pairs: [50, 40, 30] },
      { label: "420 kg · 50kg Club", pairs: [50, 50, 50, 50] }
    ]
  },

  zonesSection: {
    eyebrow: "INSIDE GOPALGAON · BIOMETRIC ENTRY & FLOOR SCREENS",
    title: "TRAINING AT RAMGOLD FITNESS",
    subtitle: "Smart biometric gate entry, all-need screening screens, Zumba studio, cafeteria & strength bays across 15,000 sq ft.",
    gateScreens: [
      {
        id: "gate",
        pill: "Gate Entry",
        title: "Biometric Turnstile Entry Gate",
        badge: "eSSL FACE ID + THUMB ACTIVE",
        img: "assets/photos/zone-biometric.jpg",
        tag: "LIVE eSSL TURNSTILE",
        desc: "Walk straight through our eSSL brushed-steel biometric turnstiles using 3D facial recognition or thumbprint—synced directly with your admission profile.",
        metrics: [
          { k: "Hardware", v: "eSSL Biometric Gate" },
          { k: "Scan Speed", v: "< 0.4s Face Match" },
          { k: "Sync Status", v: "Live Entry Ready" }
        ]
      },
      {
        id: "screens",
        pill: "Screen For All Needs",
        title: "All-In-One Smart Touchscreen Kiosk",
        badge: "FACE SCAN · SUBSCRIPTION CHANGE · WORKOUTS",
        img: "assets/photos/prog-floor.jpg",
        tag: "SMART KIOSK SCREEN",
        desc: "Our lobby Smart Kiosk handles everything on one touchscreen: instant Face Scan check-in, subscription upgrades/plan changes, recovery credits, and daily workout guidance ('what to do' step by step).",
        metrics: [
          { k: "Face Scan", v: "Instant 0.4s Member ID" },
          { k: "Subscription", v: "Upgrade / Switch Plans" },
          { k: "What To Do", v: "Today's Guided Workouts" }
        ],
        kioskModes: [
          {
            id: "facescan",
            label: "Face Scan Check-In",
            hudStatus: "FACE SCAN · VERIFIED",
            note: "Top HD kiosk camera matches your face in < 0.4s & logs attendance automatically.",
            metrics: [
              { k: "Biometric Match", v: "99.8% Face ID Lock" },
              { k: "Member Status", v: "Active · All Zones" },
              { k: "Recovery Left", v: "1× Sauna, Steam, Jacuzzi & Ice Bath" }
            ]
          },
          {
            id: "subscription",
            label: "Subscription Change",
            hudStatus: "PLAN SWITCH READY",
            note: "Switch from Monthly (₹1,800) to Quarterly (₹4,800), Half Yearly (₹9,000) or Annual (₹18,000 · FREE Adm).",
            metrics: [
              { k: "Current Plan", v: "Monthly (₹1,800/mo)" },
              { k: "Upgrade Offer", v: "Annual · ₹0 Admission" },
              { k: "Total Savings", v: "Up to ₹7,600/- Saved" }
            ]
          },
          {
            id: "workout",
            label: "Workout · What To Do",
            hudStatus: "WORKOUT GUIDE LIVE",
            note: "Displays your daily workout split, set/rep targets, Zumba batch alerts & Sauna timer.",
            metrics: [
              { k: "Today's Focus", v: "Push + Core + 15m Turf" },
              { k: "Exercise Guide", v: "Form Cues + Target KG" },
              { k: "Evening Studio", v: "Zumba Rhythm @ 19:00" }
            ]
          }
        ]
      },
      {
        id: "cafeteria",
        pill: "Cafeteria + Monster",
        title: "Club Cafeteria & Chilled Monster Bar",
        badge: "MONSTER CANS COLD IN STOCK",
        img: "assets/photos/cafe-monster.jpg",
        tag: "4°C CHILLER BAR",
        desc: "Grab chilled Pink, White & Black Monster or Predator cans pre-session, fresh espresso coffee, or 30g isolate shakes right beside the lobby.",
        metrics: [
          { k: "Energy Cans", v: "4 Monster + Predator" },
          { k: "Coffee Machine", v: "Hot & Iced Espresso" },
          { k: "Recovery Fuel", v: "30g Whey & Bowls" }
        ]
      }
    ],
    zones: [
      { id: "z0", num: "01", name: "Biometric Entry Gate", tag: "eSSL Face + Thumb", desc: "Touchless eSSL biometric turnstile check-in linked to your admission profile & live floor screen.", img: "assets/photos/zone-biometric.jpg" },
      { id: "z1", num: "02", name: "Lifting Platform", tag: "8 IPF Racks", desc: "Competition calibrated plates, 20 kg power bars, and shock-absorbing oak inserts.", img: "assets/photos/zone-lifting.jpg" },
      { id: "z2", num: "03", name: "Zumba Studio", tag: "Dance Cardio", desc: "High-energy mirrored Zumba & group rhythm studio with sprung hardwood floor & pro audio.", img: "assets/photos/zone-zumba.jpg" },
      { id: "z3", num: "04", name: "Turf Track", tag: "25m Sprint Lane", desc: "Weighted prowler sleds, farmer walk handles, and plyometric agility markers.", img: "assets/photos/zone-turf.jpg" },
      { id: "z4", num: "05", name: "Conditioning Bay", tag: "Engine Work", desc: "Assault AirBikes, Concept2 rowers, curved treadmills, and kettlebell racks.", img: "assets/photos/zone-conditioning.jpg" },
      { id: "z5", num: "06", name: "Boxing Corner", tag: "Heavy Leather", desc: "Oxblood leather heavy bags, speed balls, and coach-guided footwork rounds.", img: "assets/photos/zone-boxing.jpg" },
      { id: "z6", num: "07", name: "Cafeteria & Monster", tag: "Monster + Coffee", desc: "Chilled Monster Energy cans, double espresso, iced coffee, 30g isolate shakes, and protein bowls.", img: "assets/photos/cafe-monster.jpg" },
      { id: "z7", num: "08", name: "Infrared Sauna", tag: "85°C Cedar", desc: "Full-spectrum infrared warmth & volcanic basalt steam for deep vascular recovery.", img: "assets/photos/zone-sauna.jpg" },
      { id: "z8", num: "09", name: "Ice Bath", tag: "4°C Contrast", desc: "Ozone-filtered chilled ice bath tubs engineered for dopamine & inflammation reset.", img: "assets/photos/zone-plunge.jpg" },
      { id: "z9", num: "10", name: "Posing Room", tag: "Downlit Mirrors", desc: "Dramatic overhead spot downlighting & frameless wall-to-wall mirrors for bodybuilding & physique checks.", img: "assets/photos/zone-posing.jpg" }
    ]
  },

  programsSection: {
    eyebrow: "SIGNATURE CURRICULUM",
    cycleWords: ["Train", "Move", "Dance"],
    staticHeadline: "STRONGER.",
    ribbonText: "BARBELL CLUB  ·  ZUMBA STUDIO  ·  POSING ROOM  ·  TURF ENGINE  ·  BIOMETRIC ENTRY  ·  CAFETERIA & MONSTER  ·  ALL-NEED SCREENING  ·  ",
    programs: [
      { num: "01", title: "Barbell Foundations", meta: "60 MIN · STRENGTH", desc: "Squat, bench, and deadlift mechanics under direct coach eyes with velocity tracking.", img: "assets/photos/prog-power.jpg" },
      { num: "02", title: "Zumba Rhythm Burn", meta: "50 MIN · DANCE CARDIO", desc: "Non-stop choreography, calorie-torching Latin & Bollywood beats, and full-body sweat.", img: "assets/photos/zone-zumba.jpg" },
      { num: "03", title: "Turf Engine 45", meta: "45 MIN · CONDITIONING", desc: "Sled pushes, AirBike intervals, and loaded carries built to raise your aerobic ceiling.", img: "assets/photos/zone-turf.jpg" },
      { num: "04", title: "Hypertrophy Architecture", meta: "55 MIN · MUSCLE", desc: "Controlled eccentric tempo and progressive mechanical tension across upper/lower splits.", img: "assets/photos/prog-hypertrophy.jpg" },
      { num: "05", title: "Lower Body Power", meta: "60 MIN · ATHLETIC", desc: "Pause squats, Romanian deadlifts, and single-leg stability for bulletproof knees.", img: "assets/photos/prog-squat.jpg" },
      { num: "06", title: "Combat Conditioning", meta: "50 MIN · BOXING", desc: "Technical heavy-bag combinations paired with battle-rope and core rounds.", img: "assets/photos/zone-boxing.jpg" },
      { num: "07", title: "Fire & Ice Contrast", meta: "40 MIN · RECOVERY", desc: "Guided 15-minute 85°C sauna cycles alternating with 3-minute 4°C ice baths.", img: "assets/photos/zone-sauna.jpg" },
      { num: "08", title: "Posing & Core Sculpt", meta: "45 MIN · PHYSIQUE", desc: "Guided physique posing practice, vacuum core drills, and abdominal sculpting inside the downlit Posing Room.", img: "assets/photos/zone-posing.jpg" }
    ]
  },

  offers: [
    {
      badge: "BEST VALUE · SAVE ₹7,600",
      title: "Annual Membership · FREE Admission",
      copy: "Pay ₹18,000 for 12 months (₹1,500/mo effective) with One-Time Admission completely FREE (saves ₹4,000). Includes 1× Sauna & 1× Steam & 1× Jacuzzi & 1× Ice Bath per month.",
      priceTag: "₹18,000 / year · ₹0 Adm",
      cta: "Claim Annual Plan",
      img: "assets/photos/offer-founding.jpg"
    },
    {
      badge: "HALF YEARLY · SAVE ₹3,800",
      title: "6-Month Strength & Recovery",
      copy: "Lock in ₹9,000 for 6 months (₹1,500/mo effective) + 50% off Admission (₹2,000). Includes 1× Sauna & 1× Steam & 1× Jacuzzi & 1× Ice Bath per month.",
      priceTag: "₹9,000 / 6 months",
      cta: "Select Half Yearly",
      img: "assets/photos/zone-plunge.jpg"
    },
    {
      badge: "MONTHLY OR QUARTERLY",
      title: "Start from ₹1,800 / month",
      copy: "Begin Monthly at ₹1,800/mo (1× Sauna, 1× Steam & 1× Jacuzzi/mo — No Ice Bath) or step up to Quarterly at ₹4,800 (adds 1× Ice Bath/mo, saves ₹1,600).",
      priceTag: "₹1,800 / mo · ₹4,800 / 3 mo",
      cta: "Enroll at Desk",
      img: "assets/photos/zone-conditioning.jpg"
    }
  ],

  book: {
    eyebrow: "CLUB MANUAL · VOL. I",
    title: "THE PROGRAM BOOK",
    coverTitle: "RAMGOLD FITNESS",
    coverSub: "Strength & Recovery Manual · Balasore",
    chapters: [
      {
        num: "01",
        short: "01 · Iron Floor",
        title: "Calibrated Iron & Weekly Splits",
        kicker: "CHAPTER 01 · STRENGTH TRAINING GUIDE",
        body: "Start with compound barbell lifts on 8 IPF-spec oak lifting platforms before finishing on isolated hypertrophy machines and dumbbells up to 60 kg.",
        highlights: [
          "Recommended Splits: 3-Day Full Body, 4-Day Upper/Lower, or Push-Pull-Legs",
          "Gear: Volcanic-knurl 20 kg Olympic bars, zero-bounce decks & calibrated plates",
          "On-Floor Coaches: Form checks & beginner barbell onboarding included"
        ],
        tipLeft: "Best For: Strength & Muscle",
        tipRight: "05:30 – 23:00 (Mon–Sat)",
        statLabel: "8 IPF Platforms",
        statValue: "Dumbbells to 60 kg",
        img: "assets/photos/zone-lifting.jpg"
      },
      {
        num: "02",
        short: "02 · Turf & Engine",
        title: "25m Turf, Conditioning & Boxing",
        kicker: "CHAPTER 02 · FAT LOSS & STAMINA",
        body: "Pair heavy lifting with joint-friendly prowler sled drives, Assault AirBike sprints, and technical heavy-bag boxing rounds to build real athletic engine power.",
        highlights: [
          "25m Sprint Lane: Push/pull sleds, farmer walk carries & agility drills",
          "Conditioning Bay: 20-sec all-out Assault AirBike & heavy battle-rope intervals",
          "Boxing Corner: Leather heavy bags & coach-guided conditioning combos"
        ],
        tipLeft: "Avg Burn: 500–750 kcal",
        tipRight: "Low Joint Impact",
        statLabel: "25m Turf Lane",
        statValue: "Sleds · Bikes · Boxing",
        img: "assets/photos/zone-turf.jpg"
      },
      {
        num: "03",
        short: "03 · Contrast Suite",
        title: "Infrared Sauna & 4°C Ice Bath",
        kicker: "CHAPTER 03 · RECOVERY PROTOCOL",
        body: "Flush lactic soreness, deepen sleep, and reset your nervous system with guided hot-to-cold thermal contrast right inside the club.",
        highlights: [
          "Step 1 (Heat): 12–15 min inside the 85°C Western Red-Cedar Sauna / Steam / Jacuzzi",
          "Step 2 (Cold): 2–3 min controlled breathwork plunge in the 4°C Ice Bath",
          "Monthly Credits: 1× Sauna, 1× Steam & 1× Jacuzzi/mo (+ 1× Ice Bath on 3/6/12-Mo Plans)"
        ],
        tipLeft: "Heat: 85°C Full-Spectrum",
        tipRight: "Cold: 4°C Ozone Chilled",
        statLabel: "Thermal Contrast",
        statValue: "Included in Plans",
        img: "assets/photos/zone-sauna.jpg"
      },
      {
        num: "04",
        short: "04 · Smart Screen",
        title: "Biometric Entry & Smart Kiosk",
        kicker: "CHAPTER 04 · TOUCHSCREEN FLOOR SYSTEM",
        body: "Zero membership cards needed—walk straight through the eSSL Face-ID turnstile and manage workouts or plan upgrades from our lobby touchscreen kiosk.",
        highlights: [
          "eSSL Turnstile Gate: Instant <0.4s Face ID & thumbprint entry check-in",
          "Subscription Self-Serve: Switch or upgrade Monthly → Quarterly / Annual live",
          "Workout Guide: Check today's split, exercise form cues & batch alerts"
        ],
        tipLeft: "Scan Speed: < 0.4s",
        tipRight: "All-In-One Kiosk",
        statLabel: "Smart Access",
        statValue: "Face · Plans · Workouts",
        img: "assets/photos/prog-floor.jpg"
      },
      {
        num: "05",
        short: "05 · Zumba & Café",
        title: "Zumba Studio, Posing & Monster Bar",
        kicker: "CHAPTER 05 · ENERGY, PHYSIQUE & FUEL",
        body: "Dance off 600+ calories in our mirrored Zumba studio, check conditioning under downlit Posing Room mirrors, and refuel at our chilled Monster & Coffee bar.",
        highlights: [
          "Zumba Studio (7:00 PM): High-energy Bollywood & Latin rhythm cardio",
          "Posing Room: Sculpting downlights & full-wall mirrors for physique checks",
          "Cafeteria Bar: Chilled Pink/White/Black Monster, Predator, Coffee & 30g Whey"
        ],
        tipLeft: "Zumba: 600+ kcal/class",
        tipRight: "Cooler Chilled @ 4°C",
        statLabel: "Studio + Lounge",
        statValue: "Monster & Coffee Bar",
        img: "assets/photos/zone-zumba.jpg"
      },
      {
        num: "06",
        short: "06 · Price List",
        title: "Plans, Savings & Lifetime Admission",
        kicker: "CHAPTER 06 · TRANSPARENT MEMBERSHIP GUIDE",
        body: "Pick Monthly or lock in huge savings with Quarterly, Half Yearly, or Annual—every admission is a One-Time Once-in-a-Lifetime fee (100% FREE on Annual).",
        highlights: [
          "Monthly ₹1,800 (Adm ₹4,000) · Quarterly ₹4,800 (Adm ₹3,000 · Save ₹1,600)",
          "Half Yearly ₹9,000 (Adm ₹2,000 · Save ₹3,800) · Annual ₹18,000 (FREE Adm!)",
          "Club Desk: +91 99373 48262 / 95563 28262 · The Biswal, Bagbrundaban"
        ],
        tipLeft: "Annual Savings: ₹7,600",
        tipRight: "One-Time Lifetime Adm.",
        statLabel: "Best Value",
        statValue: "₹1,500/mo · ₹0 Adm",
        img: "assets/photos/prog-hypertrophy.jpg"
      }
    ]
  },

  wipeSection: {
    eyebrow: "REAL TRANSFORMATION",
    marqueeText: "Day 01 (130 kg) → Now (75 kg) · Ramgold Fitness · ",
    leftLabel: "Day 01 · 130 kg",
    rightLabel: "Now · 75 kg",
    leftVideo: {
      desktop: "assets/video/transform-before.webm",
      mobile: "assets/video/transform-before-mobile.webm",
      poster: "assets/video/transform-before.webp"
    },
    rightVideo: {
      desktop: "assets/video/transform-after.webm",
      mobile: "assets/video/transform-after-mobile.webm",
      poster: "assets/video/transform-after.webp"
    },
    floorplanZones: [
      { id: "fp-strength", name: "Biometric Gate & Strength", level: "Level 01 · Entry + Iron Bay", metric: "Biometric Turnstile · 8 IPF Racks", desc: "Face/thumb biometric entry gate, digital floor screens, 8 racks & dumbbell wall up to 60 kg." },
      { id: "fp-turf", name: "Turf Track & Zumba Studio", level: "Level 01 · East Studio Wing", metric: "25m Sprint Turf · Zumba Studio", desc: "High-energy Zumba dance floor beside the 25m sprint lane, sleds, AirBikes & heavy bags." },
      { id: "fp-recovery", name: "Posing Room, Screen & Thermal", level: "Level 02 · Physique + Sauna", metric: "Posing Room · All-Need Screen · 85°C", desc: "Downlit bodybuilding posing studio, InBody & mobility screening desk, cedar sauna, and twin ice bath tubs." },
      { id: "fp-rooftop", name: "Cafeteria & Monster Lounge", level: "Level 02 · Fuel + Coffee Bar", metric: "Monster Energy · Coffee Machine", desc: "Club cafeteria with chilled Pink, White, Black Monster & Predator cans, coffee machine & 30g isolate shakes." }
    ]
  },

  eveningSessions: {
    eyebrow: "WEEKLY RITUALS",
    title: "EVERY NIGHT HAS A SESSION",
    subtitle: "Hover or tap a card to inspect tonight's 7:00 PM crew protocol.",
    sessions: [
      {
        day: "MON",
        fullDay: "Monday · 19:00",
        title: "Heavy Squat & Sled",
        category: "Strength · 60 min",
        value: "Coach Vikram · 12 spots",
        desc: "Back-squat wave loading followed by 6×25m heavy turf prowler pushes to wake up the week.",
        img: "assets/photos/prog-squat.jpg"
      },
      {
        day: "TUE",
        fullDay: "Tuesday · 19:00",
        title: "Combat & AirBike",
        category: "Conditioning · 50 min",
        value: "Coach Kabir · 14 spots",
        desc: "Five 3-minute heavy bag boxing rounds paired with all-out 20-second Assault AirBike sprints.",
        img: "assets/photos/zone-boxing.jpg"
      },
      {
        day: "WED",
        fullDay: "Wednesday · 19:00",
        title: "Midweek Contrast Reset",
        category: "Mobility + Ice Bath · 45 min",
        value: "Coach Ananya · 10 spots",
        desc: "Guided thoracic & hip flow in the Mobility Loft followed by two sauna-to-4°C ice bath contrast rounds.",
        img: "assets/photos/zone-plunge.jpg"
      },
      {
        day: "THU",
        fullDay: "Thursday · 19:00",
        title: "Zumba Rhythm & Burn",
        category: "Zumba Studio · 50 min",
        value: "Dance Cardio · All Levels",
        desc: "High-energy choreography on the sprung studio floor followed by chilled Monster hydration at the Cafeteria.",
        img: "assets/photos/zone-zumba.jpg"
      },
      {
        day: "FRI",
        fullDay: "Friday · 19:00",
        title: "Friday Night Deadlifts",
        category: "Barbell Crew · 60 min",
        value: "Full Floor · Chalk & Music",
        desc: "Community deadlift night on the main oak platforms with calibrated plates and post-lift protein shakes.",
        img: "assets/photos/prog-power.jpg"
      }
    ]
  },

  cafeSection: {
    eyebrow: "CLUB CAFÉ · MONSTER BAR & COFFEE",
    title: "CAFÉ · MONSTER & ESPRESSO",
    subtitle: "Chilled Monster Energy cans, freshly pulled black coffee & cold brew, 30g whey shakes, and clean recovery bowls inside the club.",
    heroImg: "assets/photos/cafe-monster.jpg",
    badge: "COOLER CHILLED AT 4°C · ESPRESSO BAR OPEN",
    categories: ["All", "Monster Energy", "Coffee & Espresso", "Shakes & Bowls"],
    items: [
      { id: "cf-m1", category: "Monster Energy", name: "Pink Monster", meta: "350 ml Chilled Can · Berry Punch", tag: "Pink Can", price: "₹135" },
      { id: "cf-m2", category: "Monster Energy", name: "White Monster", meta: "350 ml Chilled Can · Zero Sugar Ultra", tag: "0 Sugar", price: "₹125" },
      { id: "cf-m3", category: "Monster Energy", name: "Black Monster", meta: "350 ml Chilled Can · Original Energy", tag: "Classic Black", price: "₹125" },
      { id: "cf-m4", category: "Monster Energy", name: "Predator Energy", meta: "Chilled Can · Maximum Focus Kick", tag: "Predator", price: "₹100" },
      { id: "cf-c1", category: "Coffee & Espresso", name: "Coffee Machine Espresso", meta: "Fresh Ground Roast · Pre-Lift Shot", tag: "Coffee Machine", price: "₹70" },
      { id: "cf-c2", category: "Coffee & Espresso", name: "Iced Black Americano", meta: "Double Espresso Over Ice · 0 kcal", tag: "Fat Burn", price: "₹80" },
      { id: "cf-c3", category: "Coffee & Espresso", name: "Iced Protein Latte", meta: "Cold Coffee + 15g Whey Isolate", tag: "Favorite", price: "₹140" },
      { id: "cf-s1", category: "Shakes & Bowls", name: "30g Isolate Whey Shake", meta: "Belgian Chocolate / Vanilla Post-Lift", tag: "30g Protein", price: "₹160" }
    ]
  },

  booking: {
    eyebrow: "ADMISSION INQUIRY · WHATSAPP DIRECT",
    title: "INTERESTED FOR ADMISSION",
    subtitle: "Share your details below—your inquiry opens directly on WhatsApp & saves for the club desk.",
    coverImg: "assets/photos/zone-lifting.jpg",
    plans: [
      "Monthly — ₹1,800 (One-Time Adm ₹4,000)",
      "Quarterly (3 Mo) — ₹4,800 (Adm ₹3,000 · Save ₹1,600)",
      "Half Yearly (6 Mo) — ₹9,000 (Adm ₹2,000 · Save ₹3,800)",
      "Annual (12 Mo) — ₹18,000 (FREE Admission · Save ₹7,600)",
      "Still Deciding / Visit Desk First"
    ],
    goals: [
      "All-Need Screening (Strength + Fat Loss + Mobility)",
      "Strength & Muscle Building",
      "Zumba Class & Cardio Conditioning",
      "Sauna, Cold Plunge & Recovery",
      "Cafeteria & Nutrition Plan"
    ],
    batches: [
      "Morning (05:30 AM – 09:00 AM)",
      "Midday Open Floor (09:00 AM – 04:00 PM)",
      "Evening + Zumba (05:00 PM – 08:30 PM)",
      "Late Night Floor (08:30 PM – 10:30 PM)"
    ],
    zones: [
      { id: "Biometric Gate & Strength", name: "Biometric Gate & Strength" },
      { id: "Turf Track & Zumba Studio", name: "Turf Track & Zumba Studio" },
      { id: "Screening & Recovery Suite", name: "Screening & Recovery Suite" },
      { id: "Cafeteria & Recovery Lounge", name: "Cafeteria & Recovery Lounge" }
    ]
  },

  smartKiosk: {
    eyebrow: "LOBBY TECH · IN-CLUB DEMO",
    title: "Balasore's First Smart Gym Kiosk",
    subline: "Your membership, workout and diet in one touch",
    actionCta: "See It In Action",
    videoSrc: "assets/kiosk-demo.mp4",
    posterImg: "assets/kiosk/kiosk-poster.webp",
    bgImg: "assets/kiosk/kiosk-bg.webp",
    joinCta: "Join Now",
    features: [
      {
        id: "upgrade",
        title: "Upgrade your subscription",
        desc: "Preview and switch between Monthly, Quarterly, Half Yearly, or Annual plans directly on the lobby screen.",
        img: "assets/kiosk/feat-upgrade.webp",
        sampleType: "upgrade",
        sampleTag: "Sample",
        sampleTitle: "Sample Member: Aarav S.",
        sampleLines: [
          { label: "Monthly", value: "₹1,800", active: false },
          { label: "Quarterly", value: "₹4,800", active: false },
          { label: "Annual · ₹0 Adm", value: "₹18,000", active: true }
        ]
      },
      {
        id: "days",
        title: "Check how many days are left",
        desc: "See remaining plan validity, renewal date, and thermal recovery credits in one glance.",
        img: "assets/kiosk/feat-days.webp",
        sampleType: "days",
        sampleTag: "Sample",
        sampleTitle: "68 Days Left",
        sampleSub: "Sample Validity · Annual Tier · Active"
      },
      {
        id: "workout",
        title: "Get a personalised exercise plan",
        desc: "Follow your assigned daily workout split, sets, reps, and station guidance right before you train.",
        img: "assets/kiosk/feat-workout.webp",
        sampleType: "workout",
        sampleTag: "Sample",
        sampleTitle: "Sample Day 01 · Upper Push",
        sampleExercises: [
          "Flat Barbell Press · 4 × 8",
          "Incline DB Press · 3 × 10",
          "25m Sled Finisher · 4 Rounds"
        ]
      },
      {
        id: "diet",
        title: "Get diet guidance from a personal dietitian",
        desc: "Check dietitian-prepared meal targets, protein macros, and daily hydration goals at a tap.",
        img: "assets/kiosk/feat-diet.webp",
        sampleType: "diet",
        sampleTag: "Sample",
        sampleTitle: "Sample Dietitian Target",
        sampleMacros: [
          { label: "Protein", val: "150g", pct: "84%" },
          { label: "Carbs", val: "210g", pct: "68%" },
          { label: "Fats", val: "60g", pct: "54%" }
        ]
      }
    ],
    steps: [
      { num: "01", label: "Identify yourself", detail: "Step in front of the top kiosk camera for instant member recognition." },
      { num: "02", label: "Choose a service", detail: "Tap Subscription, Days Left, Exercise Plan, or Dietitian Guidance." },
      { num: "03", label: "Done", detail: "Your plan, workout targets, or meal guidance appears immediately." }
    ]
  }
};
