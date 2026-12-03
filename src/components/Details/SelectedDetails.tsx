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
  setScale?: any;
  selectedPath?: any;
  setSelectedPath: any;
  setPosition?: any;
  setLocation?: any;
  maxZoom?: any;
};

export function SelectedDetails({
  heading = "Test Detail",
  selectedPath,
  setSelectedPath,
  setPosition,
  scale,
  setScale,
  setLocation,
  maxZoom,
}: Props) {
  const [detailsPosition, setdetailsPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    const map = document.querySelector("#full-map");
    if (map) {
      const mapRect = map.getBoundingClientRect();
      const path = document.querySelector("#" + selectedPath);
      if (path) {
        const rect = path.getBoundingClientRect();
        const x = rect.x - mapRect.x + rect.width / 2;
        const y = rect.y - mapRect.y + rect.height / 2;
        // calculate percentage position
        const top = (y / mapRect.height) * 100;
        const left = (x / mapRect.width) * 100;
        setdetailsPosition({ top, left });

        // position for panning
        const scaleToAdjust = maxZoom / scale;
        // get the relative poisiotn with the pan container
        const pan = document.querySelector("#pan-container");
        if (pan) {
          const panRect = pan.getBoundingClientRect();
          const relX = rect.x - panRect.x;
          const relY = rect.y - panRect.y;
          const cRelX = relX + rect.width / 2;
          const cRelY = relY + rect.height / 2;
          const adjustedX = panRect.width / 2 - scaleToAdjust * cRelX;
          const adjustedY = panRect.height / 2 - scaleToAdjust * cRelY;
          setPosition({ x: adjustedX, y: adjustedY });
          setScale(maxZoom);
        }
      }
    }
  }, [selectedPath]);

  const handleCancel = () => {
    setSelectedPath(null);
  };

  const handleSetLocation = () => {
    // setLocation(selectedPath);
    setLocation(selectedPath);
    setSelectedPath("");
  };

  // TODO: so basically the height was getting update late for the overlay div for some reason

  return (
    <motion.div
      id="map-overlay-content"
      style={{
        position: "absolute",
        top: `calc(${detailsPosition.top}%)`,
        left: `calc(${detailsPosition.left}% )`,
        pointerEvents: "auto",
      }}
      className="!translate-x-[-50%] translate-y-[-122%] mb-[16px] rounded-2xl z-30"
      initial={{ opacity: 0, y: 0 }} // Initial state of the component (fade in)
      animate={{ opacity: 1, y: 0 }} // Final state (fully visible)
      transition={{ duration: 0.5 }} // Transition duration
    >
      <div className="py-3 px-4 min-w-32 text-sobha-ink shadow-xl bg-sobha-ivory border border-sobha-sand rounded-xl relative flex flex-col gap-2">
        <div className="flex gap-3 justify-between items-start">
          <div className="font-serif text-lg leading-tight">{idMap[heading]}</div>
          {/* cross button */}
          <button
            onClick={handleCancel}
            className="cursor-pointer text-sobha-bronze hover:text-sobha-clay transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        <button
          onClick={handleSetLocation}
          className="border border-sobha-ink rounded-md w-fit p-2 bg-sobha-ink hover:bg-sobha-bark transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            className="invert"
          >
            <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
          </svg>
        </button>
      </div>

      <div className="absolute left-1/2 transform -translate-x-1/2 bottom-[-9px] border-l-[9px] border-r-[9px] border-t-[11px] border-t-sobha-ivory"></div>
    </motion.div>
  );
}
