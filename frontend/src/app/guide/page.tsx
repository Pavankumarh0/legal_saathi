'use client';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/context/LanguageContext';
import { BookOpen, Scale, Shield, FileCheck, ArrowRight, Info } from 'lucide-react';
import Link from 'next/link';

const guideTranslations = {
  en: {
    header_badge: "Saathi Guide",
    header_title_part1: "Procedure for",
    header_title_part2: "Legal Agreements",
    header_desc: "Understand the standard procedures, documentation requirements, and step-by-step processes for common legal agreements in India.",
    sections: [
      {
        id: "student_loan",
        icon: BookOpen,
        color: "primary",
        title: "Student Loan",
        steps: [
          "Choose a bank (SBI) or apply via Vidya Lakshmi Portal",
          "Check eligibility (Indian citizen + confirmed admission)",
          "Collect documents (ID, marksheets, admission letter, income proof)",
          "Arrange co-applicant (parent/guardian)",
          "Decide loan amount",
          "Submit application (online/bank)",
          "Bank verifies documents",
          "Receive sanction letter",
          "Sign agreement & loan disbursed to college",
          "Start repayment after moratorium"
        ]
      },
      {
        id: "rental_agreement",
        icon: FileCheck,
        color: "emerald",
        title: "Rental Agreement",
        steps: [
          "Decide rent, deposit, duration, notice period",
          "Draft agreement (lawyer/NoBroker)",
          "Include details (names, address, rent, rules)",
          "Print on stamp paper",
          "Tenant & owner sign",
          "Get 2 witness signatures",
          "Register at sub-registrar office",
          "Pay stamp duty & registration fees",
          "Collect registered copy",
          "Keep safely"
        ]
      },
      {
        id: "house_buying",
        icon: Shield,
        color: "blue",
        title: "House Buying",
        steps: [
          "Decide budget & shortlist property",
          "Verify documents (title deed, EC, approvals)",
          "Negotiate price",
          "Pay token & sign agreement",
          "Apply for home loan (SBI/HDFC if needed)",
          "Bank verifies property",
          "Pay remaining amount",
          "Sign sale deed",
          "Register property + pay stamp duty",
          "Collect documents & take possession"
        ]
      },
      {
        id: "agricultural_land",
        icon: Scale,
        color: "orange",
        title: "Agricultural Land",
        steps: [
          "Decide budget & shortlist land",
          "Check RTC/Pahani (Bhoomi Karnataka)",
          "Verify zoning (agricultural use)",
          "Check title deed & EC",
          "Confirm seller ownership",
          "Negotiate price",
          "Pay token & sign agreement",
          "Arrange funds/loan",
          "Register sale deed",
          "Transfer mutation & update RTC"
        ]
      },
      {
        id: "auto_purchase",
        icon: FileCheck,
        color: "purple",
        title: "Automobile Purchase",
        steps: [
          "Decide budget & vehicle type",
          "Compare brands (Maruti, Tata)",
          "Test drive",
          "Check on-road price",
          "Arrange payment/loan (HDFC etc.)",
          "Submit documents",
          "Loan approval",
          "Vehicle registration (RTO)",
          "Get RC, insurance, invoice",
          "Take delivery"
        ]
      },
      {
        id: "fir_filing",
        icon: Scale,
        color: "red",
        title: "FIR Filing",
        steps: [
          "Collect incident details",
          "Visit police station / online FIR (CCTNS)",
          "Explain complaint clearly",
          "Submit evidence",
          "Police writes FIR",
          "Verify details carefully",
          "Sign FIR",
          "Take free copy",
          "FIR registered",
          "Follow up for updates"
        ]
      }
    ],
    info_title: "Adding Your Content",
    info_desc: "I have prepared this page structure for you. Once you provide the specific data for the agreements, I will populate these sections with meaningful steps, required documents, and legal tips.",
    info_btn: "Analyze Document"
  },
  hi: {
    header_badge: "साथी गाइड",
    header_title_part1: "के लिए प्रक्रिया",
    header_title_part2: "कानूनी समझौते",
    header_desc: "भारत में सामान्य कानूनी समझौतों के लिए मानक प्रक्रियाओं, दस्तावेज़ीकरण आवश्यकताओं और चरण-दर-चरण प्रक्रियाओं को समझें।",
    sections: [
      {
        id: "student_loan",
        icon: BookOpen,
        color: "primary",
        title: "छात्र ऋण (Student Loan)",
        steps: [
          "बैंक (SBI) चुनें या विद्या लक्ष्मी पोर्टल से आवेदन करें",
          "पात्रता जांचें (भारतीय नागरिक + प्रवेश पक्का)",
          "दस्तावेज़ जुटाएं (ID, मार्कशीट, एडमिशन लेटर, आय प्रमाण)",
          "सह-आवेदक (माता-पिता/अभिभावक) की व्यवस्था करें",
          "ऋण राशि तय करें",
          "आवेदन जमा करें (ऑनलाइन/बैंक)",
          "बैंक दस्तावेज़ों का सत्यापन करेगा",
          "स्वीकृति पत्र (Sanction letter) प्राप्त करें",
          "समझौते पर हस्ताक्षर करें व कॉलेज को ऋण वितरण",
          "मोरेटोरियम (छूट अवधि) के बाद किश्तें चुकाना शुरू करें"
        ]
      },
      {
        id: "rental_agreement",
        icon: FileCheck,
        color: "emerald",
        title: "किराया समझौता (Rental Agreement)",
        steps: [
          "किराया, डिपॉजिट, अवधि और नोटिस पीरियड तय करें",
          "समझौता ड्राफ्ट करें (वकील/नोब्रोकर के माध्यम से)",
          "विवरण जोड़ें (नाम, पता, किराया, नियम)",
          "स्टैंप पेपर पर प्रिंट करें",
          "किरायेदार और मालिक के हस्ताक्षर",
          "2 गवाहों के हस्ताक्षर लें",
          "सब-रजिस्ट्रार कार्यालय में पंजीकरण करें",
          "स्टांप ड्यूटी और पंजीकरण शुल्क का भुगतान करें",
          "पंजीकृत प्रति प्राप्त करें",
          "सुरक्षित रखें"
        ]
      },
      {
        id: "house_buying",
        icon: Shield,
        color: "blue",
        title: "घर खरीदना (House Buying)",
        steps: [
          "बजट तय करें और संपत्ति को शॉर्टलिस्ट करें",
          "दस्तावेज़ों का सत्यापन (टाइटल डीड, EC, अप्रूवल)",
          "कीमत पर बातचीत करें",
          "टोकन राशि का भुगतान करें और एग्रीमेंट साइन करें",
          "होम लोन (ज़रूरत हो तो) के लिए आवेदन करें",
          "बैंक संपत्ति का सत्यापन करेगा",
          "शेष राशि का भुगतान करें",
          "सेल डीड (Sale deed) पर हस्ताक्षर करें",
          "संपत्ति पंजीकृत करें और स्टांप ड्यूटी चुकाएं",
          "दस्तावेज़ प्राप्त करें और कब्ज़ा लें"
        ]
      },
      {
        id: "agricultural_land",
        icon: Scale,
        color: "orange",
        title: "कृषि भूमि (Agricultural Land)",
        steps: [
          "बजट तय करें और ज़मीन शॉर्टलिस्ट करें",
          "RTC/पहाणी (भूमि कर्नाटक) की जांच करें",
          "ज़ोनिंग जांचें (केवल कृषि उपयोग)",
          "टाइटल डीड और EC (Encumbrance Certificate) चेक करें",
          "विक्रेता के स्वामित्व की पुष्टि करें",
          "मूल्य पर बातचीत करें",
          "टोकन अमाउंट दें और एग्रीमेंट साइन करें",
          "फंड/लोन का इंतजाम करें",
          "सेल डीड का पंजीकरण",
          "म्यूटेशन ट्रांसफर और RTC अपडेट करें"
        ]
      },
      {
        id: "auto_purchase",
        icon: FileCheck,
        color: "purple",
        title: "वाहन खरीदना (Automobile Purchase)",
        steps: [
          "बजट और वाहन का प्रकार तय करें",
          "ब्रांड्स की तुलना करें (मारुति, टाटा आदि)",
          "टेस्ट ड्राइव लें",
          "ऑन-रोड कीमत की जांच करें",
          "भुगतान/ऋण की व्यवस्था करें",
          "दस्तावेज़ जमा करें",
          "लोन का अप्रूवल",
          "वाहन पंजीकरण (RTO)",
          "RC, बीमा और चालान लें",
          "डिलीवरी लें"
        ]
      },
      {
        id: "fir_filing",
        icon: Scale,
        color: "red",
        title: "FIR दर्ज करना (FIR Filing)",
        steps: [
          "घटना का विवरण इकट्ठा करें",
          "पुलिस स्टेशन जाएं / ऑनलाइन FIR (CCTNS) करें",
          "अपनी शिकायत स्पष्ट रूप से बताएं",
          "सबूत जमा करें",
          "पुलिस FIR लिखेगी",
          "विवरण ध्यान से जांचें",
          "FIR पर हस्ताक्षर करें",
          "निःशुल्क कॉपी लें",
          "FIR दर्ज हो गई है",
          "अपडेट्स के लिए संपर्क में रहें"
        ]
      }
    ],
    info_title: "अपनी सामग्री जोड़ना",
    info_desc: "मैंने आपके लिए यह पृष्ठ संरचना तैयार की है। जब आप समझौतों के लिए विशिष्ट डेटा प्रदान करेंगे, तो मैं इन खंडों में सार्थक चरण, आवश्यक दस्तावेज़ और कानूनी सुझाव भर दूंगा।",
    info_btn: "दस्तावेज़ का विश्लेषण करें"
  },
  kn: {
    header_badge: "ಸಾಥಿ ಮಾರ್ಗದರ್ಶಿ",
    header_title_part1: "ಕಾನೂನು ಒಪ್ಪಂದಗಳಿಗೆ",
    header_title_part2: "ಕಾರ್ಯವಿಧಾನಗಳು",
    header_desc: "ಭಾರತದಲ್ಲಿನ ಸಾಮಾನ್ಯ ಕಾನೂನು ಒಪ್ಪಂದಗಳಿಗೆ ಪ್ರಮಾಣಿತ ಕಾರ್ಯವಿಧಾನಗಳು, ದಾಖಲಾತಿ ಅಗತ್ಯತೆಗಳು ಮತ್ತು ಹಂತ-ಹಂತದ ಪ್ರಕ್ರಿಯೆಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.",
    sections: [
      {
        id: "student_loan",
        icon: BookOpen,
        color: "primary",
        title: "ವಿದ್ಯಾರ್ಥಿ ಸಾಲ (Student Loan)",
        steps: [
          "ಬ್ಯಾಂಕ್ ಆಯ್ಕೆ ಮಾಡಿ (SBI) ಅಥವಾ ವಿದ್ಯಾ ಲಕ್ಷ್ಮಿ ಪೋರ್ಟಲ್ ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ",
          "ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ (ಭಾರತೀಯ ಪ್ರಜೆ + ಪ್ರವೇಶ ಖಚಿತತೆ)",
          "ದಾಖಲೆಗಳನ್ನು ಸಂಗ್ರಹಿಸಿ (ID, ಅಂಕಪಟ್ಟಿ, ಪ್ರವೇಶ ಪತ್ರ, ಆದಾಯ ಪ್ರಮಾಣ ಪತ್ರ)",
          "ಸಹ-ಅರ್ಜಿದಾರರನ್ನು (ಪೋಷಕರು) ಸೇರಿಸಿ",
          "ಸಾಲದ ಮೊತ್ತವನ್ನು ನಿರ್ಧರಿಸಿ",
          "ಅರ್ಜಿಯನ್ನು ಸಲ್ಲಿಸಿ (ಆನ್ಲೈನ್/ಬ್ಯಾಂಕ್)",
          "ಬ್ಯಾಂಕ್ ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ",
          "ಮಂಜೂರಾತಿ ಪತ್ರವನ್ನು ಪಡೆಯಿರಿ",
          "ಒಪ್ಪಂದಕ್ಕೆ ಸಹಿ ಮಾಡಿ & ಸಾಲ ಕಾಲೇಜಿಗೆ ಪಾವತಿ",
          "ಮೊರಟೋರಿಯಂ ನಂತರ ಮರುಪಾವತಿ ಪ್ರಾರಂಭಿಸಿ"
        ]
      },
      {
        id: "rental_agreement",
        icon: FileCheck,
        color: "emerald",
        title: "ಬಾಡಿಗೆ ಒಪ್ಪಂದ (Rental Agreement)",
        steps: [
          "ಬಾಡಿಗೆ, ಠೇವಣಿ, ಅವಧಿ, ನೋಟಿಸ್ ಅವಧಿ ನಿರ್ಧರಿಸಿ",
          "ಕರಡು ಒಪ್ಪಂದ (ವಕೀಲರು/ಖಾಸಗಿ ಸೇವೆ)",
          "ವಿವರಗಳನ್ನು ಸೇರಿಸಿ (ಹೆಸರು, ವಿಳಾಸ, ನಿಯಮಗಳು)",
          "ಸ್ಟ್ಯಾಂಪ್ ಪೇಪರ್ ಮೇಲೆ ಪ್ರಿಂಟ್ ಮಾಡಿ",
          "ಬಾಡಿಗೆದಾರ ಮತ್ತು ಮಾಲೀಕನ ಸಹಿ",
          "2 ಸಾಕ್ಷಿಗಳ ಸಹಿ ಪಡೆಯಿರಿ",
          "ಉಪ-ನೋಂದಣಾಧಿಕಾರಿ ಕಚೇರಿಯಲ್ಲಿ ನೋಂದಣಿ",
          "ಸ್ಟ್ಯಾಂಪ್ ಡ್ಯೂಟಿ ಮತ್ತು ರಿಜಿಸ್ಟ್ರೇಶನ್ ಶುಲ್ಕ ಪಾವತಿಸಿ",
          "ನೋಂದಾಯಿತ ಪ್ರತಿಯನ್ನು ಪಡೆಯಿರಿ",
          "ಸುರಕ್ಷಿತವಾಗಿ ಇರಿಸಿ"
        ]
      },
      {
        id: "house_buying",
        icon: Shield,
        color: "blue",
        title: "ಮನೆ ಖರೀದಿ (House Buying)",
        steps: [
          "ಬಜೆಟ್ ನಿರ್ಧರಿಸಿ ಮತ್ತು ಆಸ್ತಿ ಹುಡುಕಿ",
          "ದಾಖಲೆಗಳ ಪರಿಶೀಲನೆ (ಟೈಟಲ್ ಡೀಡ್, EC, ಅನುಮೋದನೆಗಳು)",
          "ಬೆಲೆ ಮಾತುಕತೆ",
          "ಟೋಕನ್ ಪಾವತಿಸಿ ಮತ್ತು ಒಪ್ಪಂದಕ್ಕೆ ಸಹಿ ಮಾಡಿ",
          "ಗೃಹ ಸಾಲಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ (ಅಗತ್ಯವಿದ್ದರೆ)",
          "ಬ್ಯಾಂಕ್ ಆಸ್ತಿಯನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ",
          "ಉಳಿದ ಹಣವನ್ನು ಪಾವತಿಸಿ",
          "ಸೇಲ್ ಡೀಡ್‌ಗೆ ಸಹಿ ಮಾಡಿ",
          "ಆಸ್ತಿ ನೋಂದಣಿ + ಸ್ಟ್ಯಾಂಪ್ ಡ್ಯೂಟಿ ಪಾವತಿ",
          "ದಾಖಲೆಗಳು ಮತ್ತು ಸ್ವಾಧೀನ ಪಡೆಯಿರಿ"
        ]
      },
      {
        id: "agricultural_land",
        icon: Scale,
        color: "orange",
        title: "ಕೃಷಿ ಭೂಮಿ (Agricultural Land)",
        steps: [
          "ಬಜೆಟ್ ನಿರ್ಧರಿಸಿ ಮತ್ತು ಜಮೀನು ಹುಡುಕಿ",
          "RTC/ಪಹಣಿ (ಭೂಮಿ ಮುಖಾಂತರ) ಪರಿಶೀಲಿಸಿ",
          "ವಲಯ ಪರಿಶೀಲಿಸಿ (ಕೃಷಿಗೆ ಮಾತ್ರ ಮೀಸಲು)",
          "ಟೈಟಲ್ ಡೀಡ್ ಮತ್ತು EC ಪರಿಶೀಲಿಸಿ",
          "ಮಾರಾಟಗಾರನ ಮಾಲೀಕತ್ವವನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ",
          "ಬೆಲೆ ಮಾತುಕತೆ ನಡೆಸಿ",
          "ಟೋಕನ್ ನೀಡಿ ಒಪ್ಪಂದಕ್ಕೆ ಸಹಿ ಮಾಡಿ",
          "ಹಣ/ಸಾಲ ವ್ಯವಸ್ಥೆ",
          "ಸೇಲ್ ಡೀಡ್ ನೋಂದಣಿ",
          "ಮ್ಯುಟೇಶನ್ ವರ್ಗಾವಣೆ ಮತ್ತು RTC ಅಪ್‌ಡೇಟ್"
        ]
      },
      {
        id: "auto_purchase",
        icon: FileCheck,
        color: "purple",
        title: "ವಾಹನ ಖರೀದಿ (Automobile Purchase)",
        steps: [
          "ಬಜೆಟ್ ಮತ್ತು ವಾಹನದ ಪ್ರಕಾರ ನಿರ್ಧರಿಸಿ",
          "ಬ್ರ್ಯಾಂಡ್‌ಗಳನ್ನು ಹೋಲಿಕೆ ಮಾಡಿ",
          "ಟೆಸ್ಟ್ ಡ್ರೈವ್",
          "ಆನ್-ರೋಡ್ ಬೆಲೆ ಪರಿಶೀಲನೆ",
          "ಪಾವತಿ/ಸಾಲದ ವ್ಯವಸ್ಥೆ",
          "ದಾಖಲೆಗಳನ್ನು ಸಲ್ಲಿಸಿ",
          "ಸಾಲದ ಅನುಮೋದನೆ",
          "ವಾಹನ ನೋಂದಣಿ (RTO)",
          "RC, ವಿಮೆ, ಇನ್‌ವಾಯ್ಸ್ ಪಡೆಯಿರಿ",
          "ಡೆಲಿವರಿ ತೆಗೆದುಕೊಳ್ಳಿ"
        ]
      },
      {
        id: "fir_filing",
        icon: Scale,
        color: "red",
        title: "FIR ದಾಖಲಿಸುವಿಕೆ (FIR Filing)",
        steps: [
          "ಘಟನೆ ವಿವರಗಳನ್ನು ಸಂಗ್ರಹಿಸಿ",
          "ಪೊಲೀಸ್ ಠಾಣೆಗೆ ಭೇಟಿ / ಆನ್‌ಲೈನ್ FIR",
          "ದೂರನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ವಿವರಿಸಿ",
          "ಸಾಕ್ಷ್ಯ ಒದಗಿಸಿ",
          "ಪೊಲೀಸರು FIR ಬರೆಯುತ್ತಾರೆ",
          "ವಿವರಗಳನ್ನು ಎಚ್ಚರಿಕೆಯಿಂದ ಪರಿಶೀಲಿಸಿ",
          "FIR ಗೆ ಸಹಿ ಮಾಡಿ",
          "ಉಚಿತ ಪ್ರತಿಯನ್ನು ಪಡೆಯಿರಿ",
          "FIR ದಾಖಲಾತಿ ಪೂರ್ಣ",
          "ಅಪ್‌ಡೇಟ್‌ಗಳಿಗಾಗಿ ಸಂಪರ್ಕದಲ್ಲಿರಿ"
        ]
      }
    ],
    info_title: "ನಿಮ್ಮ ವಿಷಯವನ್ನು ಸೇರಿಸಲಾಗುತ್ತಿದೆ",
    info_desc: "ನಾನು ನಿಮಗಾಗಿ ಈ ಪುಟದ ರಚನೆಯನ್ನು ಸಿದ್ಧಪಡಿಸಿದ್ದೇನೆ. ಒಮ್ಮೆ ನೀವು ಒಪ್ಪಂದಗಳಿಗೆ ನಿರ್ದಿಷ್ಟ ಡೇಟಾವನ್ನು ಒದಗಿಸಿದರೆ, ನಾನು ಈ ವಿಭಾಗಗಳನ್ನು ಅರ್ಥಪೂರ್ಣ ಹಂತಗಳು, ಅಗತ್ಯ ದಾಖಲೆಗಳು ಮತ್ತು ಕಾನೂನು ಸಲಹೆಗಳೊಂದಿಗೆ ತುಂಬಿಸುತ್ತೇನೆ.",
    info_btn: "ದಾಖಲೆ ವಿಶ್ಲೇಷಣೆ"
  }
};

const colorClasses = {
  primary: {
    bg: "bg-primary-900/20",
    border: "border-primary-500/20",
    text: "text-primary-400",
    hoverBorder: "hover:border-primary-500/30",
    stepText: "text-primary-500"
  },
  emerald: {
    bg: "bg-emerald-900/20",
    border: "border-emerald-500/20",
    text: "text-emerald-400",
    hoverBorder: "hover:border-emerald-500/30",
    stepText: "text-emerald-500"
  },
  blue: {
    bg: "bg-blue-900/20",
    border: "border-blue-500/20",
    text: "text-blue-400",
    hoverBorder: "hover:border-blue-500/30",
    stepText: "text-blue-500"
  },
  orange: {
    bg: "bg-orange-900/20",
    border: "border-orange-500/20",
    text: "text-orange-400",
    hoverBorder: "hover:border-orange-500/30",
    stepText: "text-orange-500"
  },
  purple: {
    bg: "bg-purple-900/20",
    border: "border-purple-500/20",
    text: "text-purple-400",
    hoverBorder: "hover:border-purple-500/30",
    stepText: "text-purple-500"
  },
  red: {
    bg: "bg-red-900/20",
    border: "border-red-500/20",
    text: "text-red-400",
    hoverBorder: "hover:border-red-500/30",
    stepText: "text-red-500"
  }
};

export default function GuidePage() {
  const { language } = useLanguage();
  
  // fallback to 'en' if the current language code doesn't exist
  const currentLangCode = (language.code === 'hi' || language.code === 'kn') ? language.code : 'en';
  const content = guideTranslations[currentLangCode];

  return (
    <main className="min-h-screen bg-[#0a0a09] text-white">
      <Navbar />

      <div className="relative pt-32 pb-20 overflow-hidden">
        {/* Background Orbs */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-900/10 rounded-full blur-[120px] pointer-events-none translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-primary-600/5 rounded-full blur-[150px] pointer-events-none -translate-x-1/2 translate-y-1/2" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">  
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center px-4 py-2 bg-white/5 rounded-full border border-white/10 mb-6 backdrop-blur-md">
              <BookOpen className="w-4 h-4 text-primary-400 mr-2" />
              <span className="text-sm text-primary-300 font-medium tracking-widest uppercase">{content.header_badge}</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-medium text-white mb-6 tracking-tight">
              {content.header_title_part1} <br />
              <span className="italic font-serif text-primary-400">{content.header_title_part2}</span>
            </h1>
            <p className="text-lg text-gray-400 font-light leading-relaxed">    
              {content.header_desc}
            </p>
          </div>

          {/* Procedures Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">      
            {content.sections.map((section) => {
              const colorCls = colorClasses[section.color as keyof typeof colorClasses];
              // Ensure icon renders correctly from variable
              const Icon = section.icon;
              return (
                <div key={section.id} className={`group relative p-8 bg-white/5 border border-white/10 rounded-3xl ${colorCls.hoverBorder} transition-all duration-500 backdrop-blur-xl`}>
                  <div className={`w-12 h-12 ${colorCls.bg} border ${colorCls.border} rounded-2xl flex items-center justify-center mb-6`}>
                    <Icon className={`w-6 h-6 ${colorCls.text}`} />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wider">{section.title}</h3>
                  <ul className="space-y-3">
                    {section.steps.map((step, idx) => (
                      <li key={idx} className="flex gap-3 text-gray-400 text-sm font-light">
                        <span className={`${colorCls.stepText} font-medium`}>{idx + 1}.</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Info Banner */}
          <div className="bg-gradient-to-br from-primary-900/20 to-transparent border border-primary-500/20 rounded-3xl p-8 md:p-12 relative overflow-hidden">  
             <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
               <div className="p-4 bg-primary-900/30 rounded-full border border-primary-500/30">
                 <Info className="w-8 h-8 text-primary-400" />
               </div>
               <div>
                 <h2 className="text-2xl font-medium text-white mb-2">{content.info_title}</h2>
                 <p className="text-gray-400 font-light leading-relaxed max-w-2xl">
                   {content.info_desc}
                 </p>
               </div>
               <div className="md:ml-auto">
                 <Link
                   href="/start"
                   className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-full font-medium hover:bg-primary-500 transition-all shadow-lg hover:shadow-primary-500/20 text-center"
                 >
                   {content.info_btn}
                 </Link>
               </div>
             </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
