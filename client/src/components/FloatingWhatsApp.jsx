import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl } from '../config/siteConfig';
import { WhatsAppIcon } from './SocialIcons';

export default function FloatingWhatsApp() {
  const { settings } = useApp();
  const href = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappGreeting);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with TARK SAFETY on WhatsApp"
      className="fixed bottom-6 right-6 z-50 group flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1fb858] text-white font-semibold px-4 py-3.5 rounded-full shadow-xl whatsapp-pulse transition-all duration-300 hover:scale-105"
    >
      <WhatsAppIcon className="w-6 h-6 flex-shrink-0" />
      <span className="hidden sm:inline text-sm pr-1">Chat with us</span>
    </a>
  );
}
