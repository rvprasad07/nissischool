import type { MasonryItem } from "@/components/ui/Masonry";

export type AcademicStageKey = "kindergarten" | "primary" | "upper";

export interface HeroBrochureItem {
  id: string;
  title: string;
  subtitle?: string;
  url: string;
  badge?: string;
}

export interface CustomSectionConfig {
  id: string;
  eyebrow?: string;
  heading: string;
  body: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export interface SiteConfig {
  schoolInfo: {
    name: string;
    tagline: string;
    motto: string;
    recognition: string;
    udise: string;
    correspondent: string;
    headmistress: string;
    phone: string;
    address: string;
    rating: string;
    logoPath: string;
    heroVideoPath: string;
  };
  hero: {
    videoTitle: string;
    videoSubtitle: string;
    recognitionLabel: string;
    titlePrefix: string;
    titleHighlight: string;
    motto: string;
    description: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    brochures: HeroBrochureItem[];
    invitations: HeroBrochureItem[];
    trustItems: {
      iconKey: "star" | "book" | "shield" | "cpu";
      title: string;
      detail: string;
    }[];
  };
  marqueeTexts: [string, string];
  academics: {
    eyebrow: string;
    heading: string;
    subheading: string;
    dailyRhythmLabel: string;
    dailyRhythmNote: string;
    stages: Record<
      AcademicStageKey,
      {
        badge: string;
        title: string;
        summary: string;
        subjects: string[];
        highlights: string[];
        rhythm: string;
      }
    >;
  };
  ncc: {
    eyebrow: string;
    heading: string;
    subheading: string;
    benefits: {
      num: string;
      img: string;
      title: string;
      text: string;
    }[];
  };
  about: {
    eyebrow: string;
    heading: string;
    subheading: string;
    goals: {
      iconKey: "sparkles" | "cpu" | "trophy" | "heart";
      title: string;
      text: string;
    }[];
    correspondent: {
      badge: string;
      name: string;
      image: string;
      fallbackSubtitle: string;
      paragraphs: string[];
    };
    headmistress: {
      badge: string;
      name: string;
      image: string;
      fallbackSubtitle: string;
      paragraphs: string[];
    };
  };
  gallery: {
    eyebrow: string;
    heading: string;
    subheading: string;
    photos: MasonryItem[];
  };
  customSections: CustomSectionConfig[];
  footer: {
    eyebrow: string;
    heading: string;
    description: string;
    whatsappMessage: string;
    copyright: string;
  };
}

export const siteConfig: SiteConfig = {
  schoolInfo: {
    name: "Nissi School",
    tagline: "Preparing Your Child for Tomorrow",
    motto: "We Trust in God • Love & Care",
    recognition: "Rc. No. 1417/C3/2023",
    udise: "28234201052",
    correspondent: "M. Ganapathi",
    headmistress: "Shyba Mathew",
    phone: "9052255679",
    address: "Pakala, Tirupati District, Andhra Pradesh — 517112",
    rating: "4.9★",
    logoPath: "/images/nissi-logo.png",
    heroVideoPath: "/videos/hero-campus.mp4",
  },
  hero: {
    videoTitle: "Aerial Campus Overview",
    videoSubtitle: "5–8 second drone flyover of Nissi School, Pakala.",
    recognitionLabel: "Govt. of AP Recognised",
    titlePrefix: "Nissi School — ",
    titleHighlight: "Preparing Your Child for Tomorrow",
    motto: "We Trust in God • Love & Care",
    description:
      "A joyful, disciplined learning home in Pakala from Kindergarten to Class VII. Combining strong academics, 12-point NCC character training, computer skills, and outdoor sports.",
    primaryCtaLabel: "Explore Campus",
    secondaryCtaLabel: "Portal Login",
    brochures: [],
    invitations: [],
    trustItems: [
      {
        iconKey: "star",
        title: "4.9★ Parent Rating",
        detail: "Trusted by families across Pakala & nearby villages",
      },
      {
        iconKey: "book",
        title: "Kindergarten to Class VII",
        detail: "Strong early foundation & upper primary excellence",
      },
      {
        iconKey: "shield",
        title: "12-Point NCC Training",
        detail: "Discipline, leadership, fitness & civic pride",
      },
      {
        iconKey: "cpu",
        title: "Modern Tech & Sports",
        detail: "Computer skills, science labs & outdoor athletics",
      },
    ],
  },
  marqueeTexts: [
    "NISSI SCHOOL • PAKALA • WE TRUST IN GOD • LOVE & CARE •",
    "KINDERGARTEN TO CLASS VII • 12-POINT NCC • MODERN TECH & SPORTS •",
  ],
  academics: {
    eyebrow: "Academics • Kindergarten to Class VII",
    heading: "Clear Learning at Every Stage",
    subheading:
      "Tap a stage below to see how we help every child build strong reading, maths, science, and computer skills with confidence.",
    dailyRhythmLabel: "Daily School Rhythm",
    dailyRhythmNote:
      "Parents receive live daily homework, attendance updates, and term progress cards right inside the Nissi Parent Portal.",
    stages: {
      kindergarten: {
        badge: "Ages 3.5 – 6 Years",
        title: "Kindergarten (Nursery, LKG & UKG)",
        summary:
          "A warm, joyful start where children learn through stories, music, phonics, hands-on play, and friendly guidance.",
        subjects: ["Phonics & English", "Number Sense", "Rhymes & Art", "Nature Play"],
        highlights: [
          "Phonics-first English reading and confident speaking",
          "Number sense through wooden blocks, shapes, and puzzles",
          "Nature walks, drawing, clay work, and rhymes",
          "Gentle daily habits, sharing, and caring for others",
        ],
        rhythm: "9:00 AM Circle Time • Play & Phonics • Mid-Day Story • Outdoor Games",
      },
      primary: {
        badge: "Classes I to V",
        title: "Lower & Middle Primary (Classes I – V)",
        summary:
          "Building clear thinking in English, Mathematics, Science, Telugu/Hindi, and everyday Computer Basics.",
        subjects: ["English", "Mathematics", "Science / EVS", "Telugu / Hindi", "Computers"],
        highlights: [
          "Concept-based Maths with real-world word problems",
          "Hands-on Science models and curiosity projects",
          "Guided computer lab sessions from Class II onwards",
          "Morning NCC drill, team sports, and public speaking",
        ],
        rhythm: "Morning Assembly • Core Academics • Lab / Activity • Sports & NCC",
      },
      upper: {
        badge: "Classes VI & VII",
        title: "Upper Primary (Classes VI – VII)",
        summary:
          "Preparing students for high school with analytical reasoning, science experiments, coding logic, and leadership.",
        subjects: [
          "English",
          "Algebra & Geometry",
          "General Science",
          "Social Studies",
          "Coding & AI",
        ],
        highlights: [
          "Strong foundation in Algebra, Geometry & General Science",
          "Block coding, digital safety, and future-tech awareness",
          "NCC cadet leadership, parade practice, and community service",
          "Personal mentoring and regular parent progress updates",
        ],
        rhythm: "Concept Mastery • Practical Labs • Tech & Coding • NCC Leadership",
      },
    },
  },
  ncc: {
    eyebrow: "12-Point NCC Character Training",
    heading: "Discipline, Fitness & Civic Pride",
    subheading:
      "Our NCC program builds confident, respectful young citizens through 12 practical life strengths practiced every week.",
    benefits: [
      { num: "01", img: "/images/ncc-01.jpg", title: "Daily Discipline", text: "Builds punctual habits, neatness, and self-control every morning." },
      { num: "02", img: "/images/ncc-02.jpg", title: "Team Leadership", text: "Students learn to guide, listen, and support their classmates." },
      { num: "03", img: "/images/ncc-03.jpg", title: "Physical Fitness", text: "Morning drills, stamina, and healthy posture in open air." },
      { num: "04", img: "/images/ncc-04.jpg", title: "National Pride", text: "Respect for the flag, Constitution, and Indian heritage." },
      { num: "05", img: "/images/ncc-05.jpg", title: "Confidence on Stage", text: "Overcoming shyness through clear parade commands." },
      { num: "06", img: "/images/ncc-06.jpg", title: "Community Service", text: "Clean campus drives and helping neighbours with care." },
      { num: "07", img: "/images/ncc-07.jpg", title: "First-Aid Awareness", text: "Practical safety skills for emergencies at home or school." },
      { num: "08", img: "/images/ncc-08.jpg", title: "Time Management", text: "Balancing study, play, and responsibilities calmly." },
      { num: "09", img: "/images/ncc-09.jpg", title: "Calm Under Pressure", text: "Staying focused during exams, sports, and school events." },
      { num: "10", img: "/images/ncc-10.jpg", title: "Respect & Manners", text: "Polite speech toward elders, teachers, and peers." },
      { num: "11", img: "/images/ncc-11.jpg", title: "Environmental Care", text: "Tree planting, water saving, and zero-litter habits." },
      { num: "12", img: "/images/ncc-12.jpg", title: "Future Readiness", text: "A strong base for Sainik, Navodaya & higher studies." },
    ],
  },
  about: {
    eyebrow: "About Nissi School",
    heading: "Our Goals, Values & Leadership",
    subheading:
      "Guided by faith, joyful effort, and close partnership with every parent in Pakala.",
    goals: [
      {
        iconKey: "sparkles",
        title: "Joyful Curiosity",
        text: "Children learn deeply when classrooms feel safe, warm, and encouraging—never fearful.",
      },
      {
        iconKey: "cpu",
        title: "Modern Computer & Tech Skills",
        text: "Early computer literacy and logical thinking prepare students for tomorrow's digital world.",
      },
      {
        iconKey: "trophy",
        title: "Daily Sports & Fitness",
        text: "Active outdoor play, athletics, and NCC drills keep every child energetic and healthy.",
      },
      {
        iconKey: "heart",
        title: "Values of Love & Care",
        text: "Guided by our motto 'We Trust in God • Love & Care', we nurture kindness and honesty.",
      },
    ],
    correspondent: {
      badge: "Correspondent's Vision",
      name: "M. Ganapathi",
      image: "/images/correspondent.png",
      fallbackSubtitle: "Correspondent, Nissi School",
      paragraphs: [
        "When we founded Nissi School in Pakala, our dream was simple: children should walk into school with a smile, not fear. True education happens through joyful effort—asking questions, building projects, running on the playground, and discovering what you are good at.",
        "Today's world moves fast with computers, automation, and new technology. We make sure every child learns modern computer skills early, while keeping human wisdom, honesty, and respect at the center of their character from Kindergarten through Class VII.",
      ],
    },
    headmistress: {
      badge: "Headmistress's Message",
      name: "Shyba Mathew",
      image: "/images/headmistress.png",
      fallbackSubtitle: "Headmistress, Nissi School",
      paragraphs: [
        "Every child learns at their own pace, and our job as teachers is to notice each student's strengths and gently help where they need support. We mentor our teachers every week so lessons stay clear, practical, and engaging.",
        "By balancing strong classroom academics with morning NCC discipline, daily sports, and open communication with parents, we help our students grow into confident, kind young leaders ready for high school and beyond.",
      ],
    },
  },
  gallery: {
    eyebrow: "Campus Life",
    heading: "School Photo Gallery",
    subheading: "Tap any photo to view it full-screen.",
    photos: [
      {
        id: "g1",
        src: "/images/photo-1.jpg",
        title: "Nissi School Main Campus",
        category: "Campus",
        caption: "Clean, sunlit campus welcoming students every morning in Pakala.",
        aspect: "portrait",
      },
      {
        id: "g2",
        src: "/images/photo-2.jpg",
        title: "Interactive Primary Classroom",
        category: "Classrooms",
        caption: "Small, attentive classes with hands-on visual learning aids.",
        aspect: "landscape",
      },
      {
        id: "g3",
        src: "/images/photo-3.jpg",
        title: "Morning NCC Parade Drill",
        category: "NCC",
        caption: "Cadets practicing synchronized march-past and team leadership.",
        aspect: "square",
      },
      {
        id: "g4",
        src: "/images/photo-4.jpg",
        title: "Playground & Athletics",
        category: "Sports",
        caption: "Outdoor track games, relays, and daily evening sports.",
        aspect: "portrait",
      },
      {
        id: "g5",
        src: "/images/photo-5.jpg",
        title: "Computer & Future-Tech Lab",
        category: "Classrooms",
        caption: "Students exploring typing, logic puzzles, and beginner coding.",
        aspect: "landscape",
      },
      {
        id: "g6",
        src: "/images/photo-6.jpg",
        title: "Annual Day Cultural Stage",
        category: "Events",
        caption: "Every child shines on stage with dance, skits, and awards.",
        aspect: "landscape",
      },
      {
        id: "g7",
        src: "/images/photo-7.jpg",
        title: "Kindergarten Activity Corner",
        category: "Campus",
        caption: "Bright, safe play-and-learn spaces for Nursery, LKG & UKG.",
        aspect: "square",
      },
      {
        id: "g8",
        src: "/images/photo-8.jpg",
        title: "Independence Day Celebration",
        category: "Events",
        caption: "Flag hoisting, patriotic songs, and NCC guard of honour.",
        aspect: "portrait",
      },
    ],
  },
  customSections: [],
  footer: {
    eyebrow: "Admissions Open • KG to Class VII",
    heading: "Visit Nissi School, Pakala",
    description:
      "Walk in with your child to meet our Headmistress, tour our classrooms and sports ground, and see how we nurture confident learners.",
    whatsappMessage:
      "Hello Nissi School, I would like to know about admissions in Pakala.",
    copyright:
      "© 2026 Nissi School, Pakala, Tirupati District, Andhra Pradesh. All rights reserved.",
  },
};
