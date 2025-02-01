/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useRef, useEffect } from "react";
import "./App.css";
// import Map from "./assets/mapplic.svg?react";
import Map from "./assets/mapplic.svg";
import LocationInputs from "./components/LocationInputs/LocationInputs";
// import Details from "./components/Details/Details";
import panzoom from "panzoom";
import logo from "./assets/maplink.png";
import { edges, vertices, vertexMap, idMap } from "./utils/data";
import { makeGraph } from "./utils/graph";
// import Panzoom from "@panzoom/panzoom";
import Download from "./components/Drawer/Download";

const graph = makeGraph(vertices, edges);

function App() {
  const mapRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [toolTipPos, settoolTipPos] = useState({ x: 0, y: 0 });
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [pathData, setpathData] = useState("");
  const [loc1, setloc1] = useState("");
  const [loc2, setloc2] = useState("");
  const [downloadOpen, setdownloadOpen] = useState<boolean>(false);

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
    }
  };

  const handleClear = () => {
    setStart("");
    setEnd("");
    setloc1("");
    setloc2("");
    setpathData("");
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
    setHovered(true);
  };
  const handleMouseLeave = (event: any) => {
    event.target.classList.remove("hovered-svg-1");
    // console.log(`Mouse left: ${event.target.id}`);
    setHovered(false);
  };
  interface ClickEvent extends React.MouseEvent<SVGElement, MouseEvent> {
    target: SVGElement & { id: string };
  }
  const handleClick = (event: ClickEvent) => {
    const id = event.target.id;
    if (loc1 === "") {
      setloc1(id);
      event.target.classList.add("selected");
    } else if (loc2 === "") {
      setloc2(id);
      event.target.classList.add("selected");
    }
    return;
  };

  // adding events
  useEffect(() => {
    const svgElement = document.getElementById("MLOC-ground");

    if (svgElement) {
      const elementsWithId = svgElement.querySelectorAll("[id]");
      elementsWithId.forEach((element) => {
        element.addEventListener("mouseover", handleMouseEnter);
        element.addEventListener("mouseleave", handleMouseLeave);
        // element.addEventListener("click", handleClick);
      });

      // Cleanup event listeners on unmount
      return () => {
        elementsWithId.forEach((element) => {
          element.removeEventListener("mouseenter", handleMouseEnter);
          element.removeEventListener("mouseleave", handleMouseLeave);
          // element.removeEventListener("click", handleClick);
        });
      };
    }
  }, []);

  function createSvgMap(pathData: any, circleCoordinates: any) {
    // Create SVG element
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
    solidPath.setAttribute("stroke", "#e94b4b");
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
    dashedPath.setAttribute("stroke", "#e94b4b");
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
      outerCircle.setAttribute("stroke", "#e94b4b");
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
      innerCircle.setAttribute("fill", "#e94b4b");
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

  useEffect(() => {
    // just grab a DOM element
    const element = document.querySelector("#targetDiv") as HTMLElement;
    const pz = panzoom(element);
    // const panzoom = Panzoom(element);
    // element.addEventListener("wheel", panzoom.zoomWithWheel);

    pz.on("pan", () => {
      console.log("panning");
      // Get the path element
      const path = document.querySelector(".hovered-svg-1") as SVGPathElement;
      // Step 1: Get the bounding box of the path
      if (path) {
        const bbox = path.getBBox();
        const t = pz.getTransform();
        // Step 2: Calculate the center in the SVG's coordinate system
        const centerX = bbox.x + bbox.width / 2 + t.x / t.scale;
        const centerY = bbox.y + bbox.height / 2 + t.y / t.scale;
        console.log({ centerX, centerY });
        // Step 3: Transform to screen coordinates
        const svg = path.ownerSVGElement;
        const matrix = path.getCTM();
        if (svg) {
          const point = svg.createSVGPoint();
          point.x = centerX;
          point.y = centerY;
          const screenPoint = point.matrixTransform(matrix);
          settoolTipPos({ x: screenPoint.x, y: screenPoint.y });
        }
      }
    });
    pz.on("zoom", () => {
      console.log("zooming");
      // Get the path element
      const path = document.querySelector(".hovered-svg-1") as SVGPathElement;
      // Step 1: Get the bounding box of the path
      if (path) {
        const bbox = path.getBBox();
        const t = pz.getTransform();
        // Step 2: Calculate the center in the SVG's coordinate system
        const centerX = bbox.x + bbox.width / 2 + t.x / t.scale;
        const centerY = bbox.y + bbox.height / 2 + t.y / t.scale;
        console.log({ bbox, t, centerX, centerY });
        // Step 3: Transform to screen coordinates
        const svg = path.ownerSVGElement;
        const matrix = path.getCTM();
        if (svg) {
          const point = svg.createSVGPoint();
          point.x = centerX;
          point.y = centerY;
          const screenPoint = point.matrixTransform(matrix);
          settoolTipPos({ x: screenPoint.x, y: screenPoint.y });
        }
      }
    });
  }, []);

  return (
    <div className="flex flex-col w-screen min-h-screen h-screen overflow-hidden bg-white relative justify-center items-center touch-none z-0">
      {/* this will take care of pan and zoom */}
      <div
        ref={containerRef}
        id="targetDiv"
        className="map-panzoom touch-none bg-white w-fit h-fit cursor-grab z-0"
      >
        <Map
          onClick={handleClick}
          ref={mapRef}
          style={{
            width: "100%",
            height: "auto",
          }}
        />
      </div>
      {/* give dynamic position to details */}
      {/* <div
        id="testChild"
        className="map-overlay absolute w-fit h-fit touch-none z-0 pointer-events-none"
      >
        {hovered && (
          <Details
            styles={{
              top: `${toolTipPos.y}px`,
              left: `${toolTipPos.x}px`,
              transform: "translate(-50%, -50%)",
            }}
          />
        )}
      </div> */}
      <LocationInputs
        handleSubmit={handleSubmit}
        handleClear={handleClear}
        loc1={idMap[loc1]}
        loc2={idMap[loc2]}
      />
      <div className="absolute right-8 bottom-8 w-[400px] h-auto">
        <img src={logo} alt="logo" className="w-full object-contain" />
      </div>

      <Download
        svgRef={mapRef.current as any}
        onOpen={() => setdownloadOpen(true)}
        open={downloadOpen}
        onClose={() => setdownloadOpen(false)}
      />
    </div>
  );
}

export default App;
