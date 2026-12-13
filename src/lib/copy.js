export function masthead(language) {
  if (language === 'Marathi') {
    return {
      gov: 'महाराष्ट्र शासन',
      system: '१८१ ऑनलाइन तक्रार व अभिप्राय निवारण प्रणाली',
      portal: 'नागरिक तक्रार व्यवस्थापन पोर्टल',
    }
  }

  return {
    gov: 'Government of Maharashtra',
    system: '181 Online Complaint & Feedback Redressal System',
    portal: 'Citizen Grievance Management Portal',
  }
}
