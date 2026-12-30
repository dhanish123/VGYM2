
import React, { memo, useCallback } from "react";
import { motion } from "framer-motion";
import "./Banner.scss";
import { useInViewOnce } from "../../hooks/useInView";
import { FaArrowDown } from "react-icons/fa";

const Banner = memo(() => {
  const handleDiscoverClick = useCallback(() => {
    const about = document.getElementById("About");
    if (about) {
      about.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const [titleRef, titleInView] = useInViewOnce({ threshold: 0.4 });

  const motionVariants = {
    initial: { opacity: 0, y: -50 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1 }
  };

  return (
    <div
      className="swe bg-cover bg-fixed"

    >
      <div className="p1txt">
        <motion.div {...motionVariants}>
          <h3 className="fbh">STEP UP YOUR</h3>
          <div className="bhmain">
            <h1 ref={titleRef} className={`bh1 hero__title-highlight ${titleInView ? 'in-view' : ''}`}>FITNESS</h1>
            <h1 className="bh2">WITH US</h1>
          </div>
        </motion.div>
      </div>
      <div className="discover-floating">
        <button type="button" className="discover-btn" onClick={handleDiscoverClick}>
          Discover More <FaArrowDown className="arrow" />
        </button>
      </div>
    </div>
  );
});

Banner.displayName = 'Banner';

export default Banner;
