"use client";

export default function LoadingSpinner() {
  return (
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "rgba(0, 0, 0, 0.95)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 9999
    }}>
      <div style={{
        width: "120px",
        height: "120px",
        position: "relative",
        animation: "heartbeat 1.5s ease-in-out infinite"
      }}>
        <div style={{
          position: "absolute",
          inset: 0,
          background: "#D4AF37",
          borderRadius: "50%",
          filter: "blur(20px)",
          opacity: 0.4,
          animation: "pulse 2s ease-in-out infinite"
        }} />
        
        <div style={{
          position: "relative",
          width: "100%",
          height: "100%",
          border: "3px solid #D4AF37",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(212, 175, 55, 0.1)"
        }}>
          <span style={{
            fontSize: "3rem",
            fontWeight: "bold",
            color: "#D4AF37",
            letterSpacing: "0.2em"
          }}>
            B
          </span>
        </div>
      </div>
      
      <p style={{
        marginTop: "2rem",
        fontSize: "1.25rem",
        color: "#D4AF37",
        letterSpacing: "0.2em",
        animation: "pulse 2s ease-in-out infinite"
      }}>
        BOOKT
      </p>
      
      <style jsx>{`
        @keyframes heartbeat {
          0%, 100% { transform: scale(1); }
          15% { transform: scale(1.1); }
          30% { transform: scale(1); }
          45% { transform: scale(1.05); }
          60% { transform: scale(1); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.8; }
        }
      `}</style>
    </div>
  );
}
