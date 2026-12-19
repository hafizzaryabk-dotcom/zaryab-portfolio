import { motion } from 'framer-motion';

const WHATSAPP_NUMBER = '923352922493';
const GREETING =
  'Hello Zaryab, I visited your portfolio website and would like to discuss a project or professional opportunity.';

const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(GREETING)}`;

export function WhatsAppButton() {
  return (
    <motion.a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Zaryab Khan on WhatsApp"
      initial={{ opacity: 0, scale: 0.85, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      className="group fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 flex items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#25D366]"
    >
      <span className="pointer-events-none hidden sm:inline-block whitespace-nowrap rounded-full bg-[#0C0C0C]/90 border border-[#D7E2EA]/25 px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider text-[#D7E2EA] opacity-0 translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 shadow-lg backdrop-blur-sm">
        Chat on WhatsApp
      </span>

      <span className="flex h-13 w-13 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(37,211,102,0.38)] transition-colors duration-200 group-hover:bg-[#20BD5A]">
        <svg
          viewBox="0 0 32 32"
          className="h-7 w-7 fill-current"
          aria-hidden="true"
        >
          <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.348.614 4.642 1.781 6.663L2.667 29.333l6.827-1.79a13.28 13.28 0 0 0 6.51 1.698h.006c7.363 0 13.323-5.973 13.323-13.337S23.373 2.667 16.004 2.667zm7.807 18.89c-.329.926-1.925 1.768-2.648 1.874-.675.1-1.531.142-2.473-.156-.571-.182-1.304-.424-2.244-.83-3.95-1.706-6.529-5.684-6.727-5.948-.198-.263-1.606-2.138-1.606-4.078s1.016-2.893 1.377-3.288c.362-.395.788-.494 1.051-.494.263 0 .526.002.756.014.243.012.568-.092.888.678.329.79 1.117 2.728 1.215 2.926.099.197.164.427.033.69-.132.263-.197.427-.395.658-.197.23-.414.513-.592.69-.197.197-.403.411-.173.806.23.395 1.022 1.686 2.195 2.732 1.508 1.345 2.78 1.762 3.175 1.959.395.197.625.164.855-.099.23-.263.987-1.151 1.25-1.546.263-.395.526-.329.888-.197.362.132 2.303 1.086 2.698 1.283.395.197.658.296.756.46.099.164.099.954-.23 1.88z" />
        </svg>
      </span>
    </motion.a>
  );
}
