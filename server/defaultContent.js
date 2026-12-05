// Default landing page content and settings for Katheval Manpower Platform
module.exports = {
  general: {
    siteName: "Katheval",
    tagline: "People Beyond Borders",
    logoUrl: "/logo.jpeg",
    phone: "+91 97336 21111",
    whatsappNumber: "919733621111",
    email: "operations@katheval.al",
    supportEmail: "info@katheval.al",
    address: "Tirana, Albania & Global Dispatch Offices",
    copyrightText: "© 2026 Katheval Solutions (katheval.al). All rights reserved."
  },
  hero: {
    badge: "Licensed International Recruitment Agency",
    titlePart1: "Skilled Workers, ",
    titleHighlight: "Global Projects",
    subtitle: "Katheval connects verified, trade-tested workforce to construction, oil & gas, hospitality, and logistics projects worldwide.",
    ctaCandidateText: "Apply as Candidate",
    ctaEmployerText: "Request Workforce",
    heroImageUrl: "", // Optional custom banner/image
    highlights: [
      { label: "Job", color: "blue" },
      { label: "Visa", color: "amber" },
      { label: "Tour", color: "emerald" }
    ]
  },
  stats: [
    { value: "12,500+", label: "Deployed Worldwide" },
    { value: "99.4%", label: "Client Satisfaction" },
    { value: "100%", label: "Trade Certified" },
    { value: "14 Days", label: "Avg. Mobilization" }
  ],
  features: {
    badge: "Why Katheval",
    headline: "Built for Enterprise Reliability",
    items: [
      {
        title: "Trade Tested",
        desc: "Every candidate passes practical skill verification before deployment.",
        badge: "Certified"
      },
      {
        title: "Visa & Legal",
        desc: "Complete overseas clearance, consular processing, and contract management.",
        badge: "Legal"
      },
      {
        title: "High Capacity",
        desc: "Scale from 50 to 500+ workers for mega-construction and industrial projects.",
        badge: "Enterprise"
      },
      {
        title: "ISO Compliant",
        desc: "Fully aligned with international workforce standards and GCC guidelines.",
        badge: "Compliant"
      }
    ]
  },
  industries: {
    badge: "Industries We Supply",
    headline: "Comprehensive Workforce Distribution",
    subtitle: "Direct trade-tested recruitment across primary global heavy and service sectors.",
    sectors: [
      {
        id: "construction",
        name: "Construction & Civil",
        count: "1,420+",
        roles: "Masons · Scaffolders · Equipment Operators"
      },
      {
        id: "oil_gas",
        name: "Oil & Gas / Industrial",
        count: "850+",
        roles: "6G Welders · Pipe Fitters · NDT Technicians"
      },
      {
        id: "hospitality",
        name: "Hospitality & Catering",
        count: "980+",
        roles: "Chefs · Room Attendants · Hotel Staff"
      },
      {
        id: "logistics",
        name: "Logistics & Warehousing",
        count: "1,100+",
        roles: "Forklift Drivers · Heavy Trucks · Warehouse Ops"
      },
      {
        id: "healthcare",
        name: "Healthcare & Facility",
        count: "420+",
        roles: "Nursing Aides · Caregivers · Sanitation Specialists"
      },
      {
        id: "engineering",
        name: "MEP & Engineering",
        count: "760+",
        roles: "Electricians · Plumbers · HVAC Techs"
      }
    ]
  },
  layout: {
    sections: [
      { id: "hero", type: "hero", name: "Hero / Main Banner", enabled: true, bgStyle: "gradient" },
      { id: "stats", type: "stats", name: "Key Statistics Display", enabled: true, bgStyle: "white" },
      { id: "jobs", type: "jobs", name: "Live Job Openings Showcase", enabled: true, bgStyle: "white" },
      { id: "industries", type: "industries", name: "Job Sectors & Trades Grid", enabled: true, bgStyle: "white" },
      { id: "features", type: "features", name: "Why Katheval — Enterprise Features", enabled: true, bgStyle: "slate" },
      {
        id: "cta_banner",
        type: "cta_banner",
        name: "Call-to-Action Banner",
        enabled: true,
        bgStyle: "blue",
        title: "Need Qualified Workforce for Your Global Project?",
        subtitle: "Trade-tested personnel, rapid 14-day mobilization and full legal clearance — delivered worldwide.",
        buttonText: "Request Workforce Now",
        action: "employer"
      },
      {
        id: "faq",
        type: "faq",
        name: "FAQ Knowledge Base",
        enabled: true,
        bgStyle: "white",
        title: "Frequently Asked Questions",
        subtitle: "Everything about workforce deployment, visas, and worker certification.",
        items: [
          { q: "How are worker trade skills verified?", a: "All candidates undergo certified practical trade testing at authorized vocational facilities before deployment." },
          { q: "How long do visa and legal procedures take?", a: "Consular processing and overseas work permits for partner countries are completed within an average of 14 days." },
          { q: "Which industries do you supply workforce for?", a: "We serve construction, oil & gas, hospitality & catering, logistics, warehousing, MEP technical maintenance, and general workforce across global projects." }
        ]
      }
    ]
  },
  pages: {
    about: {
      title: "About Katheval",
      subtitle: "Licensed international recruitment agency connecting skilled professionals with global projects.",
      body: "Katheval SH.P.K. is an international recruitment and talent mobilization agency headquartered in Tirana, Albania, serving construction, oil & gas, hospitality, logistics, and engineering projects worldwide.\n\nOur mission is to bridge verified technical talent with reputable global employers through transparent screening, certified vocational testing, and compliant consular mobilization.\n\nWith dedicated operations teams and partner hubs across Europe and the GCC, we deliver end-to-end workforce coordination—from candidate vetting and documentation to safe onboarding."
    },
    privacy: {
      title: "Privacy Policy",
      subtitle: "How we collect, protect, and process your personal and application data.",
      body: "Effective Date: January 2026\n\n1. Information We Collect\nWhen you submit a candidate application, create a worker account, or submit an employer inquiry, we collect contact details (name, email, phone), professional qualifications, CV text, and passport identification details provided voluntarily by you.\n\n2. How We Use Your Information\nYour information is used strictly for recruitment evaluation, matching candidates with verified job openings, visa and work permit processing, and communicating application status updates.\n\n3. Data Security & Retention\nWe apply strict access controls to protect candidate and employer records. We never sell or rent personal data to third parties.\n\n4. Your Rights\nYou may request access to, correction of, or deletion of your personal data at any time by contacting info@katheval.al."
    },
    terms: {
      title: "Terms & Conditions",
      subtitle: "Terms of use and recruitment guidelines for candidates and employers.",
      body: "Effective Date: January 2026\n\n1. Scope of Services\nKatheval SH.P.K. provides international recruitment, candidate screening, and employer talent matching services via katheval.al.\n\n2. Candidate Responsibilities\nApplicants must provide accurate, truthful personal, passport, and work history details. Submitting falsified credentials will result in immediate disqualification.\n\n3. Employer Responsibilities\nEmployers requesting personnel agree to provide accurate job terms, compensation details, and safe working conditions compliant with applicable local labor laws.\n\n4. No Unsolicited Fees\nOfficial recruitment communications are conducted solely through verified @katheval.al channels.\n\n5. Contact\nFor legal or compliance questions, please contact operations@katheval.al."
    }
  }
};
