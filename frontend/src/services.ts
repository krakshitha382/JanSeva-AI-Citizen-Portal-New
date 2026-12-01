export type OfficialService = {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  url: string;
};

// Central service directory: update a portal here instead of editing multiple UI pages.
// Links are external destinations only; JanSeva does not submit government applications.
export const officialServices: OfficialService[] = [
  { id: 'seva-sindhu', title: 'Karnataka Seva Sindhu', description: 'Karnataka’s single-window portal for citizen and department services, including certificate applications.', category: 'Certificates & Identity', icon: '🏛️', url: 'https://sevasindhu.karnataka.gov.in/' },
  { id: 'seva-one', title: 'Karnataka Seva One (Namma Seve)', description: 'Government of Karnataka citizen services and application-status access.', category: 'Certificates & Identity', icon: '🪪', url: 'https://sevaone.karnataka.gov.in/' },
  { id: 'uidai', title: 'UIDAI – Aadhaar', description: 'Official Aadhaar information and online Aadhaar services.', category: 'Certificates & Identity', icon: '🆔', url: 'https://uidai.gov.in/' },
  { id: 'digilocker', title: 'DigiLocker', description: 'Access and share authentic digital documents and certificates.', category: 'Certificates & Identity', icon: '📁', url: 'https://www.digilocker.gov.in/' },
  { id: 'myscheme', title: 'myScheme', description: 'Discover Central and State government schemes and review official eligibility and application guidance.', category: 'Schemes & Benefits', icon: '🎁', url: 'https://www.myscheme.gov.in/' },
  { id: 'nsp', title: 'National Scholarship Portal', description: 'Official portal for scholarship information, student registration and application status.', category: 'Education & Jobs', icon: '🎓', url: 'https://scholarships.gov.in/' },
  { id: 'ssp', title: 'Karnataka State Scholarship Portal', description: 'Karnataka scholarship services. Check the portal for current scheme availability and eligibility.', category: 'Education & Jobs', icon: '📚', url: 'https://ssp.postmatric.karnataka.gov.in/' },
  { id: 'education', title: 'Ministry of Education', description: 'Government of India education policies, programmes and official announcements.', category: 'Education & Jobs', icon: '🏫', url: 'https://www.education.gov.in/' },
  { id: 'pmjay', title: 'Ayushman Bharat PM-JAY', description: 'Official information about the national health assurance scheme and beneficiary services.', category: 'Healthcare', icon: '🏥', url: 'https://pmjay.gov.in/' },
  { id: 'esanjeevani', title: 'eSanjeevani', description: 'Government telemedicine service information and access.', category: 'Healthcare', icon: '🩺', url: 'https://esanjeevani.mohfw.gov.in/' },
  { id: 'bhoomi', title: 'Karnataka Bhoomi Land Records', description: 'Karnataka land-records portal for official land-record services.', category: 'Land & Agriculture', icon: '🌱', url: 'https://landrecords.karnataka.gov.in/' },
  { id: 'raitamitra', title: 'Karnataka Agriculture – Raita Mitra', description: 'Agriculture department information and farmer-related services.', category: 'Land & Agriculture', icon: '🌾', url: 'https://raitamitra.karnataka.gov.in/' },
  { id: 'ncs', title: 'National Career Service', description: 'Government employment and career services for jobseekers and employers.', category: 'Employment', icon: '💼', url: 'https://www.ncs.gov.in/' },
  { id: 'kpsc', title: 'Karnataka Public Service Commission', description: 'Official KPSC recruitment notifications and examination information.', category: 'Employment', icon: '📝', url: 'https://www.kpsc.kar.nic.in/' },
  { id: 'karnataka-gov', title: 'Government of Karnataka', description: 'Official Karnataka Government portal and department directory.', category: 'Government', icon: '🏢', url: 'https://www.karnataka.gov.in/' },
  { id: 'parivahan', title: 'Parivahan – Ministry of Road Transport', description: 'Official vehicle and driving licence services and information.', category: 'Transport', icon: '🚌', url: 'https://parivahan.gov.in/' },
  { id: 'karnataka-transport', title: 'Karnataka Transport Department', description: 'State transport department information and citizen services.', category: 'Transport', icon: '🚦', url: 'https://transport.karnataka.gov.in/' },
  { id: 'karnataka-one', title: 'Karnataka One', description: 'Citizen service centre information, utility bill and government service access.', category: 'Bills & Payments', icon: '💳', url: 'https://karnatakaone.gov.in/' },
  { id: 'npci-bbps', title: 'Bharat BillPay – NPCI', description: 'Information about the interoperable bill payment system. Use your biller’s official channel to pay.', category: 'Bills & Payments', icon: '🧾', url: 'https://www.npci.org.in/what-we-do/bharat-billpay/product-overview' },
  { id: 'bbmp', title: 'Bruhat Bengaluru Mahanagara Palike', description: 'Bengaluru municipal services and civic information.', category: 'Government', icon: '🏙️', url: 'https://bbmp.gov.in/' }
];
