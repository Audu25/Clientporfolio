"use client";

import { MotionConfig, motion } from "framer-motion";

export default function HelloBubble() {
  return (
    <MotionConfig reducedMotion="user">
      <motion.span
        aria-hidden="true"
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        whileHover={{ rotate: -10 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className="absolute -bottom-4 -left-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#625DE2] text-2xl font-medium text-white"
      >
        Hi
      </motion.span>
    </MotionConfig>
  );
}
