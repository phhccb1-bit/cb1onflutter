import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const alphabets = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export function HyperText({
  children,
  className,
  duration = 800,
  delay = 0,
  as: Component = "div",
  startOnView = false,
  animateOnHover = true,
  ...props
}) {
  const [displayText, setDisplayText] = useState(children.split(""));
  const [trigger, setTrigger] = useState(false);
  const interations = useRef(0);
  const isFirstRender = useRef(true);

  const triggerAnimation = () => {
    interations.current = 0;
    setTrigger(true);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (!trigger) return;
      if (interations.current < children.length) {
        setDisplayText((t) =>
          t.map((l, i) =>
            l === " "
              ? l
              : i <= interations.current
              ? children[i]
              : alphabets[Math.floor(Math.random() * 26)]
          )
        );
        interations.current = interations.current + 0.1;
      } else {
        setTrigger(false);
        clearInterval(interval);
      }
    }, duration / (children.length * 10));
    // Clean up interval on unmount
    return () => clearInterval(interval);
  }, [children, duration, trigger]);

  useEffect(() => {
    if (!startOnView && isFirstRender.current) {
      triggerAnimation();
      isFirstRender.current = false;
    }
  }, [startOnView]);

  return (
    <Component
      {...props}
      className={`overflow-hidden py-2 flex cursor-default scale-100 ${className}`}
      onMouseEnter={animateOnHover ? triggerAnimation : undefined}
    >
      <AnimatePresence mode="wait">
        {displayText.map((letter, i) => (
          <motion.h1
            key={i}
            className={`font-mono ${letter === " " ? "w-3" : ""}`}
          >
            {letter.toUpperCase()}
          </motion.h1>
        ))}
      </AnimatePresence>
    </Component>
  );
}