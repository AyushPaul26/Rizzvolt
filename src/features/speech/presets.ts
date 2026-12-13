import { defaults, Phrase } from "../../store/useAppStore";
export const labels: Record<Phrase, string> = {
  onPlugIn: "Charger connected",
  onUnplug: "Charger removed",
  onTargetReached: "Target reached",
  onFullCharge: "Fully charged",
  onLow: "Low battery",
  onHighTemp: "High temperature",
  onInterrupted: "Charging paused",
};
export const keys = Object.keys(labels) as Phrase[];
export const styles = [
  "Friendly",
  "Cute",
  "Professional",
  "Minimal",
  "Funny",
  "Motivational",
  "Calm",
  "Custom",
];
export const languages: Record<string, [string, string[]]> = {
  English: [
    "en",
    [
      "Charging started",
      "Charger disconnected",
      "Target of {target} percent reached",
      "Battery full",
      "Low battery",
      "Battery temperature is high",
      "Charging paused",
    ],
  ],
  Hindi: [
    "hi",
    [
      "चार्जिंग शुरू हुई",
      "चार्जर हटा दिया गया",
      "बैटरी {target} प्रतिशत तक पहुँच गई",
      "बैटरी पूरी चार्ज है",
      "बैटरी कम है",
      "बैटरी गर्म है",
      "चार्जिंग रुक गई",
    ],
  ],
  Hinglish: [
    "hi",
    [
      "चार्जिंग स्टार्ट हो गई",
      "चार्जर डिस्कनेक्ट हो गया",
      "टारगेट रीच हो गया",
      "बैटरी फुल है",
      "बैटरी लो है",
      "बैटरी गर्म है",
      "चार्जिंग पॉज़ हो गई",
    ],
  ],
  Bengali: [
    "bn",
    [
      "চার্জ শুরু হয়েছে",
      "চার্জার খোলা হয়েছে",
      "লক্ষ্যে পৌঁছেছে",
      "চার্জ সম্পূর্ণ",
      "ব্যাটারি কম",
      "ব্যাটারি গরম",
      "চার্জ বন্ধ হয়েছে",
    ],
  ],
  Tamil: [
    "ta",
    [
      "சார்ஜ் தொடங்கியது",
      "சார்ஜர் அகற்றப்பட்டது",
      "இலக்கை எட்டியது",
      "சார்ஜ் முடிந்தது",
      "பேட்டரி குறைவாக உள்ளது",
      "பேட்டரி சூடாக உள்ளது",
      "சார்ஜ் நின்றது",
    ],
  ],
  Telugu: [
    "te",
    [
      "ఛార్జింగ్ మొదలైంది",
      "ఛార్జర్ తీసివేయబడింది",
      "లక్ష్యం చేరుకుంది",
      "ఛార్జింగ్ పూర్తయింది",
      "బ్యాటరీ తక్కువగా ఉంది",
      "బ్యాటరీ వేడిగా ఉంది",
      "ఛార్జింగ్ ఆగింది",
    ],
  ],
  Marathi: [
    "mr",
    [
      "चार्जिंग सुरू झाले",
      "चार्जर काढला",
      "लक्ष्य गाठले",
      "बॅटरी पूर्ण चार्ज झाली",
      "बॅटरी कमी आहे",
      "बॅटरी गरम आहे",
      "चार्जिंग थांबले",
    ],
  ],
  Gujarati: [
    "gu",
    [
      "ચાર્જિંગ શરૂ થયું",
      "ચાર્જર દૂર કર્યું",
      "લક્ષ્ય પ્રાપ્ત થયું",
      "બેટરી સંપૂર્ણ ચાર્જ થઈ",
      "બેટરી ઓછી છે",
      "બેટરી ગરમ છે",
      "ચાર્જિંગ બંધ થયું",
    ],
  ],
  Malayalam: [
    "ml",
    [
      "ചാർജിങ് തുടങ്ങി",
      "ചാർജർ നീക്കി",
      "ലക്ഷ്യത്തിലെത്തി",
      "ചാർജിങ് പൂർത്തിയായി",
      "ബാറ്ററി കുറവാണ്",
      "ബാറ്ററി ചൂടാണ്",
      "ചാർജിങ് നിലച്ചു",
    ],
  ],
  Kannada: [
    "kn",
    [
      "ಚಾರ್ಜಿಂಗ್ ಆರಂಭವಾಗಿದೆ",
      "ಚಾರ್ಜರ್ ತೆಗೆಯಲಾಗಿದೆ",
      "ಗುರಿ ತಲುಪಿದೆ",
      "ಚಾರ್ಜಿಂಗ್ ಪೂರ್ಣಗೊಂಡಿದೆ",
      "ಬ್ಯಾಟರಿ ಕಡಿಮೆ ಇದೆ",
      "ಬ್ಯಾಟರಿ ಬಿಸಿಯಾಗಿದೆ",
      "ಚಾರ್ಜಿಂಗ್ ನಿಂತಿದೆ",
    ],
  ],
  Punjabi: [
    "pa",
    [
      "ਚਾਰਜਿੰਗ ਸ਼ੁਰੂ ਹੋਈ",
      "ਚਾਰਜਰ ਹਟਾਇਆ ਗਿਆ",
      "ਟੀਚਾ ਪੂਰਾ ਹੋਇਆ",
      "ਬੈਟਰੀ ਪੂਰੀ ਚਾਰਜ ਹੈ",
      "ਬੈਟਰੀ ਘੱਟ ਹੈ",
      "ਬੈਟਰੀ ਗਰਮ ਹੈ",
      "ਚਾਰਜਿੰਗ ਰੁਕ ਗਈ",
    ],
  ],
};
export function preset(k: Phrase, style: string) {
  const msg = languages.English[1][keys.indexOf(k)];
  const options: Record<string, string> = {
    Friendly: "Hey {name}, " + defaults.phrases[k],
    Cute:
      k === "onPlugIn"
        ? "Time for a little energy boost!"
        : msg + "! A little heads-up for {name}.",
    Professional: msg + ". Battery level {level} percent.",
    Minimal: msg + ".",
    Funny:
      k === "onPlugIn"
        ? "Snack time! Your phone is hungry for power."
        : "A message from your pocket. " + msg + ".",
    Motivational: msg + ". Keep going, {name}!",
    Calm: "A gentle reminder. " + msg + ".",
  };
  return options[style] ?? defaults.phrases[k];
}
