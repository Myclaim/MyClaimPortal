/*
 * Everything the chat assistant says, in English and Hindi.
 * Keep the two languages in step: change a fee, a number of days or a phone
 * number in both.
 */
export const TOPICS = ['recover', 'documents', 'time', 'fee', 'nri'];

export const CHAT = {
  en: {
    name: 'MyClaim Assistant',
    online: 'Online · Typically replies instantly',
    bubble: '💬 Have a query? Ask us!',
    openLabel: 'Open MyClaim Chat Assistant',
    close: 'Close chat',
    send: 'Send',
    placeholder: 'Type your question...',
    powered: 'Powered by',
    ask: {
      recover: 'How do I recover IEPF shares?',
      documents: 'What documents are needed?',
      time: 'How long does recovery take?',
      fee: 'Is there any upfront fee?',
      nri: 'NRI claim process?',
    },
    say: {
      welcome: `👋 Hello! I'm the **MyClaim India Assistant**.\n\nI can help you with questions about recovering unclaimed shares, dividends, IEPF claims, and more.\n\nHow can I help you today?`,
      hello: `Hello! 😊 How can I help you today?\n\nYou can ask about IEPF claims, documents, time, fees or NRI claims.`,
      recover: `Great question! To recover shares from IEPF:\n\n1. Identify your unclaimed shares\n2. File IEPF-5 form online\n3. Submit physical documents to the company's RTA\n4. IEPF authority reviews & transfers\n\nWe handle this entire process for you! Would you like a free consultation? 😊`,
      documents: `Typically you'll need:\n\n📄 PAN Card\n📄 Aadhaar Card\n📄 Bank passbook / cancelled cheque\n📄 Original share certificates (if any)\n📄 Death certificate (for transmission)\n\nOur team will guide you with the exact list for your specific case!`,
      time: `Timeline depends on the type of claim:\n\n⏱ Unclaimed Dividends: 30-60 days\n⏱ IEPF Share Claims: 60-90 days\n⏱ Transmission cases: 45-75 days\n\nWe keep you updated at every step. Complex cases may take longer.`,
      fee: `No upfront fees! 🎉\n\nWe work on a **success-fee model** — you pay only when we successfully recover your funds.\n\nNo recovery = No fee. Completely risk-free for you!`,
      nri: `We've served clients in 6+ countries! 🌍\n\nFor NRIs, the entire process can be done:\n✅ Remotely via email & video calls\n✅ No need to visit India in most cases\n✅ Special NRI documentation handled\n\nCall or WhatsApp us at +91 85110 00454`,
      other: `Thanks for reaching out! 😊\n\nFor personalized assistance, please:\n📞 Call: +91 85110 00454\n💬 WhatsApp: +91 85110 00454\n📧 Email: info@myclaimindia.com\n\nOur recovery experts will get back to you within 24 hours!`,
    },
  },
  hi: {
    name: 'MyClaim सहायक',
    online: 'ऑनलाइन · आमतौर पर तुरंत जवाब',
    bubble: '💬 कोई सवाल है? हमसे पूछें!',
    openLabel: 'MyClaim चैट सहायक खोलें',
    close: 'चैट बंद करें',
    send: 'भेजें',
    placeholder: 'अपना सवाल लिखें...',
    powered: 'सेवा:',
    ask: {
      recover: 'IEPF से शेयर वापस कैसे पाएँ?',
      documents: 'कौन से दस्तावेज़ चाहिए?',
      time: 'कितना समय लगता है?',
      fee: 'क्या कोई अग्रिम शुल्क है?',
      nri: 'NRI क्लेम की प्रक्रिया?',
    },
    say: {
      welcome: `👋 नमस्ते! मैं **MyClaim India सहायक** हूँ।\n\nअनक्लेम्ड शेयर, डिविडेंड, IEPF क्लेम और ऐसे दूसरे सवालों में मैं आपकी मदद कर सकता हूँ।\n\nबताइए, आपको किस बात में मदद चाहिए?`,
      hello: `नमस्ते! 😊 आपको किस बात में मदद चाहिए?\n\nआप IEPF क्लेम, दस्तावेज़, समय, शुल्क या NRI क्लेम के बारे में पूछ सकते हैं।`,
      recover: `IEPF से शेयर वापस पाने के कदम:\n\n1. अपने अनक्लेम्ड शेयर पता करें\n2. IEPF-5 फ़ॉर्म ऑनलाइन भरें\n3. कंपनी के RTA को कागज़ी दस्तावेज़ जमा करें\n4. IEPF प्राधिकरण जाँच करके शेयर ट्रांसफर करता है\n\nयह पूरी प्रक्रिया हम आपके लिए संभालते हैं! क्या आप मुफ़्त सलाह लेना चाहेंगे? 😊`,
      documents: `आमतौर पर ये दस्तावेज़ चाहिए:\n\n📄 पैन कार्ड\n📄 आधार कार्ड\n📄 बैंक पासबुक / कैंसिल चेक\n📄 मूल शेयर सर्टिफिकेट (अगर हों)\n📄 मृत्यु प्रमाणपत्र (ट्रांसमिशन के लिए)\n\nआपके मामले के लिए सही सूची हमारी टीम बताएगी!`,
      time: `समय क्लेम के प्रकार पर निर्भर करता है:\n\n⏱ अनक्लेम्ड डिविडेंड: 30-60 दिन\n⏱ IEPF शेयर क्लेम: 60-90 दिन\n⏱ ट्रांसमिशन के मामले: 45-75 दिन\n\nहम हर कदम पर आपको जानकारी देते हैं। जटिल मामलों में ज़्यादा समय लग सकता है।`,
      fee: `कोई अग्रिम शुल्क नहीं! 🎉\n\nहम **सफलता शुल्क** पर काम करते हैं: आप तभी भुगतान करते हैं जब हम आपकी राशि सफलतापूर्वक वापस दिलाते हैं।\n\nरिकवरी नहीं = शुल्क नहीं। आपके लिए कोई जोखिम नहीं!`,
      nri: `हमने 6+ देशों के ग्राहकों को सेवा दी है! 🌍\n\nNRI के लिए पूरी प्रक्रिया ऐसे हो सकती है:\n✅ ईमेल और वीडियो कॉल से, दूर बैठे\n✅ ज़्यादातर मामलों में भारत आने की ज़रूरत नहीं\n✅ NRI के खास दस्तावेज़ हम संभालते हैं\n\nकॉल या WhatsApp करें: +91 85110 00454`,
      other: `संपर्क करने के लिए धन्यवाद! 😊\n\nअपने मामले में मदद के लिए:\n📞 कॉल: +91 85110 00454\n💬 WhatsApp: +91 85110 00454\n📧 ईमेल: info@myclaimindia.com\n\nहमारे विशेषज्ञ 24 घंटे के अंदर आपसे संपर्क करेंगे!`,
    },
  },
};

// What a typed question is about: English, Hindi, or Hindi in English letters. First match wins.
const ABOUT = [
  ['other', /\b(contact|phone|whats ?app|call|e-?mail|address|baat kar\w*)\b|संपर्क|फ़ोन|फोन|कॉल|व्हाट्सएप|ईमेल|बात कर/],
  ['fee', /\b(fees?|charges?|costs?|price|pay|payment|upfront|kharcha?|shulk|(paisa|paise|rupaye) (lag|de)\w*|kitn[ae] (paisa|paise|rupaye))\b|फीस|फ़ीस|शुल्क|खर्च|ख़र्च|चार्ज|(पैसा|पैसे) (लग|दे)|कितन[ेा] (पैसा|पैसे)/],
  ['documents', /\b(documents?|docs?|papers?|kyc|pan|aadh?aa?r|ka+ga[jz]\w*|dasta?ve[jz]\w*)\b|दस्तावे|कागज|काग़ज़|कागज़|डॉक्यूमेंट|आधार|पैन/],
  ['time', /\b(time|how long|days?|months?|when|timeline|duration|kab|samay|din|mahin[ae]|waqt)\b|समय|कितने दिन|दिन|महीन|कब|टाइम|वक्त/],
  ['nri', /\b(nri|abroad|overseas|foreign|videsh\w*|usa|uk|uae|dubai|canada|australia|singapore)\b|एनआरआई|विदेश/],
  ['recover', /\b(iepf|shares?|dividends?|recover\w*|claims?|unclaimed|demat|process|wapas|vapas)\b|शेयर|डिविडेंड|क्लेम|वापस|रिकवर|आईईपीएफ|डीमैट|प्रक्रिया/],
  ['hello', /^\s*(hi+|hello|hey|namaste|namaskar|good (morning|afternoon|evening))\b|नमस्ते|नमस्कार|हेलो|हैलो/],
];

export const topicOf = (text) => {
  const t = text.toLowerCase();
  const hit = ABOUT.find(([, words]) => words.test(t));
  return hit ? hit[0] : 'other';
};
