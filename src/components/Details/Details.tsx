/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { idMap } from "../../utils/data";

type Props = {
  heading?: string;
  hoveredPath?: string;
  position?: any;
  scale?: any;
  selectedPath?: any;
};

export default function Details({
  heading = "Test Detail",
  hoveredPath,
}: Props) {
  const [detailsPosition, setdetailsPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    const map = document.querySelector("#full-map");
    if (map) {
      const mapRect = map.getBoundingClientRect();
      const path = document.querySelector("#" + hoveredPath);
      if (path) {
        const rect = path.getBoundingClientRect();
        // const x = rect.x - mapRect.x + rect.width / 2;
        // const y = rect.y - mapRect.y + rect.height / 2;
        const x = rect.x - mapRect.x + rect.width / 2;
        const y = rect.y - mapRect.y + rect.height / 2;

        // calculate percentage position
        const top = (y / mapRect.height) * 100;
        const left = (x / mapRect.width) * 100;

        setdetailsPosition({ top, left });
      }
    }
  }, []);

  // TODO: so basically the height was getting update late for the overlay div for some reason

  return (
    <motion.div
      id="map-overlay-content"
      style={{
        position: "absolute",
        top: `calc(${detailsPosition.top}%)`,
        left: `calc(${detailsPosition.left}% )`,
      }}
      className="!translate-x-[-50%] translate-y-[-150%] mb-[16px]"
      initial={{ opacity: 0, y: 0 }} // Initial state of the component (fade in)
      animate={{ opacity: 1, y: 0 }} // Final state (fully visible)
      transition={{ duration: 0.5 }} // Transition duration
    >
      <div className="px-4 py-2.5 text-base font-medium text-sobha-ink shadow-xl bg-sobha-ivory border border-sobha-sand rounded-lg">
        {idMap[heading]}
      </div>
      <div className="absolute left-1/2 transform -translate-x-1/2 bottom-[-9px] border-l-[9px] border-r-[9px] border-t-[11px] border-t-sobha-ivory"></div>
    </motion.div>
  );
}
