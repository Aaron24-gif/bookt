"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export default function AnimatedLogo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);
  }, []);

  const sizeClasses = {
    sm: "w-10 h-10",
    md: "w-14 h-14",
    lg: "w-20 h-20",
  };

  return (
    <div className={`${sizeClasses[size]} relative flex items-center justify-center`}>
      {/* Gold Glow Effect */}
      <div 
        className={`absolute inset-0 bg-brand-gold rounded-full blur-xl transition-all ${
          loaded ? "opacity-40" : "opacity-0"
        }`}
        style={{
          animation: "heartbeat 1.5s ease-in-out infinite",
        }}
      />
      
      {/* Logo with Heartbeat Animation */}
      <div 
        className={`relative transition-all ${
          loaded ? "opacity-100 scale-100" : "opacity-0 scale-90"
        }`}
        style={{
          animation: "heartbeat 1.5s ease-in-out infinite",
        }}
      >
        <Image
          src="/logo/bookt-logo.png"
          alt="BOOKT"
          width={size === "lg" ? 80 : size === "md" ? 56 : 40}
          height={size === "lg" ? 80 : size === "md" ? 56 : 40}
          className="object-contain"
          priority
        />
      </div>
    </div>
  );
}