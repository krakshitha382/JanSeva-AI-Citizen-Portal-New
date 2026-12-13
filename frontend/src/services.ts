
export type Lang = 'en' | 'kn' | 'ta' | 'te' | 'ml' | 'hi';

export type OfficialService = {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  url: string;
};

type ServiceTranslation = {
  description: Record<Lang, string>;
  category: Record<Lang, string>;
};

const categoryTranslations: Record<string, Record<Lang, string>> = {
  'Certificates & Identity': {
    en: 'Certificates & Identity',
    kn: 'ಪ್ರಮಾಣಪತ್ರಗಳು ಮತ್ತು ಗುರುತು',
    ta: 'சான்றிதழ்கள் மற்றும் அடையாளம்',
    te: 'సర్టిఫికెట్లు మరియు గుర్తింపు',
    ml: 'സർട്ടിഫിക്കറ്റുകളും തിരിച്ചറിയലും',
    hi: 'प्रमाणपत्र और पहचान'
  },
  'Schemes & Benefits': {
    en: 'Schemes & Benefits',
    kn: 'ಯೋಜನೆಗಳು ಮತ್ತು ಸೌಲಭ್ಯಗಳು',
    ta: 'திட்டங்கள் மற்றும் நலன்கள்',
    te: 'పథకాలు మరియు ప్రయోజనాలు',
    ml: 'പദ്ധതികളും ആനുകൂല്യങ്ങളും',
    hi: 'योजनाएं और लाभ'
  },
  'Education & Jobs': {
    en: 'Education & Jobs',
    kn: 'ಶಿಕ್ಷಣ ಮತ್ತು ಉದ್ಯೋಗಗಳು',
    ta: 'கல்வி மற்றும் வேலைவாய்ப்பு',
    te: 'విద్య మరియు ఉద్యోగాలు',
    ml: 'വിദ്യാഭ്യാസവും ജോലികളും',
    hi: 'शिक्षा और नौकरियां'
  },
  Healthcare: {
    en: 'Healthcare',
    kn: 'ಆರೋಗ್ಯ ಸೇವೆಗಳು',
    ta: 'சுகாதாரம்',
    te: 'ఆరోగ్య సేవలు',
    ml: 'ആരോഗ്യ സംരക്ഷണം',
    hi: 'स्वास्थ्य सेवाएं'
  },
  'Land & Agriculture': {
    en: 'Land & Agriculture',
    kn: 'ಭೂಮಿ ಮತ್ತು ಕೃಷಿ',
    ta: 'நிலம் மற்றும் விவசாயம்',
    te: 'భూమి మరియు వ్యవసాయం',
    ml: 'ഭൂമിയും കൃഷിയും',
    hi: 'भूमि और कृषि'
  },
  Employment: {
    en: 'Employment',
    kn: 'ಉದ್ಯೋಗ',
    ta: 'வேலைவாய்ப்பு',
    te: 'ఉపాధి',
    ml: 'തൊഴിൽ',
    hi: 'रोजगार'
  },
  Government: {
    en: 'Government',
    kn: 'ಸರ್ಕಾರ',
    ta: 'அரசு',
    te: 'ప్రభుత్వం',
    ml: 'സർക്കാർ',
    hi: 'सरकार'
  },
  Transport: {
    en: 'Transport',
    kn: 'ಸಾರಿಗೆ',
    ta: 'போக்குவரத்து',
    te: 'రవాణా',
    ml: 'ഗതാഗതം',
    hi: 'परिवहन'
  },
  'Bills & Payments': {
    en: 'Bills & Payments',
    kn: 'ಬಿಲ್‌ಗಳು ಮತ್ತು ಪಾವತಿಗಳು',
    ta: 'கட்டணங்கள் மற்றும் பணம் செலுத்துதல்',
    te: 'బిల్లులు మరియు చెల్లింపులు',
    ml: 'ബില്ലുകളും പേയ്‌മെന്റുകളും',
    hi: 'बिल और भुगतान'
  }
};

const serviceTranslations: Record<string, ServiceTranslation> = {
  'seva-sindhu': {
    description: {
      en: 'Karnataka’s single-window portal for citizen and department services, including certificate applications.',
      kn: 'ಪ್ರಮಾಣಪತ್ರ ಅರ್ಜಿಗಳು ಸೇರಿದಂತೆ ನಾಗರಿಕ ಮತ್ತು ಇಲಾಖಾ ಸೇವೆಗಳಿಗಾಗಿ ಕರ್ನಾಟಕದ ಏಕಗವಾಕ್ಷಿ ಪೋರ್ಟಲ್.',
      ta: 'சான்றிதழ் விண்ணப்பங்கள் உட்பட குடிமக்கள் மற்றும் துறை சேவைகளுக்கான கர்நாடகாவின் ஒரே தள இணையதளம்.',
      te: 'సర్టిఫికెట్ దరఖాస్తులతో సహా పౌరులు మరియు శాఖల సేవల కోసం కర్ణాటక ఏకగవాక్ష పోర్టల్.',
      ml: 'സർട്ടിഫിക്കറ്റ് അപേക്ഷകൾ ഉൾപ്പെടെയുള്ള പൗര, വകുപ്പ് സേവനങ്ങൾക്കായുള്ള കർണാടകയുടെ ഏകജാലക പോർട്ടൽ.',
      hi: 'प्रमाणपत्र आवेदन सहित नागरिक और विभागीय सेवाओं के लिए कर्नाटक का एकल पोर्टल।'
    },
    category: categoryTranslations['Certificates & Identity']
  },
  'seva-one': {
    description: {
      en: 'Government of Karnataka citizen services and application-status access.',
      kn: 'ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ನಾಗರಿಕ ಸೇವೆಗಳು ಮತ್ತು ಅರ್ಜಿಯ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸುವ ಸೌಲಭ್ಯ.',
      ta: 'கர்நாடக அரசின் குடிமக்கள் சேவைகள் மற்றும் விண்ணப்ப நிலையை அறியும் வசதி.',
      te: 'కర్ణాటక ప్రభుత్వ పౌర సేవలు మరియు దరఖాస్తు స్థితిని తెలుసుకునే సౌకర్యం.',
      ml: 'കർണാടക സർക്കാർ പൗര സേവനങ്ങളും അപേക്ഷാ നില പരിശോധിക്കാനുള്ള സൗകര്യവും.',
      hi: 'कर्नाटक सरकार की नागरिक सेवाएं और आवेदन की स्थिति देखने की सुविधा।'
    },
    category: categoryTranslations['Certificates & Identity']
  },
  'uidai': {
    description: {
      en: 'Official Aadhaar information and online Aadhaar services.',
      kn: 'ಅಧಿಕೃತ ಆಧಾರ್ ಮಾಹಿತಿ ಮತ್ತು ಆನ್‌ಲೈನ್ ಆಧಾರ್ ಸೇವೆಗಳು.',
      ta: 'அதிகாரப்பூர்வ ஆதார் தகவல்கள் மற்றும் ஆன்லைன் ஆதார் சேவைகள்.',
      te: 'అధికారిక ఆధార్ సమాచారం మరియు ఆన్‌లైన్ ఆధార్ సేవలు.',
      ml: 'ഔദ്യോഗിക ആധാർ വിവരങ്ങളും ഓൺലൈൻ ആധാർ സേവനങ്ങളും.',
      hi: 'आधिकारिक आधार जानकारी और ऑनलाइन आधार सेवाएं।'
    },
    category: categoryTranslations['Certificates & Identity']
  },
  'digilocker': {
    description: {
      en: 'Access and share authentic digital documents and certificates.',
      kn: 'ಅಧಿಕೃತ ಡಿಜಿಟಲ್ ದಾಖಲೆಗಳು ಮತ್ತು ಪ್ರಮಾಣಪತ್ರಗಳನ್ನು ಪಡೆಯಿರಿ ಮತ್ತು ಹಂಚಿಕೊಳ್ಳಿ.',
      ta: 'உண்மையான டிஜிட்டல் ஆவணங்கள் மற்றும் சான்றிதழ்களைப் பெறவும் பகிரவும்.',
      te: 'అసలైన డిజిటల్ పత్రాలు మరియు సర్టిఫికెట్లను పొందండి మరియు పంచుకోండి.',
      ml: 'ആധികാരിക ഡിജിറ്റൽ രേഖകളും സർട്ടിഫിക്കറ്റുകളും ലഭ്യമാക്കുകയും പങ്കിടുകയും ചെയ്യുക.',
      hi: 'प्रामाणिक डिजिटल दस्तावेज़ और प्रमाणपत्र प्राप्त करें और साझा करें।'
    },
    category: categoryTranslations['Certificates & Identity']
  },
  'myscheme': {
    description: {
      en: 'Discover Central and State government schemes and review official eligibility and application guidance.',
      kn: 'ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ಸರ್ಕಾರದ ಯೋಜನೆಗಳನ್ನು ತಿಳಿದುಕೊಳ್ಳಿ ಮತ್ತು ಅರ್ಹತೆ ಹಾಗೂ ಅರ್ಜಿ ಮಾರ್ಗದರ್ಶನ ಪರಿಶೀಲಿಸಿ.',
      ta: 'மத்திய மற்றும் மாநில அரசுத் திட்டங்களைக் கண்டறிந்து தகுதி மற்றும் விண்ணப்ப வழிகாட்டுதலைப் பார்க்கவும்.',
      te: 'కేంద్ర మరియు రాష్ట్ర ప్రభుత్వ పథకాలను తెలుసుకుని అర్హత మరియు దరఖాస్తు మార్గదర్శకాలను చూడండి.',
      ml: 'കേന്ദ്ര, സംസ്ഥാന സർക്കാർ പദ്ധതികളും യോഗ്യതയും അപേക്ഷാ മാർഗനിർദേശങ്ങളും അറിയുക.',
      hi: 'केंद्र और राज्य सरकार की योजनाएं जानें और पात्रता तथा आवेदन संबंधी मार्गदर्शन देखें।'
    },
    category: categoryTranslations['Schemes & Benefits']
  },
  'nsp': {
    description: {
      en: 'Official portal for scholarship information, student registration and application status.',
      kn: 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಮಾಹಿತಿ, ವಿದ್ಯಾರ್ಥಿ ನೋಂದಣಿ ಮತ್ತು ಅರ್ಜಿ ಸ್ಥಿತಿಗಾಗಿ ಅಧಿಕೃತ ಪೋರ್ಟಲ್.',
      ta: 'உதவித்தொகை தகவல், மாணவர் பதிவு மற்றும் விண்ணப்ப நிலைக்கான அதிகாரப்பூர்வ தளம்.',
      te: 'స్కాలర్‌షిప్ సమాచారం, విద్యార్థి నమోదు మరియు దరఖాస్తు స్థితి కోసం అధికారిక పోర్టల్.',
      ml: 'സ്കോളർഷിപ്പ് വിവരങ്ങൾ, വിദ്യാർത്ഥി രജിസ്ട്രേഷൻ, അപേക്ഷാ നില എന്നിവയ്ക്കുള്ള ഔദ്യോഗിക പോർട്ടൽ.',
      hi: 'छात्रवृत्ति जानकारी, छात्र पंजीकरण और आवेदन की स्थिति के लिए आधिकारिक पोर्टल।'
    },
    category: categoryTranslations['Education & Jobs']
  },
  'ssp': {
    description: {
      en: 'Karnataka scholarship services. Check the portal for current scheme availability and eligibility.',
      kn: 'ಕರ್ನಾಟಕ ವಿದ್ಯಾರ್ಥಿವೇತನ ಸೇವೆಗಳು. ಪ್ರಸ್ತುತ ಯೋಜನೆಗಳ ಲಭ್ಯತೆ ಮತ್ತು ಅರ್ಹತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
      ta: 'கர்நாடக உதவித்தொகை சேவைகள். தற்போதைய திட்டங்கள் மற்றும் தகுதியைச் சரிபார்க்கவும்.',
      te: 'కర్ణాటక స్కాలర్‌షిప్ సేవలు. ప్రస్తుత పథకాల లభ్యత మరియు అర్హతను తనిఖీ చేయండి.',
      ml: 'കർണാടക സ്കോളർഷിപ്പ് സേവനങ്ങൾ. നിലവിലെ പദ്ധതികളുടെ ലഭ്യതയും യോഗ്യതയും പരിശോധിക്കുക.',
      hi: 'कर्नाटक छात्रवृत्ति सेवाएं। वर्तमान योजनाओं की उपलब्धता और पात्रता जांचें।'
    },
    category: categoryTranslations['Education & Jobs']
  },
  'education': {
    description: {
      en: 'Government of India education policies, programmes and official announcements.',
      kn: 'ಭಾರತ ಸರ್ಕಾರದ ಶಿಕ್ಷಣ ನೀತಿಗಳು, ಕಾರ್ಯಕ್ರಮಗಳು ಮತ್ತು ಅಧಿಕೃತ ಪ್ರಕಟಣೆಗಳು.',
      ta: 'இந்திய அரசின் கல்விக் கொள்கைகள், திட்டங்கள் மற்றும் அதிகாரப்பூர்வ அறிவிப்புகள்.',
      te: 'భారత ప్రభుత్వ విద్యా విధానాలు, కార్యక్రమాలు మరియు అధికారిక ప్రకటనలు.',
      ml: 'ഇന്ത്യാ സർക്കാരിന്റെ വിദ്യാഭ്യാസ നയങ്ങളും പരിപാടികളും ഔദ്യോഗിക അറിയിപ്പുകളും.',
      hi: 'भारत सरकार की शिक्षा नीतियां, कार्यक्रम और आधिकारिक घोषणाएं।'
    },
    category: categoryTranslations['Education & Jobs']
  },
  'pmjay': {
    description: {
      en: 'Official information about the national health assurance scheme and beneficiary services.',
      kn: 'ರಾಷ್ಟ್ರೀಯ ಆರೋಗ್ಯ ಭರವಸೆ ಯೋಜನೆ ಮತ್ತು ಫಲಾನುಭವಿಗಳ ಸೇವೆಗಳ ಅಧಿಕೃತ ಮಾಹಿತಿ.',
      ta: 'தேசிய சுகாதார காப்பீட்டுத் திட்டம் மற்றும் பயனாளிகள் சேவைகள் பற்றிய அதிகாரப்பூர்வ தகவல்கள்.',
      te: 'జాతీయ ఆరోగ్య భరోసా పథకం మరియు లబ్ధిదారుల సేవల గురించి అధికారిక సమాచారం.',
      ml: 'ദേശീയ ആരോഗ്യ പരിരക്ഷാ പദ്ധതിയെയും ഗുണഭോക്തൃ സേവനങ്ങളെയും കുറിച്ചുള്ള ഔദ്യോഗിക വിവരങ്ങൾ.',
      hi: 'राष्ट्रीय स्वास्थ्य आश्वासन योजना और लाभार्थी सेवाओं की आधिकारिक जानकारी।'
    },
    category: categoryTranslations.Healthcare
  },
  'esanjeevani': {
    description: {
      en: 'Government telemedicine service information and access.',
      kn: 'ಸರ್ಕಾರದ ಟೆಲಿಮೆಡಿಸಿನ್ ಸೇವೆಯ ಮಾಹಿತಿ ಮತ್ತು ಪ್ರವೇಶ.',
      ta: 'அரசு தொலை மருத்துவ சேவை தகவல்கள் மற்றும் அணுகல்.',
      te: 'ప్రభుత్వ టెలిమెడిసిన్ సేవల సమాచారం మరియు వినియోగం.',
      ml: 'സർക്കാർ ടെലിമെഡിസിൻ സേവന വിവരങ്ങളും പ്രവേശനവും.',
      hi: 'सरकारी टेलीमेडिसिन सेवा की जानकारी और उपयोग।'
    },
    category: categoryTranslations.Healthcare
  },
  'bhoomi': {
    description: {
      en: 'Karnataka land-records portal for official land-record services.',
      kn: 'ಅಧಿಕೃತ ಭೂ ದಾಖಲೆ ಸೇವೆಗಳಿಗಾಗಿ ಕರ್ನಾಟಕ ಭೂ ದಾಖಲೆ ಪೋರ್ಟಲ್.',
      ta: 'அதிகாரப்பூர்வ நிலப் பதிவு சேவைகளுக்கான கர்நாடக நிலப் பதிவுத் தளம்.',
      te: 'అధికారిక భూ రికార్డు సేవల కోసం కర్ణాటక భూ రికార్డుల పోర్టల్.',
      ml: 'ഔദ്യോഗിക ഭൂമി രേഖാ സേവനങ്ങൾക്കായുള്ള കർണാടക ഭൂമി രേഖാ പോർട്ടൽ.',
      hi: 'आधिकारिक भूमि रिकॉर्ड सेवाओं के लिए कर्नाटक भूमि रिकॉर्ड पोर्टल।'
    },
    category: categoryTranslations['Land & Agriculture']
  },
  'raitamitra': {
    description: {
      en: 'Agriculture department information and farmer-related services.',
      kn: 'ಕೃಷಿ ಇಲಾಖೆಯ ಮಾಹಿತಿ ಮತ್ತು ರೈತರಿಗೆ ಸಂಬಂಧಿಸಿದ ಸೇವೆಗಳು.',
      ta: 'வேளாண்மைத் துறை தகவல்கள் மற்றும் விவசாயிகளுக்கான சேவைகள்.',
      te: 'వ్యవసాయ శాఖ సమాచారం మరియు రైతులకు సంబంధించిన సేవలు.',
      ml: 'കൃഷി വകുപ്പ് വിവരങ്ങളും കർഷകർക്കുള്ള സേവനങ്ങളും.',
      hi: 'कृषि विभाग की जानकारी और किसानों से संबंधित सेवाएं।'
    },
    category: categoryTranslations['Land & Agriculture']
  },
  'ncs': {
    description: {
      en: 'Government employment and career services for jobseekers and employers.',
      kn: 'ಉದ್ಯೋಗಾಕಾಂಕ್ಷಿಗಳು ಮತ್ತು ಉದ್ಯೋಗದಾತರಿಗಾಗಿ ಸರ್ಕಾರಿ ಉದ್ಯೋಗ ಮತ್ತು ವೃತ್ತಿ ಸೇವೆಗಳು.',
      ta: 'வேலை தேடுபவர்கள் மற்றும் வேலை வழங்குபவர்களுக்கான அரசு வேலைவாய்ப்பு சேவைகள்.',
      te: 'ఉద్యోగార్థులు మరియు యజమానుల కోసం ప్రభుత్వ ఉపాధి మరియు కెరీర్ సేవలు.',
      ml: 'തൊഴിൽ അന്വേഷകർക്കും തൊഴിലുടമകൾക്കുമുള്ള സർക്കാർ തൊഴിൽ, കരിയർ സേവനങ്ങൾ.',
      hi: 'नौकरी चाहने वालों और नियोक्ताओं के लिए सरकारी रोजगार और करियर सेवाएं।'
    },
    category: categoryTranslations.Employment
  },
  'kpsc': {
    description: {
      en: 'Official KPSC recruitment notifications and examination information.',
      kn: 'ಅಧಿಕೃತ KPSC ನೇಮಕಾತಿ ಅಧಿಸೂಚನೆಗಳು ಮತ್ತು ಪರೀಕ್ಷಾ ಮಾಹಿತಿ.',
      ta: 'அதிகாரப்பூர்வ KPSC ஆட்சேர்ப்பு அறிவிப்புகள் மற்றும் தேர்வு தகவல்கள்.',
      te: 'అధికారిక KPSC నియామక ప్రకటనలు మరియు పరీక్షల సమాచారం.',
      ml: 'ഔദ്യോഗിക KPSC നിയമന അറിയിപ്പുകളും പരീക്ഷാ വിവരങ്ങളും.',
      hi: 'आधिकारिक KPSC भर्ती अधिसूचनाएं और परीक्षा संबंधी जानकारी।'
    },
    category: categoryTranslations.Employment
  },
  'karnataka-gov': {
    description: {
      en: 'Official Karnataka Government portal and department directory.',
      kn: 'ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಮತ್ತು ಇಲಾಖೆಗಳ ಪಟ್ಟಿ.',
      ta: 'கர்நாடக அரசின் அதிகாரப்பூர்வ இணையதளம் மற்றும் துறைப் பட்டியல்.',
      te: 'కర్ణాటక ప్రభుత్వ అధికారిక పోర్టల్ మరియు శాఖల జాబితా.',
      ml: 'കർണാടക സർക്കാരിന്റെ ഔദ്യോഗിക പോർട്ടലും വകുപ്പ് ഡയറക്ടറിയും.',
      hi: 'कर्नाटक सरकार का आधिकारिक पोर्टल और विभाग निर्देशिका।'
    },
    category: categoryTranslations.Government
  },
  'parivahan': {
    description: {
      en: 'Official vehicle and driving licence services and information.',
      kn: 'ಅಧಿಕೃತ ವಾಹನ ಮತ್ತು ಚಾಲನಾ ಪರವಾನಗಿ ಸೇವೆಗಳು ಹಾಗೂ ಮಾಹಿತಿ.',
      ta: 'அதிகாரப்பூர்வ வாகன மற்றும் ஓட்டுநர் உரிமச் சேவைகள் மற்றும் தகவல்கள்.',
      te: 'అధికారిక వాహన మరియు డ్రైవింగ్ లైసెన్స్ సేవలు మరియు సమాచారం.',
      ml: 'ഔദ്യോഗിക വാഹന, ഡ്രൈവിംഗ് ലൈസൻസ് സേവനങ്ങളും വിവരങ്ങളും.',
      hi: 'आधिकारिक वाहन और ड्राइविंग लाइसेंस सेवाएं तथा जानकारी।'
    },
    category: categoryTranslations.Transport
  },
  'karnataka-transport': {
    description: {
      en: 'State transport department information and citizen services.',
      kn: 'ರಾಜ್ಯ ಸಾರಿಗೆ ಇಲಾಖೆಯ ಮಾಹಿತಿ ಮತ್ತು ನಾಗರಿಕ ಸೇವೆಗಳು.',
      ta: 'மாநில போக்குவரத்துத் துறை தகவல்கள் மற்றும் குடிமக்கள் சேவைகள்.',
      te: 'రాష్ట్ర రవాణా శాఖ సమాచారం మరియు పౌర సేవలు.',
      ml: 'സംസ്ഥാന ഗതാഗത വകുപ്പ് വിവരങ്ങളും പൗര സേവനങ്ങളും.',
      hi: 'राज्य परिवहन विभाग की जानकारी और नागरिक सेवाएं।'
    },
    category: categoryTranslations.Transport
  },
  'karnataka-one': {
    description: {
      en: 'Citizen service centre information, utility bill and government service access.',
      kn: 'ನಾಗರಿಕ ಸೇವಾ ಕೇಂದ್ರಗಳ ಮಾಹಿತಿ, ಯುಟಿಲಿಟಿ ಬಿಲ್ ಮತ್ತು ಸರ್ಕಾರಿ ಸೇವೆಗಳ ಪ್ರವೇಶ.',
      ta: 'குடிமக்கள் சேவை மையங்கள், பயன்பாட்டு கட்டணங்கள் மற்றும் அரசு சேவைகள் பற்றிய தகவல்கள்.',
      te: 'పౌర సేవా కేంద్రాల సమాచారం, యుటిలిటీ బిల్లులు మరియు ప్రభుత్వ సేవల వినియోగం.',
      ml: 'പൗര സേവന കേന്ദ്രങ്ങൾ, യൂട്ടിലിറ്റി ബില്ലുകൾ, സർക്കാർ സേവനങ്ങൾ എന്നിവയുടെ വിവരങ്ങൾ.',
      hi: 'नागरिक सेवा केंद्रों, उपयोगिता बिलों और सरकारी सेवाओं की जानकारी।'
    },
    category: categoryTranslations['Bills & Payments']
  },
  'npci-bbps': {
    description: {
      en: 'Information about the interoperable bill payment system. Use your biller’s official channel to pay.',
      kn: 'ಪರಸ್ಪರ ಸಂಪರ್ಕಿತ ಬಿಲ್ ಪಾವತಿ ವ್ಯವಸ್ಥೆಯ ಮಾಹಿತಿ. ಪಾವತಿಗಾಗಿ ನಿಮ್ಮ ಬಿಲ್ ನೀಡುವವರ ಅಧಿಕೃತ ಮಾರ್ಗ ಬಳಸಿ.',
      ta: 'ஒருங்கிணைந்த கட்டண முறையைப் பற்றிய தகவல்கள். பணம் செலுத்த உங்கள் பில் வழங்குநரின் அதிகாரப்பூர்வ வழியைப் பயன்படுத்தவும்.',
      te: 'ఇంటర్‌ఆపరబుల్ బిల్ చెల్లింపు వ్యవస్థ గురించి సమాచారం. చెల్లింపుకు మీ బిల్లర్ అధికారిక మార్గాన్ని ఉపయోగించండి.',
      ml: 'പരസ്പരം ബന്ധിപ്പിച്ച ബിൽ പേയ്‌മെന്റ് സംവിധാനത്തെക്കുറിച്ചുള്ള വിവരങ്ങൾ. പണമടയ്ക്കാൻ ബില്ലറുടെ ഔദ്യോഗിക മാർഗം ഉപയോഗിക്കുക.',
      hi: 'एकीकृत बिल भुगतान प्रणाली की जानकारी। भुगतान के लिए अपने बिलर के आधिकारिक माध्यम का उपयोग करें।'
    },
    category: categoryTranslations['Bills & Payments']
  },
  'bbmp': {
    description: {
      en: 'Bengaluru municipal services and civic information.',
      kn: 'ಬೆಂಗಳೂರು ನಗರಪಾಲಿಕೆ ಸೇವೆಗಳು ಮತ್ತು ನಾಗರಿಕ ಮಾಹಿತಿ.',
      ta: 'பெங்களூரு மாநகராட்சி சேவைகள் மற்றும் குடிமைத் தகவல்கள்.',
      te: 'బెంగళూరు మున్సిపల్ సేవలు మరియు పౌర సమాచారం.',
      ml: 'ബെംഗളൂരു മുനിസിപ്പൽ സേവനങ്ങളും നഗരകാര്യ വിവരങ്ങളും.',
      hi: 'बेंगलुरु नगरपालिका सेवाएं और नागरिक जानकारी।'
    },
    category: categoryTranslations.Government
  }
};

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

export function getLocalizedCategory(
  category: string,
  lang: Lang
): string {
  return categoryTranslations[category]?.[lang] ?? category;
}

export function getLocalizedServices(lang: Lang): OfficialService[] {
  return officialServices.map(service => {
    const translation = serviceTranslations[service.id];

    return {
      ...service,
      description: translation?.description[lang] ?? service.description,
      category: service.category
    };
  });
}
