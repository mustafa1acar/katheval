// Default landing page content and settings for Katheval Manpower Platform
module.exports = {
  general: {
    siteName: "Katheval Manpower Supply",
    tagline: "People Beyond Borders",
    logoUrl: "/logo.jpeg",
    phone: "+91 97336 21111",
    whatsappNumber: "919733621111",
    email: "operations@katheval.al",
    supportEmail: "manpower@katheval.al",
    address: "Tirana, Albania & Global Dispatch Offices",
    copyrightText: "© 2026 Katheval Manpower Supply (katheval.al). All rights reserved."
  },
  hero: {
    badge: "Licensed International Recruitment Agency",
    titlePart1: "Skilled Workers, ",
    titleHighlight: "Global Projects",
    subtitle: "Katheval connects verified, trade-tested manpower to construction, oil & gas, hospitality, and logistics projects worldwide.",
    ctaCandidateText: "Apply as Candidate",
    ctaEmployerText: "Request Manpower",
    heroImageUrl: "", // Optional custom banner/image
    highlights: [
      { label: "Trade Tested", color: "blue" },
      { label: "Visa Ready", color: "amber" },
      { label: "14-Day Deploy", color: "emerald" }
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
        desc: "Fully aligned with international labor standards and GCC guidelines.",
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
      { id: "hero", type: "hero", name: "Hero / Ana Banner", enabled: true, bgStyle: "gradient" },
      { id: "stats", type: "stats", name: "İstatistik Sayaçları", enabled: true, bgStyle: "white" },
      { id: "jobs", type: "jobs", name: "Açık İş Pozisyonları Vitrini", enabled: true, bgStyle: "white" },
      { id: "industries", type: "industries", name: "İşgücü Sektörleri (Labor Sectors)", enabled: true, bgStyle: "white" },
      { id: "features", type: "features", name: "Neden Katheval (Kurumsal Özellikler)", enabled: true, bgStyle: "slate" },
      {
        id: "cta_banner",
        type: "cta_banner",
        name: "Özel Eylem Çağrısı (CTA Banner)",
        enabled: true,
        bgStyle: "blue",
        title: "Uluslararası Projeniz İçin Kalifiye İşgücüne mi İhtiyacınız Var?",
        subtitle: "Trade testlerinden geçmiş hazır personellerimiz ve hızlı vize sürecimizle 14 günde sahanızdayız.",
        buttonText: "Hemen İşveren Talebi Oluştur",
        action: "employer"
      },
      {
        id: "faq",
        type: "faq",
        name: "Sıkça Sorulan Sorular (FAQ)",
        enabled: true,
        bgStyle: "white",
        title: "Sıkça Sorulan Sorular",
        subtitle: "İşgücü temini, vize işlemleri ve aday süreçleri hakkında merak edilenler",
        items: [
          { q: "İşçilerin mesleki yeterlilikleri nasıl doğrulanıyor?", a: "Tüm adaylarımız sahaya gönderilmeden önce pratik meslek testlerine (Trade Test) ve teknik yeterlilik sınavlarına tabi tutulur." },
          { q: "Vize ve yasal prosedürler ne kadar sürer?", a: "Konsolosluk ve yurtdışı çalışma izinleri anlaşmalı olduğumuz ülkeler için ortalama 14 gün içerisinde tamamlanmaktadır." },
          { q: "Hangi sektörlerde işgücü sağlıyorsunuz?", a: "İnşaat, petrol & doğalgaz, otelcilik & gastronomi, lojistik, depolama, MEP teknik bakım ve genel işgücü başta olmak üzere geniş bir yelpazede hizmet veriyoruz." }
        ]
      }
    ]
  }
};
