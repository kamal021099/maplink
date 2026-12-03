import { motion } from "motion/react";

type Props = {
  onEnter: () => void;
};

/**
 * Full-screen welcome gate shown before the wayfinder map.
 * Sits above everything (z-[100]) and animates away on enter.
 */
export default function Entry({ onEnter }: Props) {
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden"
      style={{
        background:
          "radial-gradient(120% 90% at 50% 0%, #2A231D 0%, #171310 55%, #0E0B09 100%)",
      }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6, ease: "easeInOut" } }}
    >
      {/* soft glow + hairline frame */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(45% 40% at 50% 42%, rgba(198,161,91,0.16) 0%, rgba(198,161,91,0) 70%)",
        }}
      />
      <div className="pointer-events-none absolute inset-6 border border-[#C6A15B]/20 rounded-sm" />

      <div className="relative flex flex-col items-center px-8 text-center">
        <motion.p
          className="text-[11px] sm:text-xs uppercase text-[#C6A15B]/80"
          style={{ letterSpacing: "0.55em" }}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
        >
          Welcome to
        </motion.p>

        <motion.h1
          className="mt-4 font-serif text-[16vw] leading-[0.95] sm:text-[7rem] md:text-[8.5rem] text-[#F5EFE4]"
          style={{ letterSpacing: "0.12em" }}
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: "easeOut" }}
        >
          SOBHA
        </motion.h1>

        <motion.div
          className="mt-6 flex items-center gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <span className="h-px w-10 bg-[#C6A15B]/50" />
          <span className="h-1 w-1 rotate-45 bg-[#C6A15B]" />
          <span className="h-px w-10 bg-[#C6A15B]/50" />
        </motion.div>

        <motion.p
          className="mt-6 max-w-md text-sm sm:text-base text-[#F5EFE4]/60 font-light"
          style={{ letterSpacing: "0.16em" }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.75 }}
        >
          Interactive Community Wayfinder
        </motion.p>

        <motion.button
          onClick={onEnter}
          className="group mt-12 flex items-center gap-3 border border-[#C6A15B]/70 px-9 py-3.5 text-[12px] uppercase text-[#F5EFE4] transition-colors duration-300 hover:bg-[#C6A15B] hover:text-[#171310] cursor-pointer"
          style={{ letterSpacing: "0.3em" }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.95 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Enter
          <svg
            width="22"
            height="8"
            viewBox="0 0 22 8"
            fill="none"
            className="transition-transform duration-300 group-hover:translate-x-1"
          >
            <path
              d="M0 4h20M16.5 1 20 4l-3.5 3"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </svg>
        </motion.button>
      </div>

      <motion.p
        className="absolute bottom-10 text-[10px] uppercase text-[#F5EFE4]/25"
        style={{ letterSpacing: "0.35em" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.3 }}
      >
        Sales Gallery · Tower A – D
      </motion.p>
    </motion.div>
  );
}
