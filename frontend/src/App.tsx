import { useEffect, useRef, useState } from 'react';
import { getLocalizedServices, officialServices } from './services';

import {
  House, ClipboardList, Compass, Bell, UserRound,
  ShieldCheck, Languages, MapPin, MessageCircle, History, LocateFixed,
  LogOut, Plus, ArrowRight, Landmark,
  FileText, AlertCircle, CheckCircle2, Send, Trash2, Truck, Recycle, CalendarDays, WalletCards, ExternalLink, Search
} from 'lucide-react';

const API = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : window.location.origin)).replace(/\/$/, '');

type Lang = 'en' | 'kn' | 'ta' | 'te' | 'ml' | 'hi';

type Complaint = {
  reference: string;
  title: string;
  description: string;
  department: string;
  category: string;
  status: string;
  has_media?: boolean;
  latitude?: number;
  longitude?: number;
  created_at: string;
};

type Nearby = {
  reference: string;
  title: string;
  category: string;
  department: string;
  description: string;
  status: string;
  distance_m: number;
  support_count: number;
  supported_by_me: boolean;
  has_media?: boolean;
  created_at: string;
};

const voiceLanguages: Record<Lang, string> = {
  en: 'en-IN',
  kn: 'kn-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  ml: 'ml-IN',
  hi: 'hi-IN'
};

const languageOptions = [
  { value: 'en', label: 'English' },
  { value: 'kn', label: 'ಕನ್ನಡ' },
  { value: 'ta', label: 'தமிழ்' },
  { value: 'te', label: 'తెలుగు' },
  { value: 'ml', label: 'മലയാളം' },
  { value: 'hi', label: 'हिन्दी' }
];

const words: Record<Lang, any> = {
  en: {
    home: 'Home', issues: 'My Issues', explore: 'Explore',
    alerts: 'Alerts', profile: 'Profile',
    welcome: 'Welcome to Jan Seva',
    subtitle: 'Your single window for public services',
    report: 'Report an Issue', track: 'Track Complaint',
    schemes: 'Government Schemes', services: 'Public Services',
    assistant: 'Jan Seva AI Assistant',
    recent: 'Recent Complaints', total: 'Total complaints',
    pending: 'Pending', progress: 'In progress',
    resolved: 'Resolved', login: 'Citizen Login',
    register: 'Create account', phone: 'Mobile number',
    password: 'Password', name: 'Full name',
    sendOtp: 'Register & send OTP', verify: 'Verify OTP',
    otp: 'Enter 6-digit OTP', signIn: 'Sign in',
    logout: 'Logout', description: 'Describe the issue',
    title: 'Complaint title', department: 'Department',
    submit: 'Submit complaint', location: 'Complaint location',
    gps: 'Use my current location',
    manual: 'Latitude / longitude can be entered manually',
    language: 'Choose language',
    ask: 'Ask anything about public services…',
    send: 'Send', noComplaints: 'No complaints yet',
    official: 'Citizen service portal',
    secure: 'Secure citizen access'
  },

  kn: {
    home: 'ಮುಖಪುಟ', issues: 'ನನ್ನ ದೂರುಗಳು',
    explore: 'ಅನ್ವೇಷಿಸಿ', alerts: 'ಎಚ್ಚರಿಕೆಗಳು',
    profile: 'ಪ್ರೊಫೈಲ್', welcome: 'ಜನ ಸೇವಾಗೆ ಸ್ವಾಗತ',
    subtitle: 'ಸಾರ್ವಜನಿಕ ಸೇವೆಗಳಿಗಾಗಿ ನಿಮ್ಮ ಏಕೈಕ ವೇದಿಕೆ',
    report: 'ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ', track: 'ದೂರು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
    schemes: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
    services: 'ಸಾರ್ವಜನಿಕ ಸೇವೆಗಳು',
    assistant: 'ಜನ ಸೇವಾ AI ಸಹಾಯಕ',
    recent: 'ಇತ್ತೀಚಿನ ದೂರುಗಳು', total: 'ಒಟ್ಟು ದೂರುಗಳು',
    pending: 'ಬಾಕಿ', progress: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
    resolved: 'ಪರಿಹರಿಸಲಾಗಿದೆ', login: 'ನಾಗರಿಕರ ಲಾಗಿನ್',
    register: 'ಖಾತೆ ರಚಿಸಿ', phone: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    password: 'ಪಾಸ್‌ವರ್ಡ್', name: 'ಪೂರ್ಣ ಹೆಸರು',
    sendOtp: 'ನೋಂದಣಿ ಮತ್ತು OTP ಕಳುಹಿಸಿ',
    verify: 'OTP ಪರಿಶೀಲಿಸಿ', otp: '6 ಅಂಕಿಯ OTP ನಮೂದಿಸಿ',
    signIn: 'ಲಾಗಿನ್', logout: 'ಲಾಗ್ ಔಟ್',
    description: 'ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ',
    title: 'ದೂರಿನ ಶೀರ್ಷಿಕೆ', department: 'ಇಲಾಖೆ',
    submit: 'ದೂರು ಸಲ್ಲಿಸಿ', location: 'ದೂರಿನ ಸ್ಥಳ',
    gps: 'ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳ ಬಳಸಿ',
    manual: 'ಅಕ್ಷಾಂಶ / ರೇಖಾಂಶವನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಬಹುದು',
    language: 'ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ',
    ask: 'ಸಾರ್ವಜನಿಕ ಸೇವೆಗಳ ಬಗ್ಗೆ ಕೇಳಿ…',
    send: 'ಕಳುಹಿಸಿ', noComplaints: 'ಇನ್ನೂ ಯಾವುದೇ ದೂರುಗಳಿಲ್ಲ',
    official: 'ನಾಗರಿಕ ಸೇವಾ ಪೋರ್ಟಲ್',
    secure: 'ಸುರಕ್ಷಿತ ನಾಗರಿಕ ಪ್ರವೇಶ'
  },

  ta: {
    home: 'முகப்பு', issues: 'எனது புகார்கள்',
    explore: 'ஆராயுங்கள்', alerts: 'அறிவிப்புகள்',
    profile: 'சுயவிவரம்', welcome: 'ஜன சேவாவிற்கு வரவேற்கிறோம்',
    subtitle: 'பொது சேவைகளுக்கான உங்கள் ஒரே தளம்',
    report: 'புகார் அளிக்கவும்', track: 'புகாரைக் கண்காணிக்கவும்',
    schemes: 'அரசுத் திட்டங்கள்', services: 'பொது சேவைகள்',
    assistant: 'ஜன சேவா AI உதவியாளர்',
    recent: 'சமீபத்திய புகார்கள்', total: 'மொத்த புகார்கள்',
    pending: 'நிலுவையில்', progress: 'செயல்பாட்டில்',
    resolved: 'தீர்க்கப்பட்டது', login: 'குடிமக்கள் உள்நுழைவு',
    register: 'கணக்கை உருவாக்கவும்', phone: 'மொபைல் எண்',
    password: 'கடவுச்சொல்', name: 'முழுப் பெயர்',
    sendOtp: 'பதிவு செய்து OTP அனுப்பவும்',
    verify: 'OTP சரிபார்க்கவும்', otp: '6 இலக்க OTP உள்ளிடவும்',
    signIn: 'உள்நுழைக', logout: 'வெளியேறு',
    description: 'பிரச்சினையை விவரிக்கவும்',
    title: 'புகார் தலைப்பு', department: 'துறை',
    submit: 'புகாரை சமர்ப்பிக்கவும்', location: 'புகார் இடம்',
    gps: 'எனது தற்போதைய இடத்தைப் பயன்படுத்தவும்',
    manual: 'அட்சரேகை / தீர்க்கரேகையை கைமுறையாக உள்ளிடலாம்',
    language: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    ask: 'பொது சேவைகள் பற்றி கேளுங்கள்…',
    send: 'அனுப்பு', noComplaints: 'புகார்கள் எதுவும் இல்லை',
    official: 'குடிமக்கள் சேவை தளம்',
    secure: 'பாதுகாப்பான குடிமக்கள் அணுகல்'
  },

  te: {
    home: 'హోమ్', issues: 'నా ఫిర్యాదులు',
    explore: 'అన్వేషించండి', alerts: 'నోటిఫికేషన్లు',
    profile: 'ప్రొఫైల్', welcome: 'జన సేవాకు స్వాగతం',
    subtitle: 'ప్రజా సేవల కోసం మీ ఏకైక వేదిక',
    report: 'సమస్యను నివేదించండి',
    track: 'ఫిర్యాదును ట్రాక్ చేయండి',
    schemes: 'ప్రభుత్వ పథకాలు',
    services: 'ప్రజా సేవలు',
    assistant: 'జన సేవా AI సహాయకుడు',
    recent: 'ఇటీవలి ఫిర్యాదులు',
    total: 'మొత్తం ఫిర్యాదులు',
    pending: 'పెండింగ్', progress: 'పురోగతిలో',
    resolved: 'పరిష్కరించబడింది',
    login: 'పౌరుల లాగిన్',
    register: 'ఖాతా సృష్టించండి',
    phone: 'మొబైల్ నంబర్', password: 'పాస్‌వర్డ్',
    name: 'పూర్తి పేరు',
    sendOtp: 'నమోదు చేసి OTP పంపండి',
    verify: 'OTP ధృవీకరించండి',
    otp: '6 అంకెల OTP నమోదు చేయండి',
    signIn: 'లాగిన్', logout: 'లాగ్ అవుట్',
    description: 'సమస్యను వివరించండి',
    title: 'ఫిర్యాదు శీర్షిక', department: 'శాఖ',
    submit: 'ఫిర్యాదును సమర్పించండి',
    location: 'ఫిర్యాదు స్థానం',
    gps: 'నా ప్రస్తుత స్థానాన్ని ఉపయోగించండి',
    manual: 'అక్షాంశం / రేఖాంశాన్ని మాన్యువల్‌గా నమోదు చేయవచ్చు',
    language: 'భాషను ఎంచుకోండి',
    ask: 'ప్రజా సేవల గురించి ఏదైనా అడగండి…',
    send: 'పంపండి',
    noComplaints: 'ఇంకా ఫిర్యాదులు లేవు',
    official: 'పౌర సేవా పోర్టల్',
    secure: 'సురక్షిత పౌర ప్రవేశం'
  },

  ml: {
    home: 'ഹോം', issues: 'എന്റെ പരാതികൾ',
    explore: 'പര്യവേക്ഷണം', alerts: 'അറിയിപ്പുകൾ',
    profile: 'പ്രൊഫൈൽ', welcome: 'ജന സേവയിലേക്ക് സ്വാഗതം',
    subtitle: 'പൊതു സേവനങ്ങൾക്കായുള്ള നിങ്ങളുടെ ഏകജാലകം',
    report: 'ഒരു പ്രശ്നം റിപ്പോർട്ട് ചെയ്യുക',
    track: 'പരാതി പരിശോധിക്കുക',
    schemes: 'സർക്കാർ പദ്ധതികൾ',
    services: 'പൊതു സേവനങ്ങൾ',
    assistant: 'ജന സേവ AI സഹായി',
    recent: 'സമീപകാല പരാതികൾ',
    total: 'ആകെ പരാതികൾ',
    pending: 'തീർപ്പാക്കാത്തത്',
    progress: 'പുരോഗതിയിൽ',
    resolved: 'പരിഹരിച്ചു',
    login: 'പൗര ലോഗിൻ',
    register: 'അക്കൗണ്ട് സൃഷ്ടിക്കുക',
    phone: 'മൊബൈൽ നമ്പർ',
    password: 'പാസ്‌വേഡ്',
    name: 'പൂർണ്ണ പേര്',
    sendOtp: 'രജിസ്റ്റർ ചെയ്ത് OTP അയയ്ക്കുക',
    verify: 'OTP പരിശോധിക്കുക',
    otp: '6 അക്ക OTP നൽകുക',
    signIn: 'സൈൻ ഇൻ', logout: 'ലോഗ് ഔട്ട്',
    description: 'പ്രശ്നം വിവരിക്കുക',
    title: 'പരാതിയുടെ തലക്കെട്ട്',
    department: 'വകുപ്പ്',
    submit: 'പരാതി സമർപ്പിക്കുക',
    location: 'പരാതിയുടെ സ്ഥലം',
    gps: 'എന്റെ നിലവിലെ സ്ഥലം ഉപയോഗിക്കുക',
    manual: 'അക്ഷാംശം / രേഖാംശം കൈമാറി നൽകാം',
    language: 'ഭാഷ തിരഞ്ഞെടുക്കുക',
    ask: 'പൊതു സേവനങ്ങളെക്കുറിച്ച് ചോദിക്കൂ…',
    send: 'അയയ്ക്കുക',
    noComplaints: 'പരാതികളൊന്നുമില്ല',
    official: 'പൗര സേവന പോർട്ടൽ',
    secure: 'സുരക്ഷിത പൗര പ്രവേശനം'
  },

  hi: {
    home: 'होम', issues: 'मेरी शिकायतें',
    explore: 'खोजें', alerts: 'सूचनाएं',
    profile: 'प्रोफ़ाइल',
    welcome: 'जन सेवा में आपका स्वागत है',
    subtitle: 'सार्वजनिक सेवाओं के लिए आपका एकल मंच',
    report: 'समस्या दर्ज करें',
    track: 'शिकायत ट्रैक करें',
    schemes: 'सरकारी योजनाएं',
    services: 'सार्वजनिक सेवाएं',
    assistant: 'जन सेवा AI सहायक',
    recent: 'हाल की शिकायतें',
    total: 'कुल शिकायतें',
    pending: 'लंबित', progress: 'प्रगति में',
    resolved: 'समाधान हुआ',
    login: 'नागरिक लॉगिन',
    register: 'खाता बनाएं',
    phone: 'मोबाइल नंबर',
    password: 'पासवर्ड', name: 'पूरा नाम',
    sendOtp: 'पंजीकरण और OTP भेजें',
    verify: 'OTP सत्यापित करें',
    otp: '6 अंकों का OTP दर्ज करें',
    signIn: 'लॉगिन', logout: 'लॉग आउट',
    description: 'समस्या का विवरण दें',
    title: 'शिकायत का शीर्षक',
    department: 'विभाग',
    submit: 'शिकायत जमा करें',
    location: 'शिकायत का स्थान',
    gps: 'मेरा वर्तमान स्थान उपयोग करें',
    manual: 'अक्षांश / देशांतर मैन्युअल दर्ज करें',
    language: 'भाषा चुनें',
    ask: 'सार्वजनिक सेवाओं के बारे में पूछें…',
    send: 'भेजें',
    noComplaints: 'अभी कोई शिकायत नहीं',
    official: 'नागरिक सेवा पोर्टल',
    secure: 'सुरक्षित नागरिक प्रवेश'
  }
};

export default function App() {
  const [lang, setLang] = useState<Lang>(
    (localStorage.getItem('lang') as Lang) || 'en'
  );

  const t = words[lang];
  const localizedServices = getLocalizedServices(lang);

  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState<any>(null);
  const [profileForm, setProfileForm] = useState({
  name: '',
  email: '',
  phone: '',
  gender: ''
});

const [profileMessage, setProfileMessage] = useState('');
const [profileLoading, setProfileLoading] = useState(false);
  const [page, setPage] = useState('home');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [serviceSearch, setServiceSearch] = useState('');
  const [serviceCategory, setServiceCategory] = useState('All');
  const [servicePageTitle, setServicePageTitle] = useState('Identity & Documents');
  const [forgotStep, setForgotStep] = useState<'request' | 'reset' | ''>('');
  const [forgotPhone, setForgotPhone] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotPassword, setForgotPassword] = useState('');
  const [forgotConfirm, setForgotConfirm] = useState('');
  const [forgotDevOtp, setForgotDevOtp] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
  return localStorage.getItem('janseva-theme') === 'dark'
    ? 'dark'
    : 'light';
});

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    in_progress: 0,
    resolved: 0
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'otp'>('login');
  const [auth, setAuth] = useState({
    name: '', phone: '', password: '', otp: '', email: ''
  });
  const [devOtp, setDevOtp] = useState('');
  const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [passwordMessage, setPasswordMessage] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    department: 'Roads & Infrastructure',
    category: 'Roads',
    latitude: '',
    longitude: '',
    address: ''
  });

  const [nearby, setNearby] = useState<Nearby[]>([]);
  const [nearbyMediaUrls, setNearbyMediaUrls] = useState<Record<string, string>>({});
  const [nearbyPhotoStatus, setNearbyPhotoStatus] = useState<Record<string, 'loading' | 'unavailable'>>({});
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [evidencePreview, setEvidencePreview] = useState('');
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyCoords, setNearbyCoords] = useState({ latitude: '', longitude: '' });
  const [nearbyRadius, setNearbyRadius] = useState('1000');

  useEffect(() => {
    if (!evidenceFile) {
      setEvidencePreview('');
      return;
    }
    const previewUrl = URL.createObjectURL(evidenceFile);
    setEvidencePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [evidenceFile]);

  const chooseEvidence = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.');
      return;
    }
    setError('');
    setEvidenceFile(file);
  };
  const [auditReference, setAuditReference] = useState('');
  const [auditEvents, setAuditEvents] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  const [chat, setChat] = useState<{ q: string; a: string }[]>([]);
  const [chatBusy, setChatBusy] = useState(false);
  const [question, setQuestion] = useState('');
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const [voiceError, setVoiceError] = useState('');

  const call = async (path: string, options: any = {}) => {
    const res = await fetch(API + path, {
      ...options,
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });

    const data = await res.json().catch(() => ({
      detail: 'Server response error'
    }));

    if (!res.ok) {
      throw new Error(data.detail || 'Request failed');
    }

    return data;
  };

const saveProfile = async () => {
  setProfileMessage('');
  setProfileLoading(true);

  try {
    const result = await call('/api/profile', {
      method: 'PUT',
      body: JSON.stringify({
        name: profileForm.name,
        email: profileForm.email || null,
    
        gender: profileForm.gender || null
      })
    });

    setUser(result.user);

    setProfileForm({
      name: result.user.name || '',
      email: result.user.email || '',
      phone: result.user.phone || '',
      gender: result.user.gender || ''
    });

    setProfileMessage('Profile updated successfully!');
  } catch (err: any) {
    setProfileMessage(err.message || 'Unable to update profile.');
  } finally {
    setProfileLoading(false);
  }
};


const refresh = async () => {
  try {
    const [u, c, s] = await Promise.all([
      call('/api/auth/me'),
      call('/api/complaints'),
      call('/api/dashboard/summary')
    ]);

    setUser(u);

    setProfileForm({
      name: u.name || '',
      email: u.email || '',
      phone: u.phone || '',
      gender: u.gender || ''
    });

    setComplaints(c);
    setSummary(s);

  } catch (e: any) {
    setError(e.message);
  }
};
 
  useEffect(() => {
    localStorage.setItem('lang', lang);
    if (token) refresh();
  }, [token, lang]);

  useEffect(() => { if (token && page === 'alerts') loadNotifications(); }, [token, page]);
  useEffect(() => {
  localStorage.setItem('janseva-theme', theme);
  document.documentElement.setAttribute('data-theme', theme);
}, [theme]);

  const authSubmit = async (e: any) => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      if (authMode === 'register') {
        const d = await call('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ ...auth, language: lang })
        });

        setDevOtp(d.dev_otp || '');
        setAuthMode('otp');
      } else if (authMode === 'otp') {
        const d = await call('/api/auth/verify-otp', {
          method: 'POST',
          body: JSON.stringify({
            phone: auth.phone,
            otp: auth.otp
          })
        });

        localStorage.setItem('token', d.access_token);
        setToken(d.access_token);
        setUser(d.user);
      } else {
        const d = await call('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            phone: auth.phone,
            password: auth.password
          })
        });

        localStorage.setItem('token', d.access_token);
        setToken(d.access_token);
        setUser(d.user);
      }
    } catch (e: any) {
      if (
        authMode === 'login' &&
        e.message.includes('Verify your mobile number')
      ) {
        setAuthMode('otp');
        setAuth(prev => ({ ...prev, otp: '' }));
        setDevOtp('');
        setError('Your account needs verification. Click Resend OTP to generate a new demo OTP.');
      } else {
        setError(e.message);
      }
    } finally {
      setBusy(false);
    }
  };

const resendRegistrationOTP = async () => {
  setBusy(true);
  setError('');

  try {
    const d = await call('/api/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({
        phone: auth.phone.trim()
      })
    });

    setDevOtp(d.dev_otp || '');
    setAuth(prev => ({ ...prev, otp: '' }));

    if (!d.dev_otp) {
      setError(d.message || 'Unable to generate a demo OTP.');
    }
  } catch (e: any) {
    setError(e.message || 'Could not resend OTP.');
  } finally {
    setBusy(false);
  }
};


  const openServiceCategory = (title: string) => {
    const map: Record<string, string> = {
      'Identity & Documents': 'Certificates & Identity',
      'Schemes & Benefits': 'Schemes & Benefits',
      'Bills & Payments': 'Bills & Payments',
      'Transport': 'Transport',
      'Healthcare': 'Healthcare',
      'Education & Jobs': 'Education & Jobs',
      'Agriculture': 'Land & Agriculture',
      'Property & Municipal': 'Government',
      'Safety & Disaster': 'Government',
      'Government Updates': 'Government',
      'Citizen Help Centres': 'Government',
      'My Service History': 'All'
    };
    setServicePageTitle(title);
    setServiceCategory(map[title] || 'All');
    setServiceSearch('');
    setPage('service-category');
  };

  const requestPasswordReset = async (e: any) => {
  e.preventDefault();
  setBusy(true);
  setForgotMessage('');
  setError('');

  try {
    const d = await call('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ phone: forgotPhone })
    });

    setForgotDevOtp(d.dev_otp || '');
    setForgotStep('reset');
    setForgotMessage(
      d.message || 'If this mobile number is registered, a verification code has been sent.'
    );
  } catch (err: any) {
    setForgotMessage(err.message || 'Could not request password recovery.');
  } finally {
    setBusy(false);
  }
};

const resendForgotOTP = async () => {
  setBusy(true);
  setForgotMessage('');

  try {
    const d = await call('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ phone: forgotPhone })
    });

    setForgotDevOtp(d.dev_otp || '');
    setForgotOtp('');
    setForgotMessage(d.message || 'A new recovery OTP has been generated.');
  } catch (err: any) {
    setForgotMessage(err.message || 'Could not resend OTP.');
  } finally {
    setBusy(false);
  }
};
  const confirmPasswordReset = async (e: any) => {
    e.preventDefault(); setBusy(true); setForgotMessage('');
    if (forgotPassword.length < 8 || forgotPassword !== forgotConfirm) {
      setForgotMessage(forgotPassword.length < 8 ? 'Use at least 8 characters.' : 'Passwords do not match.'); setBusy(false); return;
    }
    try {
      const d = await call('/api/auth/reset-password', { method:'POST', body:JSON.stringify({phone:forgotPhone,otp:forgotOtp,new_password:forgotPassword}) });
      setForgotMessage(d.message || 'Password reset. You can now sign in.');
      setAuth({name:'',phone:forgotPhone,password:'',otp:'',email:''});
      setForgotStep(''); setForgotOtp(''); setForgotPassword(''); setForgotConfirm(''); setForgotDevOtp('');
    } catch (err:any) { setForgotMessage(err.message || 'Password reset failed.'); }
    finally { setBusy(false); }
  };

  const gps = () => {
    setError('');

    if (!navigator.geolocation) {
      setError('GPS is not supported by this browser.');
      return;
    }

    setBusy(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = String(position.coords.latitude);
        const longitude = String(position.coords.longitude);

        setForm(f => ({ ...f, latitude, longitude }));

        try {
          const params = new URLSearchParams({ latitude, longitude });
          const result = await call(
            '/api/location/reverse-geocode?' + params.toString()
          );

          setForm(f => ({
            ...f,
            latitude,
            longitude,
            address: result.address || result.display_name || f.address
          }));
        } catch (error: any) {
          setError('GPS coordinates captured, but address lookup failed. Please enter the landmark manually.');
        } finally {
          setBusy(false);
        }
      },
      (error) => {
        setBusy(false);
        if (error.code === 1) {
          setError('Location permission denied. Allow location access in your browser settings and try again.');
        } else if (error.code === 2) {
          setError('Your location could not be detected. Turn on GPS and try again.');
        } else if (error.code === 3) {
          setError('Location request timed out. Please try again.');
        } else {
          setError(error.message || 'Unable to get your location.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0
      }
    );
  };

  const loadNearby = async (coords = nearbyCoords, radius = nearbyRadius, category = 'All') => {
    if (!token || !coords.latitude || !coords.longitude) return;
    // Keep the exact coordinates used for the nearby search so photo URLs use the same location.
    setNearbyCoords(coords);
    setNearbyMediaUrls({});
    setNearbyPhotoStatus({});
    setNearbyLoading(true);
    try {
      const q = new URLSearchParams({ latitude: coords.latitude, longitude: coords.longitude, radius_m: radius, category });
      const d = await call('/api/complaints/nearby?' + q.toString());
      console.log("NEARBY COMPLAINTS:", d.matches);
      setNearby(d.matches || []);
    } catch (e: any) {
      setError(e.message || 'Unable to load nearby complaints.');
      setNearby([]);
    } finally { setNearbyLoading(false); }
  };

  const locateNearby = () => {
    if (!navigator.geolocation) { setError('Location is not supported by this browser.'); return; }
    navigator.geolocation.getCurrentPosition(position => {
      const coords = { latitude: String(position.coords.latitude), longitude: String(position.coords.longitude) };
      setNearbyCoords(coords);
      loadNearby(coords, nearbyRadius);
    }, () => setError('Location permission was denied or your location is unavailable. You can try again in browser settings.'), { enableHighAccuracy: true, timeout: 20000, maximumAge: 30000 });
  };

  const loadNotifications = async () => {
    try { const data = await call('/api/notifications'); setNotifications(data || []); }
    catch (e: any) { setError(e.message || 'Unable to load notifications.'); }
  };
  const markNotificationRead = async (id: number) => {
    try { await call(`/api/notifications/${id}/read`, { method: 'POST' }); setNotifications(items => items.map(n => n.id === id ? { ...n, is_read: true } : n)); }
    catch (e: any) { setError(e.message || 'Unable to update notification.'); }
  };

  const openAudit = async (reference: string) => {
    setAuditReference(reference);
    setPage('audit');
    try { const events = await call(`/api/complaints/${reference}/timeline`); setAuditEvents(events.events || []); }
    catch (e: any) { setError(e.message || 'Unable to load complaint history.'); setAuditEvents([]); }
  };const withdrawComplaint = async (reference: string) => {
  const confirmed = window.confirm(
    "Are you sure you want to withdraw this complaint?"
  );

  if (!confirmed) return;

  try {
    await call(`/api/complaints/${reference}/withdraw`, {
      method: 'POST'
    });

    alert("Complaint withdrawn successfully.");
    await refresh();
  } catch (e: any) {
    alert(e.message || "Unable to withdraw complaint.");
  }
};

  const supportNearby = async (reference: string) => {
    try {
      const d = await call(`/api/complaints/${reference}/support`, {
        method: 'POST'
      });

      setNearby(list =>
        list.map(x =>
          x.reference === reference
            ? {
                ...x,
                supported_by_me: true,
                support_count: d.support_count
              }
            : x
        )
      );
    } catch (e: any) {
      setError(e.message);
    }
  };

  useEffect(() => {
    setNearby([]);
    if (form.latitude && form.longitude) loadNearby({ latitude: form.latitude, longitude: form.longitude }, nearbyRadius, form.category);
  }, [form.latitude, form.longitude, form.category, token]);
  useEffect(() => {
    let cancelled = false;

    const loadNearbyPhotos = async () => {
      setNearbyMediaUrls({});
      // Try the signed-media endpoint for every nearby complaint. Some backend
      // responses omit has_media even when an evidence photo exists.
      const withPhotos = nearby;

      if (!token || !nearbyCoords.latitude || !nearbyCoords.longitude || withPhotos.length === 0) {
        setNearbyPhotoStatus({});
        return;
      }

      const initialStatus: Record<string, 'loading' | 'unavailable'> = {};
      withPhotos.forEach(item => { initialStatus[item.reference] = 'loading'; });
      setNearbyPhotoStatus(initialStatus);

      const photos = await Promise.all(
        withPhotos.map(async item => {
          try {
            const params = new URLSearchParams({
              latitude: nearbyCoords.latitude,
              longitude: nearbyCoords.longitude,
              radius_m: nearbyRadius,
              category: 'All'
            });
            const data = await call(
              `/api/complaints/${item.reference}/nearby-media-url?${params.toString()}`
            );
            if (!data?.url) throw new Error('Photo URL was not returned');
            return { reference: item.reference, url: data.url };
          } catch (error) {
            console.error(`Unable to load photo for ${item.reference}:`, error);
            return { reference: item.reference, url: '' };
          }
        })
      );

      if (!cancelled) {
        const urls: Record<string, string> = {};
        const statuses: Record<string, 'loading' | 'unavailable'> = {};
        photos.forEach(photo => {
          if (photo.url) urls[photo.reference] = photo.url;
          else statuses[photo.reference] = 'unavailable';
        });
        setNearbyMediaUrls(urls);
        setNearbyPhotoStatus(statuses);
      }
    };

    loadNearbyPhotos();
    return () => { cancelled = true; };
  }, [nearby, nearbyCoords.latitude, nearbyCoords.longitude, nearbyRadius, token]);

  const submitComplaint = async (e: any) => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const c = await call('/api/complaints', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          latitude: form.latitude ? Number(form.latitude) : null,
          longitude: form.longitude ? Number(form.longitude) : null
        })
      });

      const evidence = evidenceFile;

      if (evidence) {
        const fd = new FormData();
        fd.append('file', evidence);

        await call(`/api/complaints/${c.reference}/media`, {
          method: 'POST',
          body: fd
        });

        setEvidenceFile(null);
      }

      setComplaints([
  { ...c, has_media: Boolean(evidence) },
  ...complaints
]);

      setSummary(s => ({
        ...s,
        total: s.total + 1,
        pending: s.pending + 1
      }));

      setPage('issues');

      setForm({
        title: '',
        description: '',
        department: 'Roads & Infrastructure',
        category: 'Roads',
        latitude: '',
        longitude: '',
        address: ''
      });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  
const speak = (text: string) => {
  if (!('speechSynthesis' in window)) {
    setVoiceError('Voice output is not supported in this browser.');
    return;
  }

  window.speechSynthesis.cancel();

  const locale = voiceLanguages[lang];
  const languageCode = lang.toLowerCase();

  const voices = window.speechSynthesis.getVoices();

  // First try the exact language, then any voice
  // supporting the selected language.
  const voice =
    voices.find(v => v.lang.toLowerCase() === locale.toLowerCase()) ||
    voices.find(v => v.lang.toLowerCase().startsWith(languageCode + '-')) ||
    voices.find(v => v.lang.toLowerCase() === languageCode) ||
    voices.find(v => v.default) ||
    null;

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = voice?.lang || locale;

  if (voice) {
    utterance.voice = voice;
  }

  utterance.rate = 0.9;

  utterance.onerror = () => {
    setVoiceError('Unable to play the voice. Please try again.');
  };

  setVoiceError('');

  window.speechSynthesis.speak(utterance);
};


  const startVoice = (target: 'complaint' | 'assistant') => {
  setVoiceError('');

  const W = window as any;
  const SR = W.SpeechRecognition || W.webkitSpeechRecognition;

  if (!SR) {
    setVoiceError('Voice input is not supported. Please use Google Chrome.');
    return;
  }

  const rec = new SR();
  let finalTranscript = '';

  rec.continuous = false;
  rec.lang = voiceLanguages[lang];
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  rec.onstart = () => {
    setListening(true);
  };

  rec.onresult = (ev: any) => {
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      if (ev.results[i].isFinal) {
        finalTranscript += ev.results[i][0].transcript + ' ';
      }
    }
  };

  rec.onerror = (ev: any) => {
    setListening(false);
    setVoiceError('Voice recognition error: ' + ev.error);
  };

  rec.onend = () => {
    setListening(false);

    const text = finalTranscript.trim();

    if (!text) {
      setVoiceError('No speech was detected. Please try again.');
      return;
    }

    if (target === 'complaint') {
      setForm(f => ({
        ...f,
        description: f.description ? f.description + ' ' + text : text,
        title: f.title || text.slice(0, 70)
      }));
    } else {
      setQuestion(text);
    }
  };

  rec.start();
};

const askAI = async (e: any) => {
  e.preventDefault();

  if (!question.trim()) return;

  const q = question.trim();

  setQuestion('');
  setChatBusy(true);

  try {
    // Convert previous messages into backend history format
    const history = chat.flatMap(item => [
      {
        role: 'user',
        content: item.q
      },
      {
        role: 'assistant',
        content: item.a
      }
    ]);

    // Send current question and previous conversation
    const d = await call('/api/ai/assist', {
      method: 'POST',
      body: JSON.stringify({
        message: q,
        language: lang,
        history: history.slice(-10)
      })
    });

    // Save the new conversation
    setChat(previous => [
      ...previous,
      {
        q,
        a: d.answer || 'I could not create an answer. Please try again.'
      }
    ]);

    if (d.answer) {
      speak(d.answer);
    }

  } catch (e: any) {
    setChat(previous => [
      ...previous,
      {
        q,
        a: `JanSeva AI is unavailable right now: ${e.message}. Please check the backend and GEMINI_API_KEY configuration, then try again.`
      }
    ]);

  } finally {
    setChatBusy(false);
  }
};


  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    setComplaints([]);
  };

  const LanguageSelect = () => (
    <select
      aria-label="Choose language"
      value={lang}
      onChange={e => setLang(e.target.value as Lang)}
    >
      {languageOptions.map(option => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );

  if (!token || !user) {
    return (
      <div className="auth-wrap">
        <div className="auth-card">
          <div className="brand-mark logo-mark" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 12px' }}>
            <img
              src="/janseva-logo.png"
              alt="Jan Seva logo"
              style={{ width: '44px', height: '44px', objectFit: 'contain', display: 'block' }}
            />
          </div>

          <h2>
            {authMode === 'register'
              ? t.register
              : authMode === 'otp'
              ? t.verify
              : t.login}
          </h2>

          <p className="muted">{t.secure}</p>

          {forgotStep ? (
            <form className="stack" onSubmit={forgotStep === 'request' ? requestPasswordReset : confirmPasswordReset}>
              {forgotStep === 'request' ? <>
                <p className="muted">Enter the mobile number linked to your verified JanSeva account. We will send a one-time verification code if it is registered.</p>
                <label>Registered mobile number<input required minLength={10} value={forgotPhone} onChange={e=>setForgotPhone(e.target.value)} placeholder="10-digit mobile number" /></label>
                <button className="primary" disabled={busy}>{busy ? 'Please wait…' : 'Send recovery OTP'}</button>
              </> : <>
                <label>Verification OTP<input required maxLength={6} value={forgotOtp} onChange={e=>setForgotOtp(e.target.value)} placeholder="6-digit OTP" /></label>
                {forgotDevOtp && (
  <div className="dev-otp">
    <b>DEMO OTP:</b> {forgotDevOtp}
   <button
  type="button"
  onClick={() => navigator.clipboard.writeText(forgotDevOtp)}
  style={{
    padding: '5px 9px',
    fontSize: '11px',
    borderRadius: '7px',
    background: '#f3e8ed',
    color: '#6b2945',
    border: '1px solid #e5ccd7',
    cursor: 'pointer'
  }}
>
  Copy OTP
</button>
  </div>
)}
<button
  type="button"
  className="link-btn"
  onClick={resendForgotOTP}
  disabled={busy}
>
  {busy ? 'Please wait…' : 'Resend OTP'}
</button>
                <label>New password<input required minLength={8} type="password" value={forgotPassword} onChange={e=>setForgotPassword(e.target.value)} /></label>
                <label>Confirm new password<input required minLength={8} type="password" value={forgotConfirm} onChange={e=>setForgotConfirm(e.target.value)} /></label>
                <button className="primary" disabled={busy}>{busy ? 'Please wait…' : 'Reset password'}</button>
              </>}
              {forgotMessage && <p className="muted" role="status">{forgotMessage}</p>}
              <button type="button" className="link-btn" onClick={()=>{setForgotStep('');setForgotMessage('');setForgotDevOtp('');}}>Back to sign in</button>
            </form>
          ) : <>
          <form onSubmit={authSubmit} className="stack">
            {authMode === 'register' && (
              <>
                <label>
                  {t.name}
                  <input
                    required
                    value={auth.name}
                    onChange={e => setAuth({ ...auth, name: e.target.value })}
                  />
                </label>

                <label>
                  Email
                  <input
                    type="email"
                    value={auth.email}
                    onChange={e => setAuth({ ...auth, email: e.target.value })}
                  />
                </label>
              </>
            )}

            {authMode !== 'otp' && (
              <>
                <label>
                  {t.phone}
                  <input
                    required
                    minLength={10}
                    value={auth.phone}
                    onChange={e => setAuth({ ...auth, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                  />
                </label>

                <label>
                  {t.password}
                  <input
                    required
                    type="password"
                    minLength={8}
                    value={auth.password}
                    onChange={e => setAuth({ ...auth, password: e.target.value })}
                  />
                </label>

                <div className="captcha-note">
                  <ShieldCheck size={16} />
                  CAPTCHA verification can be enabled with reCAPTCHA keys.
                </div>
              </>
            )}

          
              



{authMode === 'otp' && (
  <>
    <label>
      {t.otp}
      <input
        required
        maxLength={6}
        value={auth.otp}
        onChange={e =>
          setAuth({ ...auth, otp: e.target.value })
        }
      />
    </label>

    {devOtp && (
      <div className="dev-otp">
        <div>
          <b>DEMO OTP:</b> {devOtp}
        </div>
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(devOtp)}
        >
          Copy OTP
        </button>
      </div>
    )}

    <button
      type="button"
      className="link-btn"
      onClick={resendRegistrationOTP}
      disabled={busy}
    >
      {busy ? 'Please wait…' : 'Resend OTP'}
    </button>
  </>
)}



          <button className="primary" disabled={busy}>
              {busy
                ? 'Please wait…'
                : authMode === 'register'
                ? t.sendOtp
                : authMode === 'otp'
                ? t.verify
                : t.signIn}
            </button>
          </form>
          {authMode === 'login' && <button type="button" className="link-btn" onClick={()=>{setForgotPhone(auth.phone);setForgotStep('request');setForgotMessage('');setError('');}}>Forgot password?</button>}
          </>}

          {error && <p className="error">{error}</p>}

          <button
            className="link-btn"
            onClick={() => {
              setError('');
              setAuthMode(authMode === 'login' ? 'register' : 'login');
            }}
          >
            {authMode === 'login'
              ? 'New citizen? Create an account'
              : 'Already registered? Sign in'}
          </button>

          <div className="language-row">
            <Languages size={17} />
            <LanguageSelect />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <style>{`
        .vidhana-banner{position:relative;display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:190px;margin:18px 0 24px;padding:26px 30px;border-radius:18px;color:#fff;background-image:linear-gradient(90deg,rgba(53,5,25,.82),rgba(67,9,33,.48) 58%,rgba(67,9,33,.16)),url('https://upload.wikimedia.org/wikipedia/commons/0/01/Vidhana_Soudha%2C_Bengaluru.jpg');background-size:cover;background-position:center 48%;box-shadow:0 10px 28px rgba(80,12,40,.18);overflow:hidden}
        .vidhana-banner-copy{position:relative;z-index:1;display:flex;flex-direction:column;gap:5px}.vidhana-banner-copy span{font-size:10px;letter-spacing:2px;opacity:.82}.vidhana-banner-copy strong{font-size:23px;letter-spacing:.4px}.vidhana-banner-copy small{font-size:12px;opacity:.92}.vidhana-banner-credit{position:absolute;right:12px;bottom:9px;font-size:9px;color:#fff;opacity:.85}.settings-action{width:100%;display:flex;align-items:center;gap:12px;text-align:left;cursor:pointer}.settings-action:hover{border-color:#9fc8d2;background:#f5fafb}.settings-action span{flex:1}.settings-action b{display:block}.security-note{padding:13px 15px;border-radius:12px;background:#fff7e8;border:1px solid #f0dfb8;color:#795a22;font-size:12px;line-height:1.55;margin:16px 0}
        .profile-menu{display:grid;gap:10px;margin:22px 0}.profile-menu-item{width:100%;display:flex;align-items:center;gap:13px;padding:15px;border:1px solid #e2e9ed;border-radius:13px;background:#fff;color:#18364b;text-align:left;cursor:pointer}.profile-menu-item>span:nth-child(2){display:flex;flex:1;flex-direction:column;gap:4px}.profile-menu-item small{color:#718398;font-size:12px}.profile-menu-emoji{width:40px;height:40px;display:grid;place-items:center;border-radius:12px;background:#edf5f4;font-size:20px}
        .settings-option{margin:16px 0;padding:16px;border:1px solid #e2e9ed;border-radius:13px;background:#fbfcfd}.settings-option p{margin:7px 0}.settings-option small{color:#718398;line-height:1.5}

        html[data-theme="dark"] body {
          background: #171116;
          color: #f5eaf0;
        }

        html[data-theme="dark"] .app-shell {
          background: #171116;
          color: #f5eaf0;
        }

        html[data-theme="dark"] .content {
          color: #f5eaf0;
        }

        html[data-theme="dark"] .profile-menu-item,
        html[data-theme="dark"] .settings-option,
        html[data-theme="dark"] .card,
        html[data-theme="dark"] .panel {
          background: #281c24;
          color: #f5eaf0;
          border-color: #543344;
        }

        html[data-theme="dark"] .profile-menu-item small,
        html[data-theme="dark"] .settings-option small,
        html[data-theme="dark"] p {
          color: #d0bac4;
        }

        html[data-theme="dark"] input,
        html[data-theme="dark"] select,
        html[data-theme="dark"] textarea {
          background: #281c24;
          color: #fff;
          border-color: #684456;
        }

        html[data-theme="dark"] .topbar,
        html[data-theme="dark"] .bottom-nav {
          background: #211720;
          border-color: #543344;
          color: #fff;
        }

        .floating-ai-button{width:48px!important;height:48px!important}
        @media(max-width:600px){.vidhana-banner{margin:12px 0 18px;padding:17px;border-radius:14px}.vidhana-banner-copy strong{font-size:19px}.vidhana-banner>svg{width:42px;height:42px;flex-shrink:0}}
      `}</style>
      <header className="topbar">
        <div className="brand">
          <img className="header-logo" src="/janseva-logo.png" alt="Jan Seva logo" />
          <div>
            <b>JAN SEVA</b>
            <small>Karnataka Citizen Service Portal</small>
          </div>
        </div>

        <div className="top-actions">
          <LanguageSelect />

          <button className="icon-btn" onClick={() => setPage('alerts')}>
            <Bell />
          </button>

          <button className="icon-btn" onClick={logout}>
            <LogOut />
          </button>
        </div>
      </header>

      <main className="content">
        <div className="welcome">
          <div>
            <h1>Welcome to Jan Seva,<br />{user.name.split(' ')[0].toUpperCase()}</h1>
          </div>

          <div className="welcome-seal">
            <Landmark size={36} />
            <small>ಸೇವೆ • ಸುಶಾಸನ</small>
          </div>
        </div>

        {page === 'home' && (
          <div className="vidhana-banner" role="img" aria-label="Photograph of Vidhana Soudha in Bengaluru">
            <div className="vidhana-banner-copy">
              <span>ಕರ್ನಾಟಕ • KARNATAKA</span>
              <strong>ಸೇವೆ • ಸಮರ್ಪಣೆ</strong>
              <small>Accessible public services for every citizen</small>
            </div>
            <span className="vidhana-banner-credit">Photo: Quantumtunneling / Wikimedia Commons · CC BY-SA 4.0</span>
          </div>
        )}

        {error && (
          <div className="error-banner" onClick={() => setError('')}>
            {error} ×
          </div>
        )}

        {page === 'home' && (
          <>
            <div className="section-head quick-services-head">
              <div><h2>Quick Services</h2></div>
              <button className="text-btn" onClick={() => setPage('explore')}>View All <ArrowRight size={15}/></button>
            </div>
            <div className="quick-services-grid">
              {[
                [FileText, 'Register Complaint', () => setPage('report'), 'rose'],
                [MapPin, 'Track Complaint', () => setPage('issues'), 'blue'],
                [Landmark, 'Apply for Certificates', () => setPage('explore'), 'gold'],
                [ShieldCheck, 'Welfare Schemes', () => setPage('explore'), 'green'],
                [WalletCards, 'Pay Govt. Fees', () => setPage('explore'), 'lavender'],
                [CalendarDays, 'Book Appointment', () => setPage('explore'), 'peach'],
                [FileText, 'Download Documents', () => setPage('explore'), 'lilac'],
                [Truck, 'More Services', () => setPage('explore'), 'cyan']
              ].map(([Icon, label, action, tone]: any) => (
                <button className="quick-service-card" key={label} onClick={action}>
                  <span className={'quick-service-icon ' + tone}><Icon size={25}/></span>
                  <b>{label}</b>
                </button>
              ))}
            </div>
            <button className="cleanliness-promo" onClick={() => { setForm(f => ({...f, department:'Sanitation', category:'Garbage Dumping'})); setPage('report'); }}>
              <span className="cleanliness-icon"><Trash2 size={25}/></span>
              <span><b>Garbage & Cleanliness</b><small>Report open dumping or request a cleanup</small></span>
              <ArrowRight size={20}/>
            </button>
            <button className="assistant-promo" onClick={() => setAssistantOpen(true)}>
              <img src="/janseva-ai-avatar.png" alt="" />
              <span><b>Need help?</b><small>Ask Jan Seva AI Assistant</small></span>
              <ArrowRight size={20}/>
            </button>

            <div className="section-head superapp-head">
              <div><h2>All Government Services</h2><p>Explore a unified citizen-service catalogue</p></div>
            </div>
            <div className="superapp-grid">
              {[
                ['Identity & Documents','Certificates, digital documents and application records','🪪','Access document services, check certificate applications and maintain a secure document list.'],
                ['Schemes & Benefits','Find welfare programmes and check eligibility','🎁','Discover state and central schemes, eligibility guidance, required documents and application steps.'],
                ['Bills & Payments','Utilities, property tax and government fees','💳','View bill information, payment instructions and receipts through authorized payment integrations.'],
                ['Transport','Licences, vehicles and public transport','🚌','Find transport services, licence-related information, public transport updates and reporting options.'],
                ['Healthcare','Hospitals, appointments and health services','🏥','Find public hospitals, health programmes, appointment information and emergency resources.'],
                ['Education & Jobs','Scholarships, recruitment and skill programmes','🎓','Explore scholarships, government vacancies, exams, training and application deadlines.'],
                ['Agriculture','Farmer schemes, advisories and rural services','🌾','Access agriculture programmes, crop advisories, insurance information and rural grievance services.'],
                ['Property & Municipal','Property, permits and local civic services','🏛️','Find municipal services such as property tax, permits, trade licences and local requests.'],
                ['Safety & Disaster','Emergency resources and public alerts','🛟','Access emergency contacts, disaster alerts and public-safety reporting information.'],
                ['Government Updates','Notices, deadlines and verified announcements','📢','Browse public notices, department announcements, service updates and important deadlines.'],
                ['Citizen Help Centres','Assisted service access and support','🤝','Locate assisted-service options and learn how to get help completing a government application.'],
                ['My Service History','Applications, requests and service activity','📂','A unified view of your submitted requests, available application status and service history.']
              ].map(([name,desc,emoji]) => <button className="superapp-card" key={name} onClick={()=>openServiceCategory(name)}><span className="superapp-emoji">{emoji}</span><strong>{name}</strong><small>{desc}</small><span className="service-open">Explore <ArrowRight size={14}/></span></button>)}
            </div>

            <div className="section-head">
              <div>
                <h2>{t.recent}</h2>
                <p>Your latest submissions</p>
              </div>

              <button className="text-btn" onClick={() => setPage('issues')}>
                View all <ArrowRight size={15} />
              </button>
            </div>

            <ComplaintList items={complaints.slice(0, 3)} empty={t.noComplaints} token={token} />
          </>
        )}

        {page === 'report' && (
          <section className="panel">
            <h2>{t.report}</h2>
            <p className="muted">
              Share details so the appropriate department can review your issue.
            </p>

            <form onSubmit={submitComplaint} className="stack">
              <label>
                {t.title}
                <input
                  required
                  minLength={4}
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                />
              </label>

              <label>
                {t.department}
                <select
                  value={form.department}
                  onChange={e => setForm({ ...form, department: e.target.value })}
                >
                  {[
                    'Roads & Infrastructure', 'Water Supply', 'Electricity',
                    'Healthcare', 'Sanitation', 'Drainage & Sewerage',
                    'Transport', 'Education', 'Environment',
                    'Public Safety', 'Housing', 'Agriculture', 'Other'
                  ].map(x => <option key={x}>{x}</option>)}
                </select>
              </label>

              <label>
                Issue category
                <select
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                >
                  {[
                    'Roads', 'Water Supply', 'Electricity', 'Sanitation',
                    'Garbage Dumping', 'Open-space Waste', 'Overflowing Bin',
                    'Missed Garbage Collection', 'Request Municipal Cleanup',
                    'Drainage', 'Streetlights', 'Healthcare', 'Transport',
                    'Education', 'Environment', 'Public Safety', 'Other'
                  ].map(x => <option key={x}>{x}</option>)}
                </select>
              </label>

              <label>
                {t.description}
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                />
              </label>

              <div className="voice-panel">
                <div>
                  <b>Voice-based complaint</b>
                  <small>
                    Speak in your selected language. Voice availability depends on browser support.
                  </small>
                </div>

                <button
                  type="button"
                  className={listening ? 'voice-btn listening' : 'voice-btn'}
                  onClick={() => startVoice('complaint')}
                >
                  <span className="voice-pulse">●</span>
                  {listening ? 'Listening…' : 'Speak Complaint'}
                </button>

                {voiceError && <small className="error">{voiceError}</small>}
              </div>

              <div className="location-box">
                <div className="location-title">
                  <MapPin /> <b>{t.location}</b>
                </div>

                <button type="button" className="outline" onClick={gps}>
                  <LocateFixed size={17} /> {t.gps}
                </button>

                <div className="two-col">
                  <label>
                    Latitude
                    <input
                      value={form.latitude}
                      onChange={e => setForm({ ...form, latitude: e.target.value })}
                      placeholder="e.g. 12.9716"
                    />
                  </label>

                  <label>
                    Longitude
                    <input
                      value={form.longitude}
                      onChange={e => setForm({ ...form, longitude: e.target.value })}
                      placeholder="e.g. 77.5946"
                    />
                  </label>
                </div>

                <label>
                  Landmark / address
                  <input
                    value={form.address}
                    onChange={e => setForm({ ...form, address: e.target.value })}
                    placeholder="Street, area, landmark"
                  />
                </label>

                <small className="muted">
                  {t.manual}. GPS is captured only after your permission.
                </small>

                {form.latitude && form.longitude && (
                  <div className="map-link">
                    <MapPin size={15} /> Coordinates captured ·
                    <a
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.openstreetmap.org/?mlat=${form.latitude}&mlon=${form.longitude}#map=17/${form.latitude}/${form.longitude}`}
                    >
                      Preview on map
                    </a>
                  </div>
                )}
              </div>

              {form.latitude && form.longitude && (
                <div className="nearby-support-panel">
                  <div className="nearby-heading">
                    <div>
                      <b>I'm facing this too</b>
                      <small>Open complaints of the same category nearby</small>
                    </div>
                    <span className="nearby-radius">{nearbyRadius} m</span>
                  </div>

                  {nearbyLoading ? (
                    <p className="muted">Checking nearby reports…</p>
                  ) : nearby.length === 0 ? (
                    <p className="muted">
                      No matching open complaints nearby. You can submit a new complaint.
                    </p>
                  ) : (
                    nearby.map(n => (
                      <div className="nearby-card" key={n.reference}>
                        <div className="nearby-card-top">
                          <b>{n.title}</b>
                          <span>{n.distance_m} m away</span>
                        </div>
                        {n.has_media ? (
                          <div className="nearby-photo-section" style={{marginTop: 12}}>
                            {nearbyMediaUrls[n.reference] ? (
                              <>
                                <img
                                  src={nearbyMediaUrls[n.reference]}
                                  alt={`Evidence for ${n.title}`}
                                  loading="lazy"
                                  onError={() => {
                                    setNearbyMediaUrls(current => {
                                      const next = { ...current };
                                      delete next[n.reference];
                                      return next;
                                    });
                                    setNearbyPhotoStatus(current => ({...current, [n.reference]: 'unavailable'}));
                                  }}
                                  style={{width:'100%', maxHeight:220, objectFit:'cover', borderRadius:12, display:'block'}}
                                />
                                <button
                                  type="button"
                                  className="secondary small"
                                  style={{marginTop:8}}
                                  onClick={() => window.open(nearbyMediaUrls[n.reference], '_blank', 'noopener,noreferrer')}
                                >
                                  <ExternalLink size={15} /> View Photo
                                </button>
                              </>
                            ) : nearbyPhotoStatus[n.reference] === 'loading' ? (
                              <p className="muted">Loading complaint photo…</p>
                            ) : (
                              <p className="muted">Photo is attached, but it could not be loaded right now.</p>
                            )}
                          </div>
                        ) : (
                          <p className="muted" style={{marginTop:10}}>No photo attached to this complaint.</p>
                        )}
                        <small>{n.department} · {n.status}</small>

                        <div className="nearby-actions">
                          <span>👥 {n.support_count} citizens support this</span>

                          <button
                            type="button"
                            className={n.supported_by_me ? 'support-btn supported' : 'support-btn'}
                            disabled={n.supported_by_me}
                            onClick={() => supportNearby(n.reference)}
                          >
                            {n.supported_by_me ? 'Supported ✓' : "I'm facing this too"}
                          </button>
                        </div>
                      </div>
                    ))
                  )}

                  <small className="privacy-note">
                    Citizen names, phone numbers and personal information are not displayed.
                    Supporting a complaint is optional.
                  </small>
                </div>
              )}

              <div className="evidence-picker">
                <label>Photo evidence (optional)</label>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  hidden
                  onChange={e => {
                    chooseEvidence(e.target.files?.[0]);
                    e.currentTarget.value = '';
                  }}
                />
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  hidden
                  onChange={e => {
                    chooseEvidence(e.target.files?.[0]);
                    e.currentTarget.value = '';
                  }}
                />
                <div className="evidence-actions">
                  <button type="button" className="secondary small" onClick={() => cameraInputRef.current?.click()}>
                    <LocateFixed size={15} /> Take Photo
                  </button>
                  <button type="button" className="secondary small" onClick={() => galleryInputRef.current?.click()}>
                    <ExternalLink size={15} /> Choose from Gallery
                  </button>
                </div>
                {evidenceFile && (
                  <div className="evidence-preview">
                    {evidencePreview && (
                      <img src={evidencePreview} alt="Selected complaint evidence preview" style={{ width: '100%', maxWidth: 280, maxHeight: 200, objectFit: 'cover', borderRadius: 12 }} />
                    )}
                    <p>{evidenceFile.name}</p>
                    <button type="button" className="secondary small" onClick={() => setEvidenceFile(null)}>Remove photo</button>
                  </div>
                )}
              </div>

              <button className="primary" disabled={busy}>
                {busy ? 'Submitting…' : t.submit}
              </button>
            </form>
          </section>
        )}

        {page === 'issues' && (
          <section>
            <div className="section-head">
              <div>
                <h2>{t.issues}</h2>
                <p>Track the status of your submissions</p>
              </div>

              <button className="primary small" onClick={() => setPage('report')}>
                <Plus size={16} /> New complaint
              </button>
            </div>

            <ComplaintList
  items={complaints.filter(c => c.status !== "Withdrawn")}
  empty={t.noComplaints}
  onAudit={openAudit}
  onDelete={withdrawComplaint}
  token={token}
/>
          </section>
        )}

        {page === 'nearby' && (
          <section className="panel">
            <div className="section-head"><div><h2>Nearby Complaints</h2><p>Public reports near your current location. Personal details are never shown.</p></div></div>
            <div className="nearby-heading" style={{flexWrap:'wrap',gap:10}}>
              <button className="primary" type="button" onClick={locateNearby}><LocateFixed size={17}/> Use my current location</button>
              <select aria-label="Search radius" value={nearbyRadius} onChange={e=>{setNearbyRadius(e.target.value); if(nearbyCoords.latitude) loadNearby(nearbyCoords,e.target.value);}}>
                <option value="100">100 metres</option><option value="500">500 metres</option><option value="1000">1 kilometre</option><option value="5000">5 kilometres</option>
              </select>
              <button className="outline" type="button" disabled={!nearbyCoords.latitude || nearbyLoading} onClick={()=>loadNearby()}>Refresh</button>
            </div>
            {nearbyCoords.latitude && <p className="muted">Location: {Number(nearbyCoords.latitude).toFixed(5)}, {Number(nearbyCoords.longitude).toFixed(5)}</p>}
            {nearbyLoading ? (
              <p className="muted">Loading nearby reports…</p>
            ) : !nearbyCoords.latitude ? (
              <div className="empty-state">Share your location to find public complaints nearby. Location permission is used only for this search.</div>
            ) : nearby.length === 0 ? (
              <div className="empty-state">No open complaints found within this radius.</div>
            ) : (
              <div className="complaint-list">
                {nearby.map(n => (
                  <article className="nearby-card" key={n.reference}>
                    <div className="nearby-card-top">
                      <b>{n.title}</b>
                      <span>{n.distance_m} m away</span>
                    </div>
                    <p>{n.description}</p>
                    {nearbyMediaUrls[n.reference] ? (
                      <div className="nearby-photo-section" style={{marginTop:12}}>
                        <img
                          src={nearbyMediaUrls[n.reference]}
                          alt={`Evidence for ${n.title}`}
                          loading="lazy"
                          onError={() => {
                            setNearbyMediaUrls(current => {
                              const next = {...current};
                              delete next[n.reference];
                              return next;
                            });
                            setNearbyPhotoStatus(current => ({...current, [n.reference]:'unavailable'}));
                          }}
                          style={{width:'100%', maxWidth:420, maxHeight:240, objectFit:'cover', borderRadius:12, display:'block'}}
                        />
                        <button
                          type="button"
                          className="secondary small"
                          style={{marginTop:8}}
                          onClick={() => window.open(nearbyMediaUrls[n.reference], '_blank', 'noopener,noreferrer')}
                        >
                          <ExternalLink size={15} /> View Photo
                        </button>
                      </div>
                    ) : nearbyPhotoStatus[n.reference] === 'loading' ? (
                      <p className="muted" style={{marginTop:10}}>Loading complaint photo…</p>
                    ) : nearbyPhotoStatus[n.reference] === 'unavailable' ? (
                      <p className="muted" style={{marginTop:10}}>Photo could not be loaded for this complaint.</p>
                    ) : n.has_media ? (
                      <p className="muted" style={{marginTop:10}}>Photo is attached, but its link is not available.</p>
                    ) : null}
                    <small>{n.category} · {n.department} · {n.status}</small>
                    <div className="nearby-actions">
                      <span>👥 {n.support_count} supporters</span>
                      <button type="button" disabled={n.supported_by_me} className={n.supported_by_me?'support-btn supported':'support-btn'} onClick={()=>supportNearby(n.reference)}>
                        {n.supported_by_me?'Supported ✓':"I'm facing this too"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
            <p className="privacy-note">Nearby results use complaint coordinates saved with the report. Approximate distances are calculated by the server.</p>
          </section>
        )}

        {page === 'audit' && (
          <section className="panel">
            <div className="section-head"><div><h2>Complaint Tracking & Audit</h2><p>Chronological events recorded for your complaint.</p></div><button className="outline" onClick={()=>setPage('issues')}>Back to My Issues</button></div>
            <b>{auditReference}</b>
            {!auditEvents.length ? <div className="empty-state" style={{marginTop:16}}>No recorded updates are available yet. New events will appear here when the responsible system records them.</div> : <ol className="audit-timeline">{auditEvents.map((event,i)=><li key={i}><b>{event.event}</b>{event.status && <span className="status-pill">{event.status}</span>}<p>{event.remarks || 'No additional remarks'}</p><small>{event.created_at ? new Date(event.created_at).toLocaleString() : ''}</small></li>)}</ol>}
            <button className="outline" style={{marginTop:18}} onClick={()=>openAudit(auditReference)}>Refresh timeline</button>
          </section>
        )}

        {assistantOpen && (
          <div className="janseva-chat-overlay" onClick={() => setAssistantOpen(false)}>
          <section className="janseva-chat-window" onClick={e => e.stopPropagation()}>
            <style>{`
              .floating-ai-button{position:fixed!important;right:18px!important;bottom:calc(82px + env(safe-area-inset-bottom))!important;z-index:999!important;width:48px!important;height:48px!important;border-radius:50%!important;overflow:hidden!important;border:3px solid #fff!important;box-shadow:0 5px 18px rgba(0,0,0,.22)!important;background:#087e70!important;padding:0!important}.floating-ai-button img{width:100%!important;height:100%!important;object-fit:cover!important;border-radius:50%!important}.ai-online-dot{position:absolute!important;right:2px!important;bottom:2px!important;width:12px!important;height:12px!important;border-radius:50%!important;background:#22c55e!important;border:2px solid white!important}.janseva-chat-overlay{position:fixed;inset:0;z-index:1000;background:rgba(12,30,45,.25);display:flex;align-items:flex-end;justify-content:flex-end;padding:20px 20px 95px}.janseva-chat-window{width:min(390px,calc(100vw - 24px));max-height:min(680px,calc(100dvh - 110px));display:flex;flex-direction:column;padding:0!important;overflow:hidden;background:#efeae2!important;border:1px solid #dce5e8!important;border-radius:18px;box-shadow:0 8px 28px rgba(20,50,70,.08)}
              .janseva-chat-header{display:flex;align-items:center;gap:12px;padding:13px 18px;background:#075e54;color:#fff}.janseva-chat-close{order:4;margin-left:6px;border:0;background:transparent;color:#fff;font-size:26px;line-height:1;cursor:pointer}
              .janseva-chat-header img{width:44px;height:44px;object-fit:cover;border-radius:50%;background:#fff;border:2px solid rgba(255,255,255,.75)}
              .janseva-chat-header h2{margin:0;color:#fff;font:700 16px Manrope,sans-serif}
              .janseva-chat-header small{display:block;margin-top:3px;color:#d5eee8;font-size:11px}
              .janseva-chat-header .chat-language{margin-left:auto}
              .janseva-chat-header .chat-language select{max-width:125px;padding:8px;border:1px solid rgba(255,255,255,.35);border-radius:9px;background:#fff;color:#24445a;font-size:12px}
              .janseva-chat-messages{height:min(56vh,520px);min-height:220px;flex:1;overflow-y:auto;padding:20px clamp(12px,4vw,34px);background-color:#efeae2;background-image:radial-gradient(rgba(90,110,100,.07) .7px,transparent .7px);background-size:14px 14px}
              .janseva-chat-welcome{max-width:78%;margin:8px 0 18px;padding:12px 15px;background:#fff;border-radius:4px 14px 14px 14px;color:#29445a;font-size:13px;line-height:1.55;box-shadow:0 1px 2px rgba(0,0,0,.08)}
              .janseva-chat-pair{display:flex;flex-direction:column;gap:7px;margin:12px 0}
              .janseva-chat-bubble{max-width:min(82%,620px);padding:10px 13px;border-radius:12px;font-size:13px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;box-shadow:0 1px 2px rgba(0,0,0,.08)}
              .janseva-chat-user{align-self:flex-end;background:#d9fdd3;color:#244b3d;border-top-right-radius:3px}
              .janseva-chat-ai{align-self:flex-start;background:#fff;color:#29445a;border-top-left-radius:3px}
              .janseva-chat-compose{display:flex;align-items:center;gap:9px;padding:12px 14px;background:#f7f7f7;border-top:1px solid #e2e7e7}
              .janseva-chat-compose input{flex:1;min-width:0;height:46px;padding:0 17px;border:1px solid #dce4e8;border-radius:24px;background:#fff;font-size:14px;outline:none}
              .janseva-chat-compose input:focus{border-color:#168477;box-shadow:0 0 0 3px rgba(22,132,119,.10)}
              .janseva-chat-icon{width:44px;height:44px;flex:0 0 44px;display:grid;place-items:center;border:0;border-radius:50%;background:#e7eeee;color:#31586a}
              .janseva-chat-send{background:#087e70;color:#fff}
              .janseva-chat-footer{padding:9px 15px 13px;background:#f7f7f7;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
              .janseva-chat-footer small{color:#718398;font-size:11px}
              @media(max-width:600px){.floating-ai-button{position:fixed!important;right:18px!important;bottom:calc(82px + env(safe-area-inset-bottom))!important;z-index:999!important;width:48px!important;height:48px!important;border-radius:50%!important;overflow:hidden!important;border:3px solid #fff!important;box-shadow:0 5px 18px rgba(0,0,0,.22)!important;background:#087e70!important;padding:0!important}.floating-ai-button img{width:100%!important;height:100%!important;object-fit:cover!important;border-radius:50%!important}.ai-online-dot{position:absolute!important;right:2px!important;bottom:2px!important;width:12px!important;height:12px!important;border-radius:50%!important;background:#22c55e!important;border:2px solid white!important}.janseva-chat-overlay{padding:10px 10px calc(82px + env(safe-area-inset-bottom));}.janseva-chat-window{width:100%;max-height:calc(100dvh - 105px);border-radius:18px}.janseva-chat-messages{height:auto;min-height:200px;max-height:55dvh;padding:14px 11px}.janseva-chat-header{padding:11px 12px}.janseva-chat-header img{width:40px;height:40px}.janseva-chat-header h2{font-size:14px}.janseva-chat-header .chat-language select{max-width:95px}.janseva-chat-compose{padding:9px;gap:6px}.janseva-chat-icon{width:40px;height:40px;flex-basis:40px}.janseva-chat-compose input{height:42px;font-size:13px}}
            `}</style>
            <div className="janseva-chat-header">
              <button className="janseva-chat-close" type="button" onClick={() => setAssistantOpen(false)} aria-label="Close chatbot">×</button>
              <img src="/janseva-ai-avatar.png" alt="JanSeva AI Assistant" />
              <div>
                <h2>{t.assistant}</h2>
                <small>● Online · Multilingual citizen support</small>
              </div>
              <div className="chat-language"><LanguageSelect /></div>
            </div>

            <div className="janseva-chat-messages">
              {chat.length === 0 && (
                <div className="janseva-chat-welcome">
                  <b>Namaste! 🙏</b><br />
                  I can help you understand complaint procedures, departments and public services.
                  <br /><small>Choose your language and send a message to begin.</small>
                </div>
              )}

              {chat.map((x, i) => (
                <div className="janseva-chat-pair" key={i}>
                  <div className="janseva-chat-bubble janseva-chat-user">{x.q}</div>
                  <div className="janseva-chat-bubble janseva-chat-ai">{x.a}</div>
                </div>
              ))}
              {chatBusy && <div className="janseva-chat-bubble janseva-chat-ai">JanSeva AI is preparing a response…</div>}
            </div>

            <form className="janseva-chat-compose" onSubmit={askAI}>
              <button
                type="button"
                className={listening ? 'janseva-chat-icon listening' : 'janseva-chat-icon'}
                title={listening ? 'Listening…' : 'Speak your message'}
                aria-label="Voice input"
                onClick={() => startVoice('assistant')}
              >
                <MessageCircle size={19} />
              </button>
              <input
                value={question}
                onChange={e => setQuestion(e.target.value)}
                placeholder={t.ask}
                aria-label="Message JanSeva"
              />
              <button className="janseva-chat-icon janseva-chat-send" aria-label={t.send} disabled={!question.trim() || chatBusy}>
                <Send size={18} />
              </button>
            </form>

            <div className="janseva-chat-footer">
              <small>AI suggestions are informational. Official authorities make final decisions.</small>
              <button type="button" className="outline" onClick={() => window.speechSynthesis?.cancel()}>
                Stop voice response
              </button>
            </div>
            {voiceError && <p className="error" style={{margin:12}}>{voiceError}</p>}
          </section>
          </div>
        )}

        {page === 'explore' && (
          <section className="official-services-page">
            <div className="section-head"><div><h2>Public Service Categories</h2><p>Choose a category to open its services directly.</p></div></div>
            <div className="superapp-grid">
              {['Identity & Documents','Schemes & Benefits','Bills & Payments','Transport','Healthcare','Education & Jobs','Agriculture','Property & Municipal','Safety & Disaster','Government Updates','Citizen Help Centres','My Service History'].map((name, i)=><button className="superapp-card" key={name} onClick={()=>openServiceCategory(name)}><span className="superapp-emoji">{['🪪','🎁','💳','🚌','🏥','🎓','🌾','🏛️','🛟','📢','🤝','📂'][i]}</span><strong>{name}</strong><span className="service-open">Open category <ArrowRight size={14}/></span></button>)}
            </div>
          </section>
        )}

        {page === 'service-category' && (
          <section className="official-services-page">
            <div className="section-head"><div><button className="text-btn" onClick={()=>setPage('home')}>← Back to Home</button><h2>{servicePageTitle}</h2><p>Services and official destinations for this category</p></div></div>
            <div className="service-search-wrap"><Search size={18}/><input aria-label="Search services" value={serviceSearch} onChange={e=>setServiceSearch(e.target.value)} placeholder="Search within this category…" /></div>
            <div className="official-service-grid">
              {localizedServices.filter(service => {
                // Filter with the canonical English category from officialServices.
                // The localized service.category is only for display; it must not
                // be compared with the English serviceCategory filter value.
                const original = officialServices.find(item => item.id === service.id);
                const categoryMatches = serviceCategory === 'All' || original?.category === serviceCategory;
                const searchText = `${service.title} ${service.description} ${service.category}`.toLocaleLowerCase();
                return categoryMatches && searchText.includes(serviceSearch.toLocaleLowerCase());
              }).map(service=>(
                <article className="official-service-card" key={service.id}><div className="official-service-card-top"><span className="official-service-icon">{service.icon}</span><span className="official-service-tag">External government portal</span></div><h3>{service.title}</h3><p>{service.description}</p><small>{service.category}</small><a className="service-link-btn" href={service.url} target="_blank" rel="noopener noreferrer">Open official portal <ExternalLink size={15}/></a></article>
              ))}
            </div>
            {localizedServices.filter(service => {
              const original = officialServices.find(item => item.id === service.id);
              const categoryMatches = serviceCategory === 'All' || original?.category === serviceCategory;
              const searchText = `${service.title} ${service.description} ${service.category}`.toLocaleLowerCase();
              return categoryMatches && searchText.includes(serviceSearch.toLocaleLowerCase());
            }).length===0 && <div className="empty-state">There are no verified external portal links in this category yet. JanSeva can show guidance here, but live applications require authorized integrations.</div>}
            <div className="service-demo-note"><ShieldCheck size={17}/> External portals are operated by their respective departments. JanSeva does not collect their passwords, OTPs or payments.</div>
          </section>
        )}

        {page === 'alerts' && (
          <section className="panel">
            <div className="section-head"><div><h2>{t.alerts}</h2><p>Updates stored for your citizen account.</p></div><button className="outline" onClick={loadNotifications}>Refresh</button></div>
            {notifications.length === 0 ? <div className="empty-state">No notifications yet. Complaint updates will appear here when recorded.</div> : <div className="complaint-list">{notifications.map(n=><article className="complaint-item" key={n.id} style={{opacity: n.is_read ? 0.72 : 1}}><b>{n.title}</b><p>{n.message}</p><small>{new Date(n.created_at).toLocaleString()}</small>{!n.is_read && <button className="outline" style={{marginLeft:12}} onClick={()=>markNotificationRead(n.id)}>Mark as read</button>}</article>)}</div>}
          </section>
        )}

        
{page === 'profile' && (
  <section className="panel">
    <h2>{t.profile}</h2>

    <div className="profile-row">
      <div className="avatar">
        {user?.name?.[0] || 'U'}
      </div>
      <div>
        <b>{user?.name}</b>
        <p className="muted">{user?.phone}</p>
        <small>{user?.email || 'No email added'}</small>
      </div>
    </div>

   

    <div className="profile-menu">
      {[
        ['personal-details', 'Personal Details', 'Manage your personal information', '👤'],
        ['activity', 'My Activity', 'Your submitted complaints and updates', '📋'],
        ['help', 'Help Centre', 'Guidance for using JanSeva', '🤝'],
        ['about', 'About JanSeva', 'Project information and accessibility', 'ℹ️'],
['settings', 'Settings', 'Theme, language and account security', '⚙️']
      ].map(([id, title, desc, emoji]) => (
        <button className="profile-menu-item" key={id} onClick={() => setPage(id)}>
          <span className="profile-menu-emoji">{emoji}</span>
          <span><b>{title}</b><small>{desc}</small></span>
          <ArrowRight size={17} />
        </button>
      ))}
    </div>

    <button className="outline logout-wide" onClick={logout}>
      <LogOut size={16} /> {t.logout}
    </button>
  </section>
)}





        


{page === 'personal-details' && (
  <section className="panel">
    <button
      className="text-btn"
      onClick={() => setPage('profile')}
    >
      ← Back to Profile
    </button>

    <h2>Personal Details</h2>
    <p className="muted">
      View and manage your personal information.
    </p>

    <div className="profile-edit-form">
      <h3>Personal Information</h3>

      <label>Full Name</label>
      <input
        value={profileForm.name}
        onChange={e => setProfileForm({...profileForm, name: e.target.value})}
        placeholder="Enter your name"
      />

      <label>Email Address</label>
      <input
        type="email"
        value={profileForm.email}
        onChange={e => setProfileForm({...profileForm, email: e.target.value})}
        placeholder="Enter your email"
      />

      <label>Gender</label>
      <select
        value={profileForm.gender}
        onChange={e => setProfileForm({...profileForm, gender: e.target.value})}
      >
        <option value="">Select gender</option>
        <option value="Female">Female</option>
        <option value="Male">Male</option>
        <option value="Other">Other</option>
        <option value="Prefer not to say">Prefer not to say</option>
      </select>

      <h3>Contact Information</h3>

      <div className="profile-info-item">
        <label>Registered Mobile Number</label>
        <p>{user?.phone || 'Not available'}</p>
        <small>Your registered number cannot be edited.</small>
      </div>

      <button
        className="primary"
        disabled={profileLoading}
        onClick={saveProfile}
      >
        {profileLoading ? 'Saving...' : 'Save Profile'}
      </button>

      {profileMessage && (
        <p role="status">{profileMessage}</p>
      )}
    </div>
  </section>
)}
{page === 'settings' && (

  <section className="panel">
    <button
      className="text-btn"
      onClick={() => setPage('profile')}
    >
      ← Back to Profile
    </button>

    <div style={{ marginBottom: 22 }}>
      <h2 style={{ marginBottom: 6 }}>Settings</h2>
      <p className="muted">
        Personalize your JanSeva experience and manage your account.
      </p>
    </div>

    {/* Appearance Settings */}
    <div className="settings-option">
      <b>🎨 Appearance</b>
      <p className="muted">
        Choose how JanSeva looks on your device.
      </p>

      <div
        style={{
          display: 'flex',
          gap: 10,
          marginTop: 14,
          flexWrap: 'wrap'
        }}
      >
        <button
          className={theme === 'light' ? 'primary' : 'outline'}
          onClick={() => setTheme('light')}
          aria-pressed={theme === 'light'}
        >
          ☀️ Light Theme
        </button>

        <button
          className={theme === 'dark' ? 'primary' : 'outline'}
          onClick={() => setTheme('dark')}
          aria-pressed={theme === 'dark'}
        >
          🌙 Dark Theme
        </button>
      </div>
    </div>

    {/* Language Settings */}
    <div className="settings-option">
      <b>🌐 Language</b>
      <p className="muted">
        Select your preferred language for the portal.
      </p>

      <div style={{ marginTop: 12 }}>
        <LanguageSelect />
      </div>
    </div>

    {/* Account Security */}
    <button
      className="settings-option settings-action"
      onClick={() => setPage('security')}
      style={{ marginTop: 18 }}
    >
      <ShieldCheck size={24} />

      <span>
        <b>Password & Account Security</b>
        <small>
          Change your password and manage account security.
        </small>
      </span>

      <ArrowRight size={20} />
    </button>
  </section>
)}


        {page === 'security' && (
          <section className="panel">
            <button className="text-btn" onClick={() => setPage('settings')}>← Back to Settings</button>
            <h2>Password & account security</h2>
            <p className="muted">Manage your JanSeva account credentials securely.</p>
            <div className="security-note">Your password is verified and updated securely by the JanSeva server.</div>
            <form className="stack" onSubmit={async (e) => {
              e.preventDefault(); setPasswordMessage('');
              if (passwordForm.new_password !== passwordForm.confirm_password) { setPasswordMessage('New passwords do not match.'); return; }
              if (passwordForm.new_password.length < 8) { setPasswordMessage('Use at least 8 characters for your new password.'); return; }
              try {
                const result = await call('/api/profile/change-password', { method:'POST', body: JSON.stringify({current_password:passwordForm.current_password,new_password:passwordForm.new_password}) });
                setPasswordMessage(result.message || 'Password changed successfully.');
                setPasswordForm({current_password:'',new_password:'',confirm_password:''});
              } catch (err:any) { setPasswordMessage(err.message || 'Unable to change password.'); }
            }}>
              <label>Current password<input required type="password" autoComplete="current-password" value={passwordForm.current_password} onChange={e=>setPasswordForm({...passwordForm,current_password:e.target.value})} placeholder="Enter current password" /></label>
              <label>New password<input required minLength={8} type="password" autoComplete="new-password" value={passwordForm.new_password} onChange={e=>setPasswordForm({...passwordForm,new_password:e.target.value})} placeholder="Enter new password" /></label>
              <label>Confirm new password<input required minLength={8} type="password" autoComplete="new-password" value={passwordForm.confirm_password} onChange={e=>setPasswordForm({...passwordForm,confirm_password:e.target.value})} placeholder="Confirm new password" /></label>
              <button className="primary" type="submit">Change password</button>
            </form>
            {passwordMessage && <p className="muted" role="status">{passwordMessage}</p>}
          </section>
        )}

        {page === 'activity' && (
          <section className="panel">
            <button className="text-btn" onClick={() => setPage('profile')}>← Back to Profile</button>
            <h2>My Activity</h2><p className="muted">Your complaint submissions and their latest available status.</p>
            <ComplaintList
              items={complaints}
              empty="You have not submitted any complaints yet."
              token={token}
            />
          </section>
        )}

        {page === 'help' && (
          <section className="panel">
            <button className="text-btn" onClick={() => setPage('profile')}>← Back to Profile</button>
            <h2>Help Centre</h2>
            <div className="settings-option"><b>How do I report an issue?</b><p className="muted">Choose Report an Issue, describe the problem, add a location if available, and submit.</p></div>
            <div className="settings-option"><b>How do I track a complaint?</b><p className="muted">Open My Issues to view the complaint reference and latest status returned by the server.</p></div>
            <div className="settings-option"><b>Can I use my voice?</b><p className="muted">Use the microphone option where supported. Speech recognition availability varies by browser and language.</p></div>
            <div className="settings-option"><b>Need assistance?</b><p className="muted">Contact the relevant local department or an authorized citizen help centre.</p></div>
          </section>
        )}

        {page === 'about' && (
          <section className="panel">
            <button className="text-btn" onClick={() => setPage('profile')}>← Back to Profile</button>
            <h2>About JanSeva</h2>
            <p>JanSeva is a multilingual citizen-service demonstration project designed to make grievance reporting and public-service information easier to access.</p>
            <div className="service-demo-note"><ShieldCheck size={17}/> This is an independent demonstration project, not an official Karnataka Government website. Live services require authorized integrations.</div>
            <p className="muted">Designed with accessibility, language choice and voice-assisted interaction in mind.</p>
          </section>
        )}
      </main>

      <nav className="bottom-nav">
        {[
          ['home', House, t.home],
          ['issues', ClipboardList, t.issues],
          ['nearby', LocateFixed, 'Nearby'],
          ['explore', Compass, t.explore],
          ['alerts', Bell, t.alerts],
          ['profile', UserRound, t.profile]
        ].map(([id, Icon, label]: any) => (
          <button
            key={id}
            className={page === id ? 'active' : ''}
            onClick={() => setPage(id)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <button
        className="floating-ai-button"
        onClick={() => setAssistantOpen(true)}
        aria-label="Open JanSeva AI Assistant"
      >
        <img src="/janseva-ai-avatar.png" alt="JanSeva AI" />
        <span className="ai-online-dot"></span>
      </button>
    </div>
  );
}

function Stat({ icon, label, value }: any) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div>
        <strong>{value}</strong>
        <small>{label}</small>
      </div>
    </div>
  );
}

function Action({ icon, title, desc, onClick }: any) {
  return (
    <button className="action-card" onClick={onClick}>
      <div className="action-icon">{icon}</div>
      <div>
        <b>{title}</b>
        <p>{desc}</p>
      </div>
      <ArrowRight className="action-arrow" size={17} />
    </button>
  );
}


function ComplaintList({ items, empty, onAudit, onDelete, token }: any) {
  const [mediaUrls, setMediaUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;

    const loadMedia = async () => {
      for (const c of items) {
        // Do not rely solely on has_media: older backend responses may omit
        // this field even when a photo exists. The endpoint safely returns 404
        // for complaints without evidence.
        if (mediaUrls[c.reference]) continue;

        try {
          const res = await fetch(
            `${API}/api/complaints/${c.reference}/media-url`,
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          if (!res.ok) continue;

          const data = await res.json();

          if (!cancelled && data.url) {
            setMediaUrls(prev => ({
              ...prev,
              [c.reference]: data.url
            }));
          }
        } catch (error) {
          console.error("Unable to load complaint photo:", error);
        }
      }
    };

    if (token) loadMedia();

    return () => {
      cancelled = true;
    };
  }, [items, token]);

  if (!items.length) {
    return (
      <div className="empty">
        <ClipboardList size={30} />
        <p>{empty}</p>
      </div>
    );
  }

  return (
    <div className="complaint-list">
      {items.map((c: Complaint) => (
        <div className="complaint-card" key={c.reference}>
          <div className="complaint-top">
            <span className="ref">{c.reference}</span>
            <span className={'status ' + c.status.toLowerCase().replaceAll(' ', '-')}>
              {c.status}
            </span>
          </div>

          <b>{c.title}</b>
          <p>{c.department}</p>
          <small>{new Date(c.created_at).toLocaleString()}</small>

          {c.has_media && mediaUrls[c.reference] && (
            <div style={{ marginTop: 14 }}>
              <img
                src={mediaUrls[c.reference]}
                alt="Complaint evidence"
                style={{
                  width: "100%",
                  maxWidth: 320,
                  height: 190,
                  objectFit: "cover",
                  borderRadius: 12,
                  border: "1px solid #eadbd7",
                  cursor: "pointer"
                }}
                onClick={() =>
                  window.open(
                    mediaUrls[c.reference],
                    "_blank",
                    "noopener,noreferrer"
                  )
                }
              />
              <p style={{ fontSize: 13, color: "#777", marginTop: 5 }}>
                Complaint photo · Click to view full size
              </p>
            </div>
          )}

          <button
            type="button"
            className="outline"
            style={{ marginTop: 10 }}
            onClick={() => onAudit(c.reference)}
          >
            <History size={14} /> Track & view audit
          </button>

          {c.status === "Submitted" && onDelete && (
            <button
              type="button"
              className="outline"
              style={{
                marginTop: 10,
                marginLeft: 8,
                color: "#dc2626",
                borderColor: "#dc2626"
              }}
              onClick={() => onDelete(c.reference)}
              title="Withdraw complaint"
            >
              <Trash2 size={14} /> Withdraw
            </button>
          )}

          {c.latitude && c.longitude && (
            <div className="map-link">
              <MapPin size={14} /> Location attached
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
