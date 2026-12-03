/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import {
  useState,
  useRef,
  useEffect,
  MouseEventHandler,
  useCallback,
} from "react";
import "./App.css";
import Map from "./assets/dummy-map.svg";
import LocationInputs from "./components/LocationInputs/LocationInputs";
import logo from "./assets/ozonet.webp";
import cmLogo from "./assets/ozonet.webp";
import { edges, vertices, vertexMap, idMap } from "./utils/data";
import { makeGraph } from "./utils/graph";
import Download from "./components/Drawer/Download";
import Details from "./components/Details/Details";
import { SelectedDetails } from "./components/Details/SelectedDetails";
import { motion, AnimatePresence } from "motion/react";
import ZoomButtons from "./components/ZoomButtons.tsx/ZoomButtons";
import Ads from "./components/Ads/Ads";
import Categories from "./components/Categories/Categories";
import { getAssetPath } from "./utils/assets";
import Entry from "./components/Entry/Entry";
import FlatList from "./components/Flats/FlatList";
import FlatGallery from "./components/Flats/FlatGallery";
import BrochureDialog from "./components/Flats/BrochureDialog";
import { isResidentialTower } from "./utils/flats";
import { downloadBrochure } from "./utils/brochure";

const graph = makeGraph(vertices, edges);

function App() {
  const startPosition = useRef({ x: 0, y: 0 });
  const [position, setPosition] = useState({ x: 150, y: -150 });
  const [isGrabbing, setisGrabbing] = useState<boolean>();
  const [scale, setScale] = useState(0.933);
  // this should be different as for different screen size(as the dimenstion is static and responsiveness is being taken care by the scale)
  const maxZoom = useRef(2);
  //

  const mapRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [pathData, setpathData] = useState("");
  // console.log(pathData);
  const [loc1, setloc1] = useState("");
  const [loc2, setloc2] = useState("");
  const [downloadOpen, setdownloadOpen] = useState<boolean>(false);
  const [categoryOpen, setcategoryOpen] = useState<boolean>(false);
  const [hoveredPath, sethoveredPath] = useState("");
  // welcome gate + flat browser
  const [entered, setEntered] = useState(false);
  const [activeTower, setactiveTower] = useState(null);
  const [activeFlat, setactiveFlat] = useState(null);
  // flat whose brochure is being requested — opens the visitor-details gate
  const [brochureFlat, setbrochureFlat] = useState(null);

  const handleMouseUp: MouseEventHandler<HTMLDivElement> = (e) => {
    (e.target as HTMLElement).style.cursor = "grab";
    setisGrabbing(false);
  };
  const handleMouseDown: MouseEventHandler<HTMLDivElement> = (e) => {
    (e.target as HTMLElement).style.cursor = "grabbing";
    setisGrabbing(true);
    startPosition.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };
  const handleMouseMove: MouseEventHandler<HTMLDivElement> = (e) => {
    if (isGrabbing) {
      const newX = e.clientX - startPosition.current.x;
      const newY = e.clientY - startPosition.current.y;
      setPosition({ x: newX, y: newY });
    }
  };

  // finds shortest path and adds svg
  const handleSubmit = () => {
    const from = vertexMap[loc1];
    const dest = vertexMap[loc2];
    if (dest && from) {
      const shortestPath = graph.dijkstra(from, dest);
      if (!shortestPath) return;

      const coordinatesArr = shortestPath.map((vertex) => {
        return { x: vertices[vertex].x, y: vertices[vertex].y };
      });

      const data =
        `M ${coordinatesArr[0].x} ${coordinatesArr[0].y} ` +
        coordinatesArr
          .slice(1)
          .map((coord) => `L ${coord.x} ${coord.y}`)
          .join(" ");

      setpathData(data);
      createSvgMap(data, [[vertices[dest].x, vertices[dest].y]]);
      // focus here as well
      const directions = document.querySelector("#directions");
      const rect = directions.getBoundingClientRect();
      // position for panning
      const scaleToAdjust = maxZoom.current / scale;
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
        setScale(maxZoom.current);
        setselectedPath("");
      }
    }
  };

  const handleClear = () => {
    // Remove location styling from current loc1 and loc2
    if (loc1) {
      const loc1Element = document.getElementById(loc1);
      if (loc1Element) {
        loc1Element.classList.remove("location-selected");
      }
    }
    if (loc2) {
      const loc2Element = document.getElementById(loc2);
      if (loc2Element) {
        loc2Element.classList.remove("location-selected");
      }
    }

    setloc1("");
    setloc2("");
    setpathData("");
    setScale(initialScale.current);
    setPosition({ x: 0, y: -150 });
    setselectedPath("");
    // remove svg from dom with id
    const ele = document.getElementById(loc1);
    const ele2 = document.getElementById(loc2);
    if (ele) ele.classList.remove("selected");
    if (ele2) ele2.classList.remove("selected");
    const svg = document.getElementById("directions");
    if (svg) {
      svg.remove();
    }
  };

  const handleMouseEnter = (event: any) => {
    // console.log(event);
    event.stopPropagation();
    event.target.classList.add("hovered-svg-1");
    sethoveredPath(event.target.id);
    setHovered(true);
  };
  const handleMouseLeave = (event: any) => {
    event.target.classList.remove("hovered-svg-1");
    setHovered(false);
  };

  const [selectedPath, setselectedPath] = useState();
  const handleClick = (event: any) => {
    const id = event.target.id;
    // Residential blocks open the flat browser instead of the tooltip.
    if (isResidentialTower(id)) {
      setselectedPath(undefined);
      setactiveFlat(null);
      setactiveTower(id);
      return;
    }
    setactiveTower(null);
    setactiveFlat(null);
    setselectedPath(id);
    return;
  };

  // mark the tower whose flat list is open
  useEffect(() => {
    Object.keys(idMap).forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (id === activeTower) el.classList.add("unit-active");
      else el.classList.remove("unit-active");
    });
  }, [activeTower]);

  // keep the route line clear of the panel once a tower is picked
  const pickTowerLocation = (which: 1 | 2, id: string) => {
    if (which === 1) setloc1(id);
    else setloc2(id);
    setactiveTower(null);
    setactiveFlat(null);
  };

  // adding events
  useEffect(() => {
    Object.keys(idMap).map((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("mouseenter", handleMouseEnter);
        el.addEventListener("mouseleave", handleMouseLeave);
        el.addEventListener("click", handleClick);
      }
    });

    // Cleanup event listeners on unmount
    return () => {
      Object.keys(idMap).map((id) => {
        const el = document.getElementById(id);
        if (el) {
          el.removeEventListener("mouseenter", handleMouseEnter);
          el.removeEventListener("mouseleave", handleMouseLeave);
          el.removeEventListener("click", handleClick);
        }
      });
    };
  }, []);

  function createSvgMap(pathData: any, circleCoordinates: any) {
    // Create SVG element
    const prevDirections = document.querySelector("#directions");
    if (prevDirections) prevDirections.remove();
    const svgNamespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNamespace, "svg");
    svg.setAttribute("viewBox", "0 0 1680 1000");
    svg.setAttribute("id", "directions");
    svg.setAttribute(
      "style",
      "cursor: crosshair; pointer-events: none; position: absolute; top: 0px; left: 0px;"
    );

    // Create group for path and circles
    const group = document.createElementNS(svgNamespace, "g");

    // Create solid path
    const solidPath = document.createElementNS(svgNamespace, "path");
    solidPath.setAttribute("class", "mapplic-routes-line");
    solidPath.setAttribute("stroke", "#b4573a");
    solidPath.setAttribute("stroke-opacity", "0.3");
    solidPath.setAttribute("stroke-width", "6");
    solidPath.setAttribute("stroke-linecap", "round");
    solidPath.setAttribute("fill", "none");
    solidPath.setAttribute("d", pathData);
    solidPath.setAttribute(
      "style",
      `
        stroke-dasharray: 0;
        stroke-dashoffset: 0;
        transition-delay: 0.4s;
        transition-timing-function: ease-in-out;
        transition-duration: 2s;
        transition-property: stroke-dashoffset;
    `
    );
    group.appendChild(solidPath);

    // Create dashed path
    const dashedPath = document.createElementNS(svgNamespace, "path");
    dashedPath.setAttribute("class", "mapplic-routes-dashed");
    dashedPath.setAttribute("stroke", "#b4573a");
    dashedPath.setAttribute("stroke-opacity", "1");
    dashedPath.setAttribute("stroke-width", "3");
    dashedPath.setAttribute("stroke-dasharray", "6 9");
    dashedPath.setAttribute("stroke-linecap", "round");
    dashedPath.setAttribute("fill", "none");
    dashedPath.setAttribute("d", pathData);
    // Add animation using inline CSS
    dashedPath.setAttribute(
      "style",
      `
      stroke-dasharray: 6 9;
      stroke-dashoffset: 18; /* Match the dash array length for smooth looping */
      animation: dashmove 2s linear infinite;
  `
    );
    group.appendChild(dashedPath);

    // Add CSS for the animation
    const style = document.createElement("style");
    style.textContent = `
@keyframes dashmove {
    from {
        stroke-dashoffset: 18;
    }
    to {
        stroke-dashoffset: 0;
    }
}
`;
    document.head.appendChild(style);

    // Create circles with animations
    circleCoordinates.forEach(([cx, cy]) => {
      // Outer animated circle
      const outerCircle = document.createElementNS(svgNamespace, "circle");
      outerCircle.setAttribute("cx", cx);
      outerCircle.setAttribute("cy", cy);
      outerCircle.setAttribute("fill", "none");
      outerCircle.setAttribute("r", "6");
      outerCircle.setAttribute("stroke", "#b4573a");
      outerCircle.setAttribute("stroke-width", "1");

      const animateR = document.createElementNS(svgNamespace, "animate");
      animateR.setAttribute("attributeName", "r");
      animateR.setAttribute("from", "6");
      animateR.setAttribute("to", "12");
      animateR.setAttribute("dur", "1.5s");
      animateR.setAttribute("begin", "0s");
      animateR.setAttribute("repeatCount", "indefinite");

      const animateOpacity = document.createElementNS(svgNamespace, "animate");
      animateOpacity.setAttribute("attributeName", "opacity");
      animateOpacity.setAttribute("from", "1");
      animateOpacity.setAttribute("to", "0");
      animateOpacity.setAttribute("dur", "1.5s");
      animateOpacity.setAttribute("begin", "0s");
      animateOpacity.setAttribute("repeatCount", "indefinite");

      outerCircle.appendChild(animateR);
      outerCircle.appendChild(animateOpacity);

      // Inner static circle
      const innerCircle = document.createElementNS(svgNamespace, "circle");
      innerCircle.setAttribute("cx", cx);
      innerCircle.setAttribute("cy", cy);
      innerCircle.setAttribute("fill", "#b4573a");
      innerCircle.setAttribute("r", "6");

      group.appendChild(outerCircle);
      group.appendChild(innerCircle);
    });

    // Append group to SVG
    svg.appendChild(group);

    if (mapRef.current) {
      mapRef.current.appendChild(svg);
    }
  }

  const handleZoom = (e: React.WheelEvent) => {
    e.preventDefault();

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const cursorX = e.clientX;
    const cursorY = e.clientY;

    const oldScale = scale;
    let newScale = oldScale;
    const factor = 1.2;

    if (e.deltaY < 0) newScale *= factor;
    else newScale /= factor;

    newScale = Math.max(
      initialScale.current,
      Math.min(maxZoom.current, newScale)
    );
    if (newScale === oldScale) return;

    // Compute world coordinates at cursor before zoom
    const worldX = (cursorX - position.x) / oldScale;
    const worldY = (cursorY - position.y) / oldScale;

    // Adjust position so same world point lands under cursor after zoom
    const newX = cursorX - worldX * newScale;
    const newY = cursorY - worldY * newScale;

    setScale(newScale);
    setPosition({ x: newX, y: newY });
  };

  const panAdjustOnDblClick = (e: any) => {
    setScale(maxZoom.current);
    const scaleToAdjust = maxZoom.current / scale;
    const rect = document
      .querySelector("#pan-container")
      ?.getBoundingClientRect();
    if (rect) {
      const deltaX = e.clientX - rect.left;
      const deltaY = e.clientY - rect.top;
      const x = -(scaleToAdjust * deltaX - rect.width / 2);
      const y = -(scaleToAdjust * deltaY - rect.height / 2);
      setPosition({ x, y });
    }
  };

  const initialScale = useRef(null);
  // set initial scale
  useEffect(() => {
    const newScale = window.innerWidth / 1680;
    setScale(newScale);
    initialScale.current = newScale;
  }, []);
  useEffect(() => {
    Object.keys(idMap).map((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.style.fill = "#fef9e0";
      }
    });
  }, []);

  // Handle loc1 styling when it changes
  useEffect(() => {
    // Remove previous loc1 styling
    Object.keys(idMap).forEach((id) => {
      const el = document.getElementById(id);
      if (el && id !== loc1 && id !== loc2) {
        el.classList.remove("location-selected");
      }
    });

    // Add styling to current loc1
    if (loc1) {
      const loc1Element = document.getElementById(loc1);
      if (loc1Element) {
        loc1Element.classList.add("location-selected");
      }
    }
  }, [loc1, loc2]);

  // Handle loc2 styling when it changes
  useEffect(() => {
    // Remove previous loc2 styling (except for loc1)
    Object.keys(idMap).forEach((id) => {
      const el = document.getElementById(id);
      if (el && id !== loc1 && id !== loc2) {
        el.classList.remove("location-selected");
      }
    });

    // Add styling to current loc2
    if (loc2) {
      const loc2Element = document.getElementById(loc2);
      if (loc2Element) {
        loc2Element.classList.add("location-selected");
      }
    }
  }, [loc2, loc1]);

  const handleSetLocation = (loc: any) => {
    // Remove previous location styling
    if (loc1 === "") {
      // Setting loc1
      if (loc1) {
        const prevLoc1Element = document.getElementById(loc1);
        if (prevLoc1Element) {
          prevLoc1Element.classList.remove("location-selected");
        }
      }
      setloc1(loc);
      // Add styling to new loc1
      const newLoc1Element = document.getElementById(loc);
      if (newLoc1Element) {
        newLoc1Element.classList.add("location-selected");
      }
    } else {
      // Setting loc2
      if (loc2) {
        const prevLoc2Element = document.getElementById(loc2);
        if (prevLoc2Element) {
          prevLoc2Element.classList.remove("location-selected");
        }
      }
      setloc2(loc);
      // Add styling to new loc2
      const newLoc2Element = document.getElementById(loc);
      if (newLoc2Element) {
        newLoc2Element.classList.add("location-selected");
      }
    }
  };
  // TODO: try using ref for position, becuase it might be cause rendering issues
  const [startDistance, setstartDistance] = useState(0);
  const handleTouchStart: TouchEventHandler<HTMLDivElement> = (e) => {
    if (e.touches.length === 1) {
      const touch = e.touches[0]; // Get the first touch point
      (e.target as HTMLElement).style.cursor = "grabbing";
      setisGrabbing(true);
      startPosition.current = {
        x: touch.clientX - position.x,
        y: touch.clientY - position.y,
      };
    }
    if (e.touches.length === 2) {
      setstartDistance(getDistance(e.touches));
      console.log(getDistance(e.touches));
    }
  };

  // TODO: need to set the zoom such that the relative position of the fingers to the element is preserved
  const handleTouchMove: TouchEventHandler<HTMLDivElement> = (e) => {
    if (e.touches.length === 1) {
      // --- Panning ---
      const touch = e.touches[0];
      const newX = touch.clientX - startPosition.current.x;
      const newY = touch.clientY - startPosition.current.y;
      setPosition({ x: newX, y: newY });
    }

    if (e.touches.length === 2) {
      // --- Pinch Zoom ---
      e.preventDefault();

      const newDistance = getDistance(e.touches);

      // Sensitivity factor to reduce zoom speed
      const ZOOM_SENSITIVITY = 0.005; // smaller = slower zoom
      const scaleDelta = 1 + (newDistance - startDistance) * ZOOM_SENSITIVITY;

      let newScale = scale * scaleDelta;
      newScale = Math.max(
        initialScale.current,
        Math.min(maxZoom.current, newScale)
      );
      if (newScale === scale) return;

      // Midpoint between touches relative to container
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;

      // World coords under midpoint before zoom
      const worldX = (midX - position.x) / scale;
      const worldY = (midY - position.y) / scale;

      // Keep midpoint fixed
      const newX = midX - worldX * newScale;
      const newY = midY - worldY * newScale;

      setScale(newScale);
      setPosition({ x: newX, y: newY });

      // Reset distance to avoid compounding
      setstartDistance(newDistance);
    }
  };

  const handleTouchEnd: TouchEventHandler<HTMLDivElement> = (e) => {
    if (e.touches.length === 1) {
      // Reset pan start when one finger remains
      const touch = e.touches[0];
      startPosition.current = {
        x: touch.clientX - position.x,
        y: touch.clientY - position.y,
      };
    }

    if (e.touches.length < 2) {
      // Reset pinch state
      setstartDistance(0);
    }
  };

  //
  function getDistance(touches) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  return (
    <div className="w-screen h-svh overflow-hidden bg-sobha-linen flex justify-center items-center relative p-24">
      {/* <Ads
        image="/assets/ads/ad2.jpeg"
        classname="!w-[50svw] mx-auto !right-[50%] translate-x-[50%] mb-2 !h-[10%]"
      /> */}

      <LocationInputs
        handleSubmit={handleSubmit}
        handleClear={handleClear}
        loc1={idMap[loc1]}
        loc2={idMap[loc2]}
        setLoc1={setloc1}
        setLoc2={setloc2}
        setSelectedPath={setselectedPath}
      />

      <Download
        svgRef={mapRef.current as any}
        onOpen={() => setdownloadOpen(true)}
        open={downloadOpen}
        onClose={() => setdownloadOpen(false)}
      />
      <ZoomButtons
        scale={scale}
        setScale={setScale}
        setPosition={setPosition}
        initialScale={initialScale.current}
      />
      {/* this will take care of pan*/}
      <motion.div
        id="pan-container"
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onDoubleClick={(e) => {
          // panAdjustOnDblClick(e);
        }}
        className={`bg-sobha-linen cursor-grab relative z-0 w-full h-full touch-none`}
        initial={false}
        animate={{
          transform: `translate(${position.x}px, ${position.y}px)`,
        }}
        // can have conditional animations?
        transition={{ duration: 0.5, ease: "easeOut" }}
      // style={{
      //   transform: `translate(${position.x}px, ${position.y}px)`,
      // }}
      >
        {/* zoomable div */}
        <motion.div
          id="zoom-container"
          onWheel={handleZoom}
          animate={{
            transform: `matrix(${scale}, 0,0,${scale}, 0, 0)`,
          }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          initial={false}
          style={{
            transformOrigin: "top left",
            minWidth: "100%",
            // aspectRatio: "1.68",
          }}
          className="bg-sobha-linen"
        >
          {/* svg div with fixed initial height and width */}
          <div
            id="svg-container"
            style={{
              width: 1680 + "px", // 1680 is the width of the map
              height: 1000 + "px",
            }}
          >
            {/* @ts-nocheck */}
            <Map ref={mapRef} />
          </div>
        </motion.div>
        {/* overlay */}
        <motion.div
          id="map-overlay"
          className="absolute top-0 left-0 right-0 bottom-0 map-overlay z-10 pointer-events-none"
          animate={{
            width: scale * 1680,
            height: scale * 1000,
          }}
          initial={false}
          transition={{ duration: 0.5, ease: "easeOut" }}
          style={{
            position: "absolute",
          }}
        >
          {selectedPath && (
            <SelectedDetails
              heading={selectedPath}
              selectedPath={selectedPath}
              setSelectedPath={setselectedPath}
              position={position}
              setPosition={setPosition}
              scale={scale}
              setScale={setScale}
              setLocation={handleSetLocation}
              maxZoom={maxZoom.current}
            />
          )}

          {hovered && selectedPath !== hoveredPath && (
            <Details
              hoveredPath={hoveredPath}
              heading={hoveredPath}
              position={position}
              scale={scale}
              selectedPath={selectedPath}
            />
          )}
        </motion.div>
      </motion.div>
      <div className="absolute right-8 bottom-8 w-[200px] h-auto z-50 p-4 bg-sobha-ivory/90 backdrop-blur-sm rounded-xl shadow-lg border border-sobha-sand">
        <img
          src={logo}
          alt="logo"
          className="w-full object-contain drop-shadow-md"
        />
        {/* <div className="border-t border-gray-200 flex items-center pt-1">
          <span className="text-[12px] text-gray-500 font-light tracking-wide uppercase">
            Developed by
          </span>
          <img
            src={cmLogo}
            alt="company logo"
            className="h-8 object-contain opacity-80"
          />
        </div> */}
      </div>
      {/* flat browser for the clicked residential tower */}
      <AnimatePresence>
        {activeTower && (
          <FlatList
            key={activeTower}
            towerId={activeTower}
            activeFlatId={activeFlat?.id ?? null}
            onClose={() => {
              setactiveTower(null);
              setactiveFlat(null);
            }}
            onSelectFlat={(flat: any) => setactiveFlat(flat)}
            onSetStart={(id: string) => pickTowerLocation(1, id)}
            onSetDestination={(id: string) => pickTowerLocation(2, id)}
            onDownloadBrochure={(flat: any) => setbrochureFlat(flat)}
          />
        )}
      </AnimatePresence>

      {/* flat images, centred on screen */}
      <AnimatePresence>
        {activeFlat && (
          <FlatGallery
            flat={activeFlat}
            onClose={() => setactiveFlat(null)}
            onDownloadBrochure={(flat: any) => setbrochureFlat(flat)}
          />
        )}
      </AnimatePresence>

      {/* visitor details gate — the brochure downloads only once it is filled */}
      <AnimatePresence>
        {brochureFlat && (
          <BrochureDialog
            key={brochureFlat.id}
            flat={brochureFlat}
            onClose={() => setbrochureFlat(null)}
            onSubmitted={() => {
              downloadBrochure(brochureFlat);
              setbrochureFlat(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* welcome gate */}
      <AnimatePresence>
        {!entered && <Entry onEnter={() => setEntered(true)} />}
      </AnimatePresence>
    </div>
  );
}

export default App;
