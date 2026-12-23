import { 
  VolunteerProfile, 
  NGO, 
  Opportunity, 
  Application, 
  ScheduleShift, 
  Task, 
  ParticipationRecord, 
  FeedbackReview, 
  Certificate,
  ComplaintTicket
} from '../types';

export const initialVolunteerProfile: VolunteerProfile = {
  id: 'vol-delhi-101',
  name: 'Aarav Sharma',
  email: 'aarav.sharma@example.in',
  avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=250&auto=format&fit=crop&q=80',
  bio: 'Software engineer & community educator based in South Delhi. Dedicated to street children digital literacy at Yamuna Bank, winter food drives with Robin Hood Army, and Aravali native tree planting.',
  location: 'South Delhi, New Delhi',
  state: 'Delhi NCR',
  travelRadiusKm: 25,
  remotePreference: 'hybrid',
  skills: [
    'Teaching & Tutoring',
    'Python',
    'Web Development',
    'Food Distribution',
    'Event Coordination',
    'First Aid / CPR',
    'Hindi & English Fluency',
    'Graphic Design',
    'Public Speaking'
  ],
  interests: [
    'Slum Education & Youth',
    'Hunger Relief & Food Rescue',
    'Environment & Clean Air',
    'Winter Relief & Slum Support',
    'Tech for Social Good',
    'Animal Welfare & Stray Care'
  ],
  availability: {
    days: ['Saturday', 'Sunday', 'Thursday'],
    timeSlots: ['Morning', 'Afternoon'],
    hoursPerWeek: 6,
  },
  experienceLevel: 'Intermediate',
  verifiedHours: 46.5,
  completedProjectsCount: 11,
  rating: 4.96,
  reviewsCount: 18,
  certifications: [
    'Indian Red Cross Society First Aid & CPR (Delhi State Branch)',
    'Pehchaan Street School Accredited Weekend Teacher',
    'FSSAI Safe Food Donation Volunteer Certificate',
    'National Service Scheme (NSS - Delhi University Chapter)'
  ],
  phone: '+91 98101 44521',
  languages: ['Hindi (Native)', 'English (Fluent)', 'Punjabi (Conversational)'],
  badges: [
    {
      id: 'badge-delhi-1',
      title: 'Dilli Seva Ratna (Level 1)',
      icon: '🏆',
      description: 'Completed 45+ verified community service hours across Delhi NCR',
      earnedDate: '2026-10-18',
      category: 'hours'
    },
    {
      id: 'badge-delhi-2',
      title: 'Robin Hood Hunger Hero',
      icon: '🍲',
      description: 'Distributed 500+ fresh meals across Delhi night shelters & slums',
      earnedDate: '2026-09-12',
      category: 'impact'
    },
    {
      id: 'badge-delhi-3',
      title: 'Street School Coding Mentor',
      icon: '💻',
      description: 'Taught over 35 street children fundamental digital literacy & Scratch',
      earnedDate: '2026-08-25',
      category: 'skills'
    },
    {
      id: 'badge-delhi-4',
      title: 'Aravali Green Guard',
      icon: '🌲',
      description: 'Planted 60+ indigenous Peepal, Neem & Dhau saplings in Delhi Ridge',
      earnedDate: '2026-11-04',
      category: 'consistency'
    }
  ]
};

export const initialNGOs: NGO[] = [
  {
    id: 'ngo-rha',
    name: 'Robin Hood Army (Delhi NCR Chapter)',
    logo: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=150&auto=format&fit=crop&q=80',
    mission: 'A zero-funds volunteer organization that rescues surplus food from Delhi banquets, restaurants, and cloud kitchens to serve unhoused citizens at AIIMS shelters and Delhi-NCR bastis.',
    category: 'Hunger Relief & Food Rescue',
    location: 'Connaught Place & Kashmere Gate, New Delhi',
    region: 'Delhi NCR',
    verified: true,
    darpanId: 'NITI-DL/2015/008921',
    taxExemption: '80G & 12A Certified',
    contactEmail: 'delhi@robinhoodarmy.com',
    phone: '+91 98112 03450',
    website: 'https://robinhoodarmy.com',
    rating: 4.98,
    reviewsCount: 142,
    activeOpportunitiesCount: 2,
    foundedYear: 2014
  },
  {
    id: 'ngo-pehchaan',
    name: 'Pehchaan The Street School',
    logo: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=150&auto=format&fit=crop&q=80',
    mission: 'Empowering over 1,500 underprivileged street children across Delhi NCR with free weekend education, digital literacy, school bags, nutrition, and life-skills development.',
    category: 'Slum Education & Youth',
    location: 'Yamuna Bank & Anna Nagar, New Delhi',
    region: 'Delhi NCR',
    verified: true,
    darpanId: 'NITI-DL/2017/012589',
    taxExemption: '80G & 12A Certified',
    contactEmail: 'contact@pehchaanstreetschool.org',
    phone: '+91 98710 44211',
    website: 'https://pehchaanstreetschool.org',
    rating: 4.96,
    reviewsCount: 98,
    activeOpportunitiesCount: 2,
    foundedYear: 2015
  },
  {
    id: 'ngo-goonj',
    name: 'Goonj (Delhi Sarita Vihar HQ)',
    logo: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=150&auto=format&fit=crop&q=80',
    mission: 'Nationally acclaimed movement turning urban surplus clothes and household goods into powerful development resources for winter survival, schools, and dignity across India.',
    category: 'Winter Relief & Slum Support',
    location: 'Madanpur Khadar, Sarita Vihar, New Delhi',
    region: 'Delhi NCR',
    verified: true,
    darpanId: 'NITI-DL/2004/003112',
    taxExemption: '80G & 12A Certified',
    contactEmail: 'mail@goonj.org',
    phone: '+91 11 2697 2222',
    website: 'https://goonj.org',
    rating: 4.97,
    reviewsCount: 180,
    activeOpportunitiesCount: 2,
    foundedYear: 1999
  },
  {
    id: 'ngo-swechha',
    name: 'Swechha India (Delhi Green Action)',
    logo: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=150&auto=format&fit=crop&q=80',
    mission: 'Youth-led environmental non-profit campaigning for clean air, Yamuna river preservation, and massive indigenous native tree plantations across Sanjay Van and the Aravalis.',
    category: 'Environment & Clean Air',
    location: 'Hauz Khas Village & South Delhi Ridge',
    region: 'Delhi NCR',
    verified: true,
    darpanId: 'NITI-DL/2011/005521',
    taxExemption: '80G & 12A Certified',
    contactEmail: 'info@swechha.in',
    phone: '+91 11 4161 4604',
    website: 'https://swechha.in',
    rating: 4.91,
    reviewsCount: 65,
    activeOpportunitiesCount: 2,
    foundedYear: 2000
  },
  {
    id: 'ngo-friendicoes',
    name: 'Friendicoes SECA',
    logo: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=150&auto=format&fit=crop&q=80',
    mission: 'Delhi NCR’s premier animal welfare society running round-the-clock emergency ambulances, stray dog sterilizations, bird medical care, and weekend indie pet adoptions.',
    category: 'Animal Welfare & Stray Care',
    location: 'Defence Colony Flyover, New Delhi & Gurugram Sanctuary',
    region: 'Delhi NCR',
    verified: true,
    darpanId: 'NITI-DL/1979/000412',
    taxExemption: '80G & 12A Certified',
    contactEmail: 'friendicoes.india@gmail.com',
    phone: '+91 11 2432 0707',
    website: 'https://friendicoes.org',
    rating: 4.93,
    reviewsCount: 110,
    activeOpportunitiesCount: 1,
    foundedYear: 1979
  }
];

export const initialOpportunities: Opportunity[] = [
  {
    id: 'opp-delhi-1',
    ngoId: 'ngo-pehchaan',
    ngoName: 'Pehchaan The Street School',
    ngoLogo: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=150&auto=format&fit=crop&q=80',
    ngoVerified: true,
    title: 'Weekend Scratch & Python Coding Mentor for Street Children',
    description: 'Teach basic visual coding (Scratch) and interactive Python fundamentals to eager children living in Yamuna bank slums. Volunteers coach small groups of 3-4 kids in Hindi & English, guiding them to build their first digital games.',
    category: 'Slum Education & Youth',
    causes: ['Slum Education & Youth', 'Tech for Social Good'],
    location: 'Yamuna Bank, East Delhi',
    locationType: 'hybrid',
    address: 'Yamuna Ghat Open Learning Centre, Near Yamuna Bank Metro Gate 2, Delhi',
    metroStation: 'Yamuna Bank Metro (Blue Line)',
    requiredSkills: ['Teaching & Tutoring', 'Python', 'Hindi & English Fluency'],
    preferredSkills: ['Web Development', 'Public Speaking'],
    requiredExperience: 'Intermediate',
    timeCommitment: '3 hrs/week (Saturdays 10:00 AM – 01:00 PM)',
    dateRange: {
      start: '2026-11-21',
      end: '2026-12-26'
    },
    shifts: [
      {
        id: 'shift-delhi-101',
        date: '2026-11-21',
        dayOfWeek: 'Saturday',
        startTime: '10:00 AM',
        endTime: '01:00 PM',
        capacity: 10,
        enrolled: 6,
        notes: 'Yamuna Bank Learning Pod 2. Bring laptop if possible. Study materials and biscuits provided.'
      },
      {
        id: 'shift-delhi-102',
        date: '2026-11-28',
        dayOfWeek: 'Saturday',
        startTime: '10:00 AM',
        endTime: '01:00 PM',
        capacity: 10,
        enrolled: 5,
        notes: 'Interactive game building session: Maze runner using Scratch.'
      }
    ],
    spotsTotal: 12,
    spotsFilled: 7,
    urgency: 'Medium',
    impactPerk: 'Directly mentor 4 underprivileged children to achieve basic computer literacy',
    prerequisites: ['Patience and passion for teaching children', 'Conversational Hindi & English'],
    status: 'open',
    createdAt: '2026-11-10',
    bannerImage: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'opp-delhi-2',
    ngoId: 'ngo-rha',
    ngoName: 'Robin Hood Army (Delhi NCR Chapter)',
    ngoLogo: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=150&auto=format&fit=crop&q=80',
    ngoVerified: true,
    title: 'Dilli Ki Sardi: Night Shelter Food Rescue & Warm Ration Drive',
    description: 'Join the green army across Central & Old Delhi to collect fresh surplus meals and distribute hot khichdi, bananas, and dry ration kits to unhoused families near Kashmere Gate, AIIMS rain baseras (night shelters), and Seelampur.',
    category: 'Hunger Relief & Food Rescue',
    causes: ['Hunger Relief & Food Rescue', 'Winter Relief & Slum Support'],
    location: 'Connaught Place & Kashmere Gate, Delhi',
    locationType: 'in-person',
    address: 'Inner Circle CP Assembly Point (Near Rajiv Chowk Metro Gate 7), New Delhi',
    metroStation: 'Rajiv Chowk Metro (Yellow / Blue Line)',
    requiredSkills: ['Food Distribution', 'Event Coordination'],
    preferredSkills: ['First Aid / CPR', 'Hindi & English Fluency'],
    requiredExperience: 'Beginner',
    timeCommitment: '3.5 hrs (Saturday night or Sunday morning)',
    dateRange: {
      start: '2026-11-22',
      end: '2026-12-27'
    },
    shifts: [
      {
        id: 'shift-delhi-201',
        date: '2026-11-22',
        dayOfWeek: 'Sunday',
        startTime: '08:30 AM',
        endTime: '12:00 PM',
        capacity: 25,
        enrolled: 18,
        notes: 'Assembly at CP Regal building. Wear green T-shirt / comfortable shoes. Clean sanitization kits provided.'
      }
    ],
    spotsTotal: 25,
    spotsFilled: 18,
    urgency: 'Immediate Emergency',
    impactPerk: 'Distributes over 450 warm, hygienic meals to Delhi night shelter families',
    prerequisites: ['Ability to do light packaging and walking in Delhi market clusters'],
    status: 'open',
    createdAt: '2026-11-12',
    bannerImage: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'opp-delhi-3',
    ngoId: 'ngo-swechha',
    ngoName: 'Swechha India (Delhi Green Action)',
    ngoLogo: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=150&auto=format&fit=crop&q=80',
    ngoVerified: true,
    title: 'Yamuna Riverfront Bio-Cleanup & Plastic Pollution Audit',
    description: 'Help clean up the critical floodplains of the Yamuna River near Wazirabad Ghat. Volunteers will remove non-biodegradable single-use plastics, sample river water quality, and spray organic bio-enzymes to accelerate compost decomposition.',
    category: 'Environment & Clean Air',
    causes: ['Environment & Clean Air', 'Community Development'],
    location: 'Wazirabad Ghat, North Delhi',
    locationType: 'in-person',
    address: 'Wazirabad Barrage Ghat Entry, Majnu Ka Tila, Delhi',
    metroStation: 'Vidhan Sabha Metro (Yellow Line)',
    requiredSkills: ['Event Coordination'],
    preferredSkills: ['First Aid / CPR', 'Photography & Video'],
    requiredExperience: 'Beginner',
    timeCommitment: '4 hours (Sunday early morning)',
    dateRange: {
      start: '2026-11-22',
      end: '2026-11-22'
    },
    shifts: [
      {
        id: 'shift-delhi-301',
        date: '2026-11-22',
        dayOfWeek: 'Sunday',
        startTime: '07:30 AM',
        endTime: '11:30 AM',
        capacity: 30,
        enrolled: 22,
        notes: 'Protective safety gumboots, heavy-duty gloves, and tea provided on-site.'
      }
    ],
    spotsTotal: 30,
    spotsFilled: 22,
    urgency: 'High',
    impactPerk: 'Clears 400+ kg of plastic trash and restores 200m of Yamuna wetlands',
    prerequisites: ['Wear sturdy footwear you do not mind getting river mud on'],
    status: 'open',
    createdAt: '2026-11-09',
    bannerImage: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'opp-delhi-4',
    ngoId: 'ngo-goonj',
    ngoName: 'Goonj (Delhi Sarita Vihar HQ)',
    ngoLogo: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=150&auto=format&fit=crop&q=80',
    ngoVerified: true,
    title: 'Odha Do Zindagi: Winter Woolens & School Kit Assembly Drive',
    description: 'Support Goonj’s flagship winter campaign. Volunteers will inspect, sort, and assemble winter relief parcels (blankets, sweaters, woolen mufflers) and "School-in-a-Bag" stationary kits for migrant construction workers and slum clusters across NCR.',
    category: 'Winter Relief & Slum Support',
    causes: ['Winter Relief & Slum Support', 'Slum Education & Youth'],
    location: 'Sarita Vihar, South-East Delhi',
    locationType: 'in-person',
    address: 'Goonj Processing Hub, J-93 Sarita Vihar / Madanpur Khadar, New Delhi',
    metroStation: 'Sarita Vihar Metro (Violet Line)',
    requiredSkills: ['Event Coordination', 'Food Distribution'],
    preferredSkills: ['Hindi & English Fluency'],
    requiredExperience: 'Any',
    timeCommitment: '3.5 hrs (Thursday or Saturday afternoon)',
    dateRange: {
      start: '2026-11-26',
      end: '2026-12-31'
    },
    shifts: [
      {
        id: 'shift-delhi-401',
        date: '2026-11-26',
        dayOfWeek: 'Thursday',
        startTime: '01:30 PM',
        endTime: '05:00 PM',
        capacity: 20,
        enrolled: 14,
        notes: 'Warehouse Sorting Shed 3. Chai and light snacks will be served.'
      }
    ],
    spotsTotal: 20,
    spotsFilled: 14,
    urgency: 'Immediate Emergency',
    impactPerk: 'Prepares 350+ warm winter kits protecting Delhi children from severe winter chill',
    prerequisites: ['Ability to fold and pack clothing kits with care and speed'],
    status: 'open',
    createdAt: '2026-11-13',
    bannerImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'opp-delhi-5',
    ngoId: 'ngo-swechha',
    ngoName: 'Swechha India (Delhi Green Action)',
    ngoLogo: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=150&auto=format&fit=crop&q=80',
    ngoVerified: true,
    title: 'Delhi Ridge & Aravali Native Dhau Tree Plantation Drive',
    description: 'Combat severe Delhi winter smog and AQI deterioration by planting climate-hardy native saplings (Peepal, Neem, Dhau, Ronj) in degraded patches of the Southern Delhi Ridge (Sanjay Van / Asola Bhatti).',
    category: 'Environment & Clean Air',
    causes: ['Environment & Clean Air'],
    location: 'Sanjay Van / Qutub Institutional Area, New Delhi',
    locationType: 'in-person',
    address: 'Sanjay Van Gate 3, Near Qutub Minar, New Delhi',
    metroStation: 'Qutub Minar Metro (Yellow Line)',
    requiredSkills: ['Event Coordination'],
    preferredSkills: ['First Aid / CPR'],
    requiredExperience: 'Beginner',
    timeCommitment: '4 hours (Saturday morning)',
    dateRange: {
      start: '2026-11-28',
      end: '2026-12-19'
    },
    shifts: [
      {
        id: 'shift-delhi-501',
        date: '2026-11-28',
        dayOfWeek: 'Saturday',
        startTime: '08:00 AM',
        endTime: '12:00 PM',
        capacity: 35,
        enrolled: 26,
        notes: 'Forest trail meeting point. Saplings, gardening trowels, and water provided.'
      }
    ],
    spotsTotal: 35,
    spotsFilled: 26,
    urgency: 'High',
    impactPerk: 'Plants 150 indigenous trees to expand Delhi’s urban green lungs',
    prerequisites: ['Enjoys outdoor walking and forest soil planting'],
    status: 'open',
    createdAt: '2026-11-11',
    bannerImage: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'opp-delhi-6',
    ngoId: 'ngo-friendicoes',
    ngoName: 'Friendicoes SECA',
    ngoLogo: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=150&auto=format&fit=crop&q=80',
    ngoVerified: true,
    title: 'Indie Rescue Dog Socialization & Weekend Adoption Camp',
    description: 'Help our shelter vets and animal caretakers by walking, grooming, and socializing rescued Indian street puppies and special-needs dogs. Assist prospective families at our Defence Colony weekend adoption drive.',
    category: 'Animal Welfare & Stray Care',
    causes: ['Animal Welfare & Stray Care'],
    location: 'Defence Colony Flyover & Gurugram Sanctuary',
    locationType: 'in-person',
    address: 'Friendicoes Shelter, 271 & 273 Flyover Market, Defence Colony, New Delhi',
    metroStation: 'Lajpat Nagar Metro (Pink / Violet Line)',
    requiredSkills: ['Animal Care'],
    preferredSkills: ['Event Coordination', 'Hindi & English Fluency'],
    requiredExperience: 'Beginner',
    timeCommitment: '3.5 hrs (Sunday afternoon)',
    dateRange: {
      start: '2026-11-22',
      end: '2026-12-20'
    },
    shifts: [
      {
        id: 'shift-delhi-601',
        date: '2026-11-22',
        dayOfWeek: 'Sunday',
        startTime: '01:30 PM',
        endTime: '05:00 PM',
        capacity: 15,
        enrolled: 11,
        notes: 'Wear comfortable casual clothes. Dog treats and sanitizers provided.'
      }
    ],
    spotsTotal: 15,
    spotsFilled: 11,
    urgency: 'Medium',
    impactPerk: 'Prepares 30+ rescued indie stray dogs for loving home adoptions',
    prerequisites: ['Comfortable handling friendly, energetic Indian street dogs'],
    status: 'open',
    createdAt: '2026-11-08',
    bannerImage: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'opp-delhi-7',
    ngoId: 'ngo-pehchaan',
    ngoName: 'Pehchaan The Street School',
    ngoLogo: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=150&auto=format&fit=crop&q=80',
    ngoVerified: true,
    title: 'Digital Literacy Portal UI/UX & Hindi Curriculum Developer',
    description: 'Help build and translate interactive digital exercises for street children into conversational Hindi! Work 100% remotely to design student progress gamification badges and interactive quizzes for low-end tablets.',
    category: 'Tech for Social Good',
    causes: ['Slum Education & Youth', 'Tech for Social Good'],
    location: 'Remote (Delhi NCR & Pan-India)',
    locationType: 'remote',
    address: 'Fully Remote (Slack / GitHub / Google Meet)',
    requiredSkills: ['Web Development', 'Graphic Design', 'Hindi & English Fluency'],
    preferredSkills: ['Python'],
    requiredExperience: 'Intermediate',
    timeCommitment: '4 hrs/week (Flexible Schedule)',
    dateRange: {
      start: '2026-11-20',
      end: '2026-12-30'
    },
    shifts: [
      {
        id: 'shift-delhi-701',
        date: '2026-11-24',
        dayOfWeek: 'Tuesday',
        startTime: '06:00 PM',
        endTime: '07:30 PM',
        capacity: 5,
        enrolled: 3,
        notes: 'Virtual sprint sync meeting. Rest of the hours are flexible and async.'
      }
    ],
    spotsTotal: 5,
    spotsFilled: 3,
    urgency: 'Medium',
    impactPerk: 'Powers the learning software used by 1,500+ street children across NCR',
    prerequisites: ['Familiarity with React or Figma and good written Hindi'],
    status: 'open',
    createdAt: '2026-11-14',
    bannerImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'opp-delhi-8',
    ngoId: 'ngo-rha',
    ngoName: 'Robin Hood Army (Delhi NCR Chapter)',
    ngoLogo: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=150&auto=format&fit=crop&q=80',
    ngoVerified: true,
    title: 'Slum Health Camp & Senior Citizen Care Navigator',
    description: 'Assist doctors and pharmacists at our weekly weekend free health checkup in Seelampur & Okhla Phase 2 bastis. Help register senior citizens, translate health advice, and distribute multivitamins and hygiene hampers.',
    category: 'Slum Education & Youth',
    causes: ['Winter Relief & Slum Support', 'Hunger Relief & Food Rescue'],
    location: 'Seelampur & Okhla, New Delhi',
    locationType: 'in-person',
    address: 'Community Hall, Seelampur Basti, East Delhi',
    metroStation: 'Seelampur Metro (Red Line)',
    requiredSkills: ['First Aid / CPR', 'Hindi & English Fluency'],
    preferredSkills: ['Event Coordination', 'Food Distribution'],
    requiredExperience: 'Intermediate',
    timeCommitment: '4.5 hours (Saturday afternoon)',
    dateRange: {
      start: '2026-11-28',
      end: '2026-11-28'
    },
    shifts: [
      {
        id: 'shift-delhi-801',
        date: '2026-11-28',
        dayOfWeek: 'Saturday',
        startTime: '11:00 AM',
        endTime: '03:30 PM',
        capacity: 12,
        enrolled: 7,
        notes: 'Gloves, sanitizer, and doctor-approved patient logbooks provided.'
      }
    ],
    spotsTotal: 12,
    spotsFilled: 7,
    urgency: 'High',
    impactPerk: 'Ensures free health check-ins and hygiene medicines for 120+ elderly residents',
    prerequisites: ['Empathetic communicator with conversational Hindi'],
    status: 'open',
    createdAt: '2026-11-12',
    bannerImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80'
  }
];

export const initialScheduleShifts: ScheduleShift[] = [
  {
    id: 'sched-delhi-1',
    opportunityId: 'opp-delhi-1',
    opportunityTitle: 'Weekend Scratch & Python Coding Mentor for Street Children',
    ngoName: 'Pehchaan The Street School',
    ngoLogo: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=150&auto=format&fit=crop&q=80',
    date: '2026-11-21',
    dayOfWeek: 'Saturday',
    startTime: '10:00 AM',
    endTime: '01:00 PM',
    location: 'Yamuna Ghat Learning Centre (Near Yamuna Bank Metro Gate 2), Delhi',
    locationType: 'hybrid',
    status: 'upcoming',
    supervisorNotes: 'Meeting point at Yamuna Bank Metro station Gate 2 at 09:45 AM.'
  },
  {
    id: 'sched-delhi-2',
    opportunityId: 'opp-delhi-2',
    opportunityTitle: 'Dilli Ki Sardi: Night Shelter Food Rescue & Warm Ration Drive',
    ngoName: 'Robin Hood Army (Delhi NCR Chapter)',
    ngoLogo: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=150&auto=format&fit=crop&q=80',
    date: '2026-11-22',
    dayOfWeek: 'Sunday',
    startTime: '08:30 AM',
    endTime: '12:00 PM',
    location: 'Inner Circle CP Assembly Point (Rajiv Chowk Metro Gate 7), New Delhi',
    locationType: 'in-person',
    status: 'upcoming',
    supervisorNotes: 'Assemble at CP Regal building. Bring your water bottle.'
  },
  {
    id: 'sched-delhi-3',
    opportunityId: 'opp-delhi-4',
    opportunityTitle: 'Odha Do Zindagi: Winter Woolens & School Kit Assembly Drive',
    ngoName: 'Goonj (Delhi Sarita Vihar HQ)',
    ngoLogo: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=150&auto=format&fit=crop&q=80',
    date: '2026-11-14',
    dayOfWeek: 'Saturday',
    startTime: '01:30 PM',
    endTime: '05:00 PM',
    location: 'Goonj Processing Hub, Madanpur Khadar, Sarita Vihar, Delhi',
    locationType: 'in-person',
    status: 'completed',
    checkInTime: '01:25 PM',
    checkOutTime: '05:05 PM',
    loggedHours: 3.5,
    supervisorNotes: 'Aarav packed 85 warm blanket sets for trans-Yamuna homeless shelters!'
  }
];

export const initialTasks: Task[] = [
  {
    id: 'task-delhi-1',
    opportunityId: 'opp-delhi-1',
    opportunityTitle: 'Weekend Scratch & Python Coding Mentor',
    title: 'Prepare Hindi vocabulary flashcards for coding loops',
    description: 'Design 5 simple bilingual flashcards explaining "For Loop" and "Conditionals" using relatable cricket score examples.',
    assignedToVolunteerId: 'vol-delhi-101',
    assignedToVolunteerName: 'Aarav Sharma',
    assignedToVolunteerAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=250&auto=format&fit=crop&q=80',
    status: 'in-progress',
    priority: 'high',
    dueDate: '2026-11-20',
    commentsCount: 3
  },
  {
    id: 'task-delhi-2',
    opportunityId: 'opp-delhi-2',
    opportunityTitle: 'Dilli Ki Sardi: Night Shelter Food Rescue',
    title: 'Coordinate morning food collection van route in South Delhi',
    description: 'Confirm pickup of 180 surplus chapatis & dal containers from 2 banquet partners in Okhla.',
    assignedToVolunteerId: 'vol-delhi-101',
    assignedToVolunteerName: 'Aarav Sharma',
    assignedToVolunteerAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=250&auto=format&fit=crop&q=80',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-11-21',
    commentsCount: 2
  },
  {
    id: 'task-delhi-3',
    opportunityId: 'opp-delhi-3',
    opportunityTitle: 'Yamuna Riverfront Bio-Cleanup',
    title: 'Inspect protective safety gloves & sorting bins at Wazirabad',
    description: 'Verify 40 pairs of puncture-resistant gloves and compostable gunny sacks are ready at the river bank depot.',
    assignedToVolunteerId: 'vol-delhi-102',
    assignedToVolunteerName: 'Rohan Mehra',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-11-21',
    commentsCount: 0
  },
  {
    id: 'task-delhi-4',
    opportunityId: 'opp-delhi-7',
    opportunityTitle: 'Digital Literacy Portal UI/UX',
    title: 'Figma wireframes for Hindi reward certificates',
    description: 'Design 4 digital completion badges with Devanagari text ("शाबाश!", "कोड मास्टर") for street kids.',
    assignedToVolunteerId: 'vol-delhi-101',
    assignedToVolunteerName: 'Aarav Sharma',
    assignedToVolunteerAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=250&auto=format&fit=crop&q=80',
    status: 'review',
    priority: 'low',
    dueDate: '2026-11-25',
    commentsCount: 4
  },
  {
    id: 'task-delhi-5',
    opportunityId: 'opp-delhi-4',
    opportunityTitle: 'Goonj Odha Do Zindagi',
    title: 'Audit woolens count for Madanpur Khadar migrant camp',
    description: 'Count and label 120 sorted sweaters by age group (4-8 yrs and 9-14 yrs).',
    assignedToVolunteerId: 'vol-delhi-103',
    assignedToVolunteerName: 'Simran Kaur',
    status: 'done',
    priority: 'high',
    dueDate: '2026-11-14',
    commentsCount: 2
  }
];

export const initialParticipationHistory: ParticipationRecord[] = [
  {
    id: 'hist-delhi-1',
    opportunityId: 'opp-delhi-4',
    opportunityTitle: 'Odha Do Zindagi: Winter Woolens & School Kit Assembly Drive',
    ngoName: 'Goonj (Delhi Sarita Vihar HQ)',
    ngoCategory: 'Winter Relief & Slum Support',
    completedDate: '2026-11-14',
    hoursLogged: 3.5,
    status: 'verified',
    role: 'Relief Kit Assembly Coordinator',
    impactMetric: 'Packed 85 thermal winter blanket sets for trans-Yamuna homeless night shelters',
    supervisorName: 'Anshu Gupta (Office of Founder & Director)',
    certificateId: 'cert-goonj-2026-091'
  },
  {
    id: 'hist-delhi-2',
    opportunityId: 'opp-delhi-1',
    opportunityTitle: 'Yamuna Bank Street Children Elementary Coding Workshop',
    ngoName: 'Pehchaan The Street School',
    ngoCategory: 'Slum Education & Youth',
    completedDate: '2026-11-07',
    hoursLogged: 4.0,
    status: 'verified',
    role: 'Lead Breakout Mentor',
    impactMetric: 'Taught 14 street children how to build animated Diwali greeting cards in Scratch',
    supervisorName: 'Akash Tandon (Founder & Lead Coordinator)',
    certificateId: 'cert-pehchaan-2026-14'
  },
  {
    id: 'hist-delhi-3',
    opportunityId: 'opp-delhi-3',
    opportunityTitle: 'Yamuna Floodplain Bio-Enzyme Spray & Wetland Restoration',
    ngoName: 'Swechha India (Delhi Green Action)',
    ngoCategory: 'Environment & Clean Air',
    completedDate: '2026-10-25',
    hoursLogged: 4.5,
    status: 'verified',
    role: 'Riverbed Field Volunteer',
    impactMetric: 'Helped clear 180 kg of multi-layered plastic waste from Majnu Ka Tila ghat',
    supervisorName: 'Vimlendu Jha (Executive Director)',
    certificateId: 'cert-swechha-2026-88'
  },
  {
    id: 'hist-delhi-4',
    opportunityId: 'opp-delhi-2',
    opportunityTitle: 'Diwali Festive Night Shelter Food Rescue & Sweet Box Drive',
    ngoName: 'Robin Hood Army (Delhi NCR Chapter)',
    ngoCategory: 'Hunger Relief & Food Rescue',
    completedDate: '2026-10-31',
    hoursLogged: 5.0,
    status: 'verified',
    role: 'Distribution Route Leader',
    impactMetric: 'Delivered 240 freshly packed meals and festive sweets across Seelampur shelters',
    supervisorName: 'Kavita Chhibber (Delhi NCR City Lead)',
    certificateId: 'cert-rha-2026-552'
  }
];

export const initialReviews: FeedbackReview[] = [
  {
    id: 'rev-delhi-1',
    opportunityId: 'opp-delhi-1',
    opportunityTitle: 'Weekend Coding Mentor for Street Children',
    fromType: 'ngo',
    fromName: 'Pehchaan The Street School',
    fromAvatar: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=150&auto=format&fit=crop&q=80',
    toName: 'Aarav Sharma',
    rating: 5,
    tags: ['Patient Teacher', 'Fluent in Hindi', 'Punctual', 'Compassionate'],
    comment: 'Aarav is an exceptional mentor for our street kids at Yamuna Bank! He patiently explained computer concepts in easy Hindi with cricket examples. The children eagerly wait for his Saturday classes.',
    date: '2026-11-08',
    verifiedParticipation: true
  },
  {
    id: 'rev-delhi-2',
    opportunityId: 'opp-delhi-2',
    opportunityTitle: 'Night Shelter Food Rescue Drive',
    fromType: 'ngo',
    fromName: 'Robin Hood Army (Delhi NCR Chapter)',
    fromAvatar: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=150&auto=format&fit=crop&q=80',
    toName: 'Aarav Sharma',
    rating: 5,
    tags: ['Energetic', 'Great Team Player', 'Quick Organizer', 'Dilli Dilwala'],
    comment: 'Aarav coordinated the night shelter distribution near Kashmere Gate flawlessly. He ensured utmost hygiene, respectful interaction with the homeless elders, and left no food unutilized.',
    date: '2026-11-01',
    verifiedParticipation: true
  },
  {
    id: 'rev-delhi-3',
    opportunityId: 'opp-delhi-4',
    opportunityTitle: 'Winter Woolens & School Kit Assembly',
    fromType: 'volunteer',
    fromName: 'Aarav Sharma',
    fromAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=250&auto=format&fit=crop&q=80',
    toName: 'Goonj (Delhi Sarita Vihar HQ)',
    rating: 5,
    tags: ['Flawless Logistics', 'Inspiring Philosophy', 'Respect for Dignity'],
    comment: 'Volunteering at Goonj Sarita Vihar was an eye-opener. Their process of converting urban discard into dignity kits for rural India and Delhi bastis is world-class.',
    date: '2026-11-15',
    verifiedParticipation: true
  }
];

export const initialCertificates: Certificate[] = [
  {
    id: 'cert-pehchaan-2026-14',
    verificationCode: 'VM-IN-DL-PEHCHAAN-8842',
    volunteerName: 'Aarav Sharma',
    volunteerEmail: 'aarav.sharma@example.in',
    ngoName: 'Pehchaan The Street School',
    opportunityTitle: 'Yamuna Bank Street Children Elementary Coding Workshop',
    category: 'Slum Education & Youth',
    hoursCompleted: 24.5,
    issueDate: '2026-11-08',
    completionDate: '2026-11-07',
    signatoryName: 'Akash Tandon',
    signatoryTitle: 'Founder & National Lead, Pehchaan The Street School',
    organizationRegistration: 'NITI Aayog Darpan ID: DL/2017/012589 (Govt. of India)'
  },
  {
    id: 'cert-goonj-2026-091',
    verificationCode: 'VM-IN-DL-GOONJ-3109',
    volunteerName: 'Aarav Sharma',
    volunteerEmail: 'aarav.sharma@example.in',
    ngoName: 'Goonj (Delhi Sarita Vihar HQ)',
    opportunityTitle: 'Odha Do Zindagi: Winter Woolens & School Kit Assembly Drive',
    category: 'Winter Relief & Slum Support',
    hoursCompleted: 22.0,
    issueDate: '2026-11-15',
    completionDate: '2026-11-14',
    signatoryName: 'Anshu Gupta (Magsaysay Awardee)',
    signatoryTitle: 'Founder Director, Goonj',
    organizationRegistration: 'Registered Society No. S-34139 | NITI Aayog: DL/2004/003112'
  }
];

export const initialApplications: Application[] = [
  {
    id: 'app-delhi-1',
    opportunityId: 'opp-delhi-1',
    opportunityTitle: 'Weekend Scratch & Python Coding Mentor for Street Children',
    volunteerId: 'vol-delhi-101',
    volunteerName: 'Aarav Sharma',
    volunteerAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=250&auto=format&fit=crop&q=80',
    volunteerEmail: 'aarav.sharma@example.in',
    volunteerExperience: 'Intermediate',
    appliedAt: '2026-11-12',
    status: 'accepted',
    notes: 'Very excited to mentor kids at Yamuna Bank! I have experience teaching basic Scratch games and speaking Hindi fluently.',
    matchScore: 98,
    matchBreakdown: {
      overallScore: 98,
      skillsScore: 99,
      interestsScore: 100,
      availabilityScore: 96,
      experienceScore: 100,
      locationScore: 95,
      matchHighlights: [
        'Direct skill match: Python, Teaching, Hindi & English Fluency',
        'Convenient Saturday morning slot near Yamuna Bank Metro',
        'High cause synergy with Street Children Education in Delhi'
      ],
      growthOpportunities: ['Leadership as lead pod mentor for cohort 2'],
      matchedSkills: ['Python', 'Teaching & Tutoring', 'Hindi & English Fluency'],
      missingSkills: []
    },
    assignedShiftId: 'shift-delhi-101'
  },
  {
    id: 'app-delhi-2',
    opportunityId: 'opp-delhi-1',
    opportunityTitle: 'Weekend Scratch & Python Coding Mentor for Street Children',
    volunteerId: 'vol-delhi-202',
    volunteerName: 'Priya Verma',
    volunteerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=250&auto=format&fit=crop&q=80',
    volunteerEmail: 'priya.verma@example.in',
    volunteerExperience: 'Beginner',
    appliedAt: '2026-11-13',
    status: 'pending',
    notes: 'Computer science 2nd year student at Delhi University (North Campus), keen to help younger kids learn coding.',
    matchScore: 88,
    matchBreakdown: {
      overallScore: 88,
      skillsScore: 85,
      interestsScore: 95,
      availabilityScore: 90,
      experienceScore: 80,
      locationScore: 90,
      matchHighlights: ['Skills: Web Development, Python', 'Available Saturdays on Yellow/Blue line'],
      growthOpportunities: ['Classroom mentoring practice with first-time learners'],
      matchedSkills: ['Python', 'Web Development'],
      missingSkills: ['Teaching & Tutoring']
    }
  },
  {
    id: 'app-delhi-3',
    opportunityId: 'opp-delhi-2',
    opportunityTitle: 'Dilli Ki Sardi: Night Shelter Food Rescue & Warm Ration Drive',
    volunteerId: 'vol-delhi-303',
    volunteerName: 'Kabir Malhotra',
    volunteerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=250&auto=format&fit=crop&q=80',
    volunteerEmail: 'kabir.malhotra@example.in',
    volunteerExperience: 'Intermediate',
    appliedAt: '2026-11-14',
    status: 'accepted',
    notes: 'Active cyclist and food drive volunteer in Delhi NCR. Ready for Sunday morning CP food distribution.',
    matchScore: 94,
    matchBreakdown: {
      overallScore: 94,
      skillsScore: 92,
      interestsScore: 100,
      availabilityScore: 95,
      experienceScore: 100,
      locationScore: 95,
      matchHighlights: [
        'Experienced in food logistics in Delhi',
        'Sunday morning CP availability',
        'First Aid certified'
      ],
      growthOpportunities: ['Route leadership across Central Delhi night shelters'],
      matchedSkills: ['Food Distribution', 'Event Coordination', 'First Aid / CPR'],
      missingSkills: []
    },
    assignedShiftId: 'shift-delhi-201'
  }
];

export const ALL_SKILLS_LIST = [
  'Teaching & Tutoring',
  'Hindi & English Fluency',
  'Python',
  'Web Development',
  'Food Distribution',
  'Event Coordination',
  'First Aid / CPR',
  'Animal Care',
  'Graphic Design',
  'Social Media & Storytelling',
  'Public Speaking',
  'Carpentry & Construction',
  'Language Translation',
  'Mental Health Support',
  'Data Analysis',
  'Photography & Video',
  'Legal & Rights Advocacy'
];

export const ALL_CAUSES_LIST = [
  'Slum Education & Youth',
  'Hunger Relief & Food Rescue',
  'Environment & Clean Air',
  'Winter Relief & Slum Support',
  'Animal Welfare & Stray Care',
  'Tech for Social Good',
  'Women Empowerment & Skills',
  'Disaster Relief & Aid',
  'Community Healthcare',
  'Senior Citizens Care',
  'Yamuna & Water Conservation'
];

export const initialComplaints: ComplaintTicket[] = [
  {
    id: 'cmp-101',
    raisedByRole: 'volunteer',
    raisedByName: 'Aarav Sharma',
    raisedByEmail: 'aarav.sharma@example.in',
    againstName: 'Robin Hood Army (Delhi NCR)',
    category: 'Shift & Attendance',
    priority: 'medium',
    subject: 'Shift check-in time updated late on Sunday morning',
    description: 'The Connaught Place distribution pickup point shifted by 30 minutes without an advance notification on the calendar.',
    status: 'open',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-20',
  },
  {
    id: 'cmp-102',
    raisedByRole: 'ngo',
    raisedByName: 'Pehchaan The Street School',
    raisedByEmail: 'coordinator@pehchaanstreetschool.org',
    againstName: 'Rohan Mehta (Volunteer)',
    category: 'Conduct & Safety',
    priority: 'high',
    subject: 'Repeated unexcused no-show for weekend mentoring slot',
    description: 'Volunteer confirmed two consecutive Saturday morning tutoring shifts at Yamuna Bank center but did not attend or cancel beforehand.',
    status: 'investigating',
    adminNote: 'Contacted volunteer via email for clarification; waiting for response before reassigning slot.',
    createdAt: '2026-12-18',
    updatedAt: '2026-12-19',
  },
  {
    id: 'cmp-103',
    raisedByRole: 'volunteer',
    raisedByName: 'Ananya Verma',
    raisedByEmail: 'ananya.verma@example.in',
    againstName: 'Goonj (Delhi Hub)',
    category: 'Verification',
    priority: 'low',
    subject: 'Delay in certificate sign-off for winter kit sorting',
    description: 'Completed 6 hours at the Sarita Vihar center last week; hours were still showing pending verification.',
    status: 'resolved',
    adminNote: 'Verified shift sheet with Goonj coordinator and approved the 6 service hours.',
    createdAt: '2026-12-12',
    updatedAt: '2026-12-14',
  },
];
