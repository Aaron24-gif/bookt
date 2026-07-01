"use client";

export default function WhatsAppSupport() {
  const handleClick = () => {
    window.open("https://wa.me/2349135945211?text=Hello%20BOOKT%2C%20I%20need%20help%20with%20my%20booking", "_blank");
  };

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-24 right-6 bg-green-600 text-white p-4 rounded-full shadow-lg hover:bg-green-500 transition-all z-50 flex items-center gap-2"
    >
      ?? <span className="hidden md:inline">Chat on WhatsApp</span>
    </button>
  );
}
