const LANGS = [
  {
    "n": "English",
    "t": "I like you"
  },
  {
    "n": "Swahili",
    "t": "Nakupenda"
  },
  {
    "n": "Hindi",
    "t": "मैं तुमसे प्यार करता हूँ"
  },
  {
    "n": "Punjabi",
    "t": "ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ"
  },
  {
    "n": "Spanish",
    "t": "Te amo"
  },
  {
    "n": "French",
    "t": "Je t'aime"
  },
  {
    "n": "Arabic",
    "t": "أحبك"
  },
  {
    "n": "Mandarin Chinese",
    "t": "我爱你"
  },
  {
    "n": "Cantonese",
    "t": "我愛你"
  },
  {
    "n": "Japanese",
    "t": "愛してる"
  },
  {
    "n": "Korean",
    "t": "사랑해"
  },
  {
    "n": "German",
    "t": "Ich liebe dich"
  },
  {
    "n": "Italian",
    "t": "Ti amo"
  },
  {
    "n": "Portuguese",
    "t": "Eu te amo"
  },
  {
    "n": "Russian",
    "t": "Я тебя люблю"
  },
  {
    "n": "Bengali",
    "t": "আমি তোমায় ভালোবাসি"
  },
  {
    "n": "Urdu",
    "t": "میں تم سے پیار کرتا ہوں"
  },
  {
    "n": "Tamil",
    "t": "நான் உன்னை காதலிக்கிறேன்"
  },
  {
    "n": "Telugu",
    "t": "నేను నిన్ను ప్రేమిస్తున్నాను"
  },
  {
    "n": "Marathi",
    "t": "मी तुझ्यावर प्रेम करतो"
  },
  {
    "n": "Gujarati",
    "t": "હું તને પ્રેમ કરું છું"
  },
  {
    "n": "Kannada",
    "t": "ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ"
  },
  {
    "n": "Malayalam",
    "t": "ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു"
  },
  {
    "n": "Odia",
    "t": "ମୁଁ ତୁମକୁ ଭଲ ପାଏ"
  },
  {
    "n": "Assamese",
    "t": "মই তোমাক ভাল পাওঁ"
  },
  {
    "n": "Nepali",
    "t": "म तिमीलाई माया गर्छु"
  },
  {
    "n": "Sinhala",
    "t": "මම ඔයාට ආදරෙයි"
  },
  {
    "n": "Turkish",
    "t": "Seni seviyorum"
  },
  {
    "n": "Persian",
    "t": "دوستت دارم"
  },
  {
    "n": "Pashto",
    "t": "زه تا سره مینه لرم"
  },
  {
    "n": "Kurdish",
    "t": "Ez ji te hez dikim"
  },
  {
    "n": "Hebrew",
    "t": "אני אוהב אותך"
  },
  {
    "n": "Greek",
    "t": "Σ' αγαπώ"
  },
  {
    "n": "Dutch",
    "t": "Ik hou van jou"
  },
  {
    "n": "Afrikaans",
    "t": "Ek het jou lief"
  },
  {
    "n": "Swedish",
    "t": "Jag älskar dig"
  },
  {
    "n": "Norwegian",
    "t": "Jeg elsker deg"
  },
  {
    "n": "Danish",
    "t": "Jeg elsker dig"
  },
  {
    "n": "Finnish",
    "t": "Minä rakastan sinua"
  },
  {
    "n": "Icelandic",
    "t": "Ég elska þig"
  },
  {
    "n": "Polish",
    "t": "Kocham cię"
  },
  {
    "n": "Czech",
    "t": "Miluji tě"
  },
  {
    "n": "Slovak",
    "t": "Ľúbim ťa"
  },
  {
    "n": "Hungarian",
    "t": "Szeretlek"
  },
  {
    "n": "Romanian",
    "t": "Te iubesc"
  },
  {
    "n": "Bulgarian",
    "t": "Обичам те"
  },
  {
    "n": "Ukrainian",
    "t": "Я тебе кохаю"
  },
  {
    "n": "Belarusian",
    "t": "Я цябе кахаю"
  },
  {
    "n": "Serbian",
    "t": "Волим те"
  },
  {
    "n": "Croatian",
    "t": "Volim te"
  },
  {
    "n": "Bosnian",
    "t": "Volim te"
  },
  {
    "n": "Slovenian",
    "t": "Ljubim te"
  },
  {
    "n": "Macedonian",
    "t": "Те сакам"
  },
  {
    "n": "Albanian",
    "t": "Të dua"
  },
  {
    "n": "Lithuanian",
    "t": "Aš tave myliu"
  },
  {
    "n": "Latvian",
    "t": "Es tevi mīlu"
  },
  {
    "n": "Estonian",
    "t": "Ma armastan sind"
  },
  {
    "n": "Irish",
    "t": "Tá grá agam duit"
  },
  {
    "n": "Scottish Gaelic",
    "t": "Tha gaol agam ort"
  },
  {
    "n": "Welsh",
    "t": "Rwy'n dy garu di"
  },
  {
    "n": "Catalan",
    "t": "T'estimo"
  },
  {
    "n": "Galician",
    "t": "Quérote"
  },
  {
    "n": "Basque",
    "t": "Maite zaitut"
  },
  {
    "n": "Maltese",
    "t": "Inħobbok"
  },
  {
    "n": "Luxembourgish",
    "t": "Ech hunn dech gär"
  },
  {
    "n": "Vietnamese",
    "t": "Anh yêu em"
  },
  {
    "n": "Thai",
    "t": "ฉันรักคุณ"
  },
  {
    "n": "Lao",
    "t": "ຂ້ອຍຮັກເຈົ້າ"
  },
  {
    "n": "Khmer",
    "t": "ខ្ញុំស្រឡាញ់អ្នក"
  },
  {
    "n": "Burmese",
    "t": "မင်းကိုချစ်တယ်"
  },
  {
    "n": "Indonesian",
    "t": "Aku cinta kamu"
  },
  {
    "n": "Malay",
    "t": "Saya cinta awak"
  },
  {
    "n": "Javanese",
    "t": "Aku tresna marang sliramu"
  },
  {
    "n": "Sundanese",
    "t": "Abdi bogoh ka anjeun"
  },
  {
    "n": "Tagalog",
    "t": "Mahal kita"
  },
  {
    "n": "Cebuano",
    "t": "Gihigugma tika"
  },
  {
    "n": "Ilocano",
    "t": "Ay-ayaten ka"
  },
  {
    "n": "Mongolian",
    "t": "Би чамд хайртай"
  },
  {
    "n": "Kazakh",
    "t": "Мен сені жақсы көремін"
  },
  {
    "n": "Uzbek",
    "t": "Men seni sevaman"
  },
  {
    "n": "Kyrgyz",
    "t": "Мен сени сүйөм"
  },
  {
    "n": "Tajik",
    "t": "Ман туро дӯст медорам"
  },
  {
    "n": "Turkmen",
    "t": "Men seni söýýärin"
  },
  {
    "n": "Azerbaijani",
    "t": "Mən səni sevirəm"
  },
  {
    "n": "Georgian",
    "t": "მიყვარხარ"
  },
  {
    "n": "Armenian",
    "t": "Ես քեզ սիրում եմ"
  },
  {
    "n": "Amharic",
    "t": "እወድሃለሁ"
  },
  {
    "n": "Tigrinya",
    "t": "የፍቅረካ እየ"
  },
  {
    "n": "Somali",
    "t": "Waan ku jeclahay"
  },
  {
    "n": "Oromo",
    "t": "Sin jaalladha"
  },
  {
    "n": "Yoruba",
    "t": "Mo nifẹ rẹ"
  },
  {
    "n": "Igbo",
    "t": "A hụrụ m gị n'anya"
  },
  {
    "n": "Hausa",
    "t": "Ina son ki"
  },
  {
    "n": "Zulu",
    "t": "Ngiyakuthanda"
  },
  {
    "n": "Xhosa",
    "t": "Ndiyakuthanda"
  },
  {
    "n": "Shona",
    "t": "Ndinokuda"
  },
  {
    "n": "Sesotho",
    "t": "Kea u rata"
  },
  {
    "n": "Setswana",
    "t": "Ke a go rata"
  },
  {
    "n": "Chichewa",
    "t": "Ndimakukonda"
  },
  {
    "n": "Kinyarwanda",
    "t": "Ndagukunda"
  },
  {
    "n": "Luganda",
    "t": "Nkwagala"
  },
  {
    "n": "Malagasy",
    "t": "Tiako ianao"
  },
  {
    "n": "Haitian Creole",
    "t": "Mwen renmen ou"
  },
  {
    "n": "Jamaican Patois",
    "t": "Mi luv yuh"
  },
  {
    "n": "Hawaiian",
    "t": "Aloha wau iā ʻoe"
  },
  {
    "n": "Maori",
    "t": "Aroha ahau ki a koe"
  },
  {
    "n": "Samoan",
    "t": "Ou te alofa ia te oe"
  },
  {
    "n": "Tongan",
    "t": "ʻOku ou ʻofa kiate koe"
  },
  {
    "n": "Fijian",
    "t": "Au domoni iko"
  },
  {
    "n": "Tahitian",
    "t": "Ua here vau ia oe"
  },
  {
    "n": "Quechua",
    "t": "Kuyayki"
  },
  {
    "n": "Guarani",
    "t": "Rohayhu"
  },
  {
    "n": "Nahuatl",
    "t": "Nimitztlazohtla"
  },
  {
    "n": "Cherokee",
    "t": "ᎬᎨᏳᎢ"
  },
  {
    "n": "Navajo",
    "t": "Ayóóʼánííníshʼní"
  },
  {
    "n": "Esperanto",
    "t": "Mi amas vin"
  },
  {
    "n": "Latin",
    "t": "Te amo"
  }
];
