import React, { useRef, useState, useEffect } from "react";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";

export function MagicCard({
  children,
  className = "",
  gradientSize = 200,
  gradientColor = "#262626",
  gradientOpacity = 0.8,
  ...props
}) {
  const cardRef = useRef(null);
  const mouseX = useMotionValue(-gradientSize);
  const mouseY = useMotionValue(-gradientSize);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const { left, top } = cardRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - left);
    mouseY.set(e.clientY - top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-gradientSize);
    mouseY.set(-gradientSize);
  };

  // Default colors based on theme (you can adjust these)
  const isDark = document.documentElement.classList.contains("dark");
  const activeGradient = isDark ? "#262626" : "#D9D9D9";

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`group relative flex h-full w-full overflow-hidden rounded-3xl bg-[#eef0f4] dark:bg-[#1a1f2c] border border-white/20 dark:border-white/10 ${className}`}
      {...props}
    >
      {/* Content Layer */}
      <div className="relative z-10 h-full w-full">
        {children}
      </div>

      {/* Gradient Overlay Layer */}
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              ${gradientSize}px circle at ${mouseX}px ${mouseY}px,
              ${activeGradient},
              transparent 100%
            )
          `,
          opacity: gradientOpacity,
        }}
      />
    </div>
  );
}