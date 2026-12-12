"use client";

import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useEffect, useState } from "react";

export default function Hero() {
  const [darkMode, setDarkMode] = useState(false);
  const [showHand, setShowHand] = useState(false);

  /* =========================================================
     THEME
  ========================================================= */

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("ufedo-theme");

    if (savedTheme === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
      document.documentElement.style.colorScheme = "dark";
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove("dark");
      document.documentElement.style.colorScheme = "light";
    }
  }, []);

  /* =========================================================
     HI → HAND
     Changes every 8 seconds
  ========================================================= */

  useEffect(() => {
    const interval = window.setInterval(() => {
      setShowHand((current) => !current);
    }, 8000);

    return () => window.clearInterval(interval);
  }, []);

  /* =========================================================
     CURSOR FOLLOWER
  ========================================================= */

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const cursorX = useSpring(mouseX, {
    stiffness: 180,
    damping: 22,
    mass: 0.25,
  });

  const cursorY = useSpring(mouseY, {
    stiffness: 180,
    damping: 22,
    mass: 0.25,
  });

  const handlePointerMove = (
    event: React.PointerEvent<HTMLElement>
  ) => {
    mouseX.set(event.clientX);
    mouseY.set(event.clientY);
  };

  const handlePointerLeave = () => {
    mouseX.set(-100);
    mouseY.set(-100);
  };

  /* =========================================================
     SCROLL
  ========================================================= */

  const { scrollYProgress } = useScroll();

  const imageScale = useTransform(
    scrollYProgress,
    [0.1, 0.35, 0.62],
    [1, 0.97, 1]
  );

  /* =========================================================
     HERO TEXT
  ========================================================= */

  const platformX = useTransform(
    scrollYProgress,
    [0, 0.62],
    [0, -45]
  );

  const engineerX = useTransform(
    scrollYProgress,
    [0, 0.62],
    [0, 45]
  );

  const titleOpacity = useTransform(
    scrollYProgress,
    [0, 0.48, 0.68],
    [1, 1, 0]
  );

  /* =========================================================
     DESCRIPTION
  ========================================================= */

  const descriptionY = useTransform(
    scrollYProgress,
    [0, 0.62],
    [0, -30]
  );

  const descriptionOpacity = useTransform(
    scrollYProgress,
    [0, 0.5, 0.68],
    [1, 1, 0]
  );

  /* =========================================================
     WHAT I CAN DO FOR YOU
  ========================================================= */

  const servicesOpacity = useTransform(
    scrollYProgress,
    [0.52, 0.72],
    [0, 1]
  );

  const servicesY = useTransform(
    scrollYProgress,
    [0.52, 0.72],
    [60, 0]
  );

  /* =========================================================
     HELLO BUBBLE
  ========================================================= */

  const helloY = useTransform(
    scrollYProgress,
    [0, 0.62],
    [0, -8]
  );

  const helloScale = useTransform(
    scrollYProgress,
    [0, 0.62],
    [1, 0.9]
  );

  /* =========================================================
     COLORS
  ========================================================= */

  const background = darkMode ? "#080B09" : "#FFFFFF";

  const foreground = darkMode ? "#F2F4EF" : "#292929";

  const muted = darkMode ? "#A4ADA4" : "#666666";

  const accent = darkMode ? "#B7FF3C" : "#625DE2";

  return (
    <section
      id="home"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative h-[200vh] overflow-hidden"
      style={{
        backgroundColor: background,
        color: foreground,
        transition:
          "background-color 700ms ease, color 700ms ease",
      }}
    >
      {/* =====================================================
          CURSOR FOLLOWING BLUE/PURPLE DOT
      ====================================================== */}

      <motion.div
        style={{
          x: cursorX,
          y: cursorY,
        }}
        className="
          pointer-events-none
          fixed
          left-0
          top-0
          z-[9999]
          hidden
          h-[8px]
          w-[8px]
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          md:block
        "
        animate={{
          backgroundColor: darkMode ? "#B7FF3C" : "#625DE2",
        }}
        transition={{
          duration: 0.3,
        }}
      />

      {/* =====================================================
          STICKY HERO
      ====================================================== */}

      <div className="sticky top-0 h-screen min-h-[650px] overflow-hidden">
        <div
          className="
            relative
            mx-auto
            h-full
            max-w-[1500px]
            px-5
            sm:px-8
            lg:px-10
          "
        >{/* ================================================= 
              MOBILE HERO CONTENT
              
              Mobile only:
              Name + Forward + Deployed + sentence
              are kept together in one invisible container.
          ================================================== */}

          <div
            className="
              absolute
              left-1/2
              top-[12%]
              z-40
              w-[92%]
              -translate-x-1/2
              text-center
              sm:hidden
            "
          >
            {/* =================================================
                UFEDO AUDU
            ================================================== */}

            <motion.div
              style={{
                opacity: titleOpacity,
              }}
              initial={{
                opacity: 0,
                y: 12,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.8,
                delay: 0.15,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <span
                className="
                  block
                  whitespace-nowrap
                  font-[var(--font-display)]
                  text-[17px]
                  font-normal
                  uppercase
                  leading-[0.8]
                  tracking-[0]
                "
              >
                UFEDO AUDU
              </span>
            </motion.div>

            {/* =================================================
                FORWARD
            ================================================== */}

            <motion.h1
              style={{
                x: platformX,
                opacity: titleOpacity,
              }}
              initial={{
                opacity: 0,
                x: -45,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              transition={{
                duration: 1,
                delay: 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="
                mt-[22px]
                whitespace-nowrap
                font-[var(--font-display)]
                text-[2.4rem]
                font-normal
                uppercase
                leading-[0.78]
                tracking-[-0.012em]
              "
            >
              FORWARD
            </motion.h1>

            {/* =================================================
                DEPLOYED
            ================================================== */}

            <motion.h2
              style={{
                x: engineerX,
                opacity: titleOpacity,
              }}
              initial={{
                opacity: 0,
                x: 45,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              transition={{
                duration: 1,
                delay: 0.15,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="
                mt-[6px]
                whitespace-nowrap
                font-[var(--font-display)]
                text-[2.4rem]
                font-normal
                uppercase
                leading-[0.78]
                tracking-[-0.012em]
              "
            >
              DEPLOYED
            </motion.h2>

            {/* =================================================
                ONE SENTENCE
            ================================================== */}

            <motion.p
              style={{
                y: descriptionY,
                opacity: descriptionOpacity,
                color: muted,
              }}
              initial={{
                opacity: 0,
                y: 12,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.7,
                delay: 0.4,
              }}
              className="
                mx-auto
                mt-[18px]
                max-w-[280px]
                font-[var(--font-sans)]
                text-[12px]
                leading-[1.45]
              "
            >
              I am a UK based Forward Deployed AI Engineer,
              <br />
              turning customer problems into working AI
            </motion.p>
          </div>


          {/* =================================================
              DESKTOP UFEDO AUDU
          ================================================== */}

          <motion.div
            style={{
              opacity: titleOpacity,
            }}
            initial={{
              opacity: 0,
              y: 12,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.8,
              delay: 0.15,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              absolute
              left-[4%]
              top-[35%]
              z-40
              hidden
              sm:block
              sm:left-[4%]
              lg:left-[3.5%]
            "
          >
            <span
              className="
                block
                whitespace-nowrap
                font-[var(--font-display)]
                text-[17px]
                font-normal
                uppercase
                leading-[0.8]
                tracking-[0]
                sm:text-[24px]
                lg:text-[30px]
              "
            >
              UFEDO AUDU
            </span>
          </motion.div>

          {/* =================================================
              DESKTOP FORWARD
              
              IMPORTANT:
              Right edge is deliberately kept away from image.
          ================================================== */}

          <motion.div
            style={{
              x: platformX,
              opacity: titleOpacity,
            }}
            initial={{
              opacity: 0,
              x: -45,
            }}
            animate={{
              opacity: 1,
              x: 0,
            }}
            transition={{
              duration: 1,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              absolute
              left-[4%]
              top-[43%]
              z-10
              hidden
              sm:block
              w-[92%]
              sm:left-[3%]
              sm:w-[calc(50%-190px)]
              lg:left-[3%]
            "
          >
            <h1
              className="
                whitespace-nowrap
                font-[var(--font-display)]
                text-[2.4rem]
                font-normal
                uppercase
                leading-[0.78]
                tracking-[-0.012em]
                sm:text-[clamp(5.2rem,7vw,7.6rem)]
              "
            >
              FORWARD
            </h1>
          </motion.div>

          {/* =================================================
              DESKTOP DEPLOYED
              
              Deliberately starts immediately after image.
          ================================================== */}

          <motion.div
            style={{
              x: engineerX,
              opacity: titleOpacity,
            }}
            initial={{
              opacity: 0,
              x: 45,
            }}
            animate={{
              opacity: 1,
              x: 0,
            }}
            transition={{
              duration: 1,
              delay: 0.15,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              absolute
              left-[4%]
              top-[49%]
              z-10
              hidden
              sm:block
              sm:left-[calc(50%+135px)]
              sm:top-[43%]
              lg:left-[calc(50%+160px)]
            "
          >
            <h2
              className="
                whitespace-nowrap
                font-[var(--font-display)]
                text-[2.4rem]
                font-normal
                uppercase
                leading-[0.78]
                tracking-[-0.012em]
                sm:text-[clamp(5.2rem,7vw,7.6rem)]
              "
            >
              DEPLOYED
            </h2>
          </motion.div>

          {/* =================================================
              DESKTOP ONE SENTENCE
          ================================================== */}

          <motion.p
            style={{
              y: descriptionY,
              opacity: descriptionOpacity,
              color: muted,
            }}
            initial={{
              opacity: 0,
              y: 12,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.7,
              delay: 0.4,
            }}
            className="
              absolute
              left-[4%]
              top-[57%]
              z-40
              hidden
              sm:block
              w-[88%]
              max-w-[300px]
              font-[var(--font-sans)]
              text-[12px]
              leading-[1.45]
              sm:left-[calc(50%+190px)]
              sm:w-[440px]
              sm:max-w-none
              sm:text-[18px]
              lg:left-[calc(50%+200px)]
              lg:w-[460px]
            "
          >
            I am a UK based Forward Deployed AI Engineer,
            <br />
            turning customer problems into working AI
          </motion.p>

          {/* =================================================
              WHAT I CAN DO FOR YOU
          ================================================== */}

          <motion.div
            style={{
              opacity: servicesOpacity,
              y: servicesY,
            }}
            className="
              absolute
              left-[4%]
              top-[70%]
              z-40
              w-[88%]
              max-w-[360px]
              sm:left-[10%]
              sm:top-[56%]
              sm:max-w-none
              lg:left-[11%]
            "
          >
            <p
              className="
                mb-3
                font-[var(--font-sans)]
                text-[9px]
                font-medium
                uppercase
                tracking-[0.16em]
                sm:mb-4
                sm:text-[10px]
              "
              style={{
                color: accent,
              }}
            >
              WHAT I CAN DO FOR YOU
            </p>

            <h3
              className="
                font-[var(--font-display)]
                text-[2.7rem]
                font-normal
                uppercase
                leading-[0.82]
                tracking-[-0.005em]
                sm:text-[clamp(3rem,4vw,4.5rem)]
              "
            >
              BUILD.
              <br />
              AUTOMATE.
              <br />
              SCALE.
            </h3>
          </motion.div>

          

          {/* =================================================
              SCROLL INDICATOR
          ================================================== */}

          <motion.div
            style={{
              opacity: useTransform(
                scrollYProgress,
                [0, 0.15],
                [1, 0]
              ),
            }}
            className="
              absolute
              bottom-[5%]
              left-1/2
              z-50
              -translate-x-1/2
            "
          >
            <motion.div
              animate={{
                y: [0, 5, 0],
              }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="flex flex-col items-center gap-2"
            >
              <span
                className="
                  font-[var(--font-sans)]
                  text-[8px]
                  uppercase
                  tracking-[0.16em]
                  sm:text-[9px]
                "
                style={{
                  color: muted,
                }}
              >
                Scroll to explore
              </span>

              <span
                className="h-[24px] w-px"
                style={{
                  backgroundColor: accent,
                }}
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}