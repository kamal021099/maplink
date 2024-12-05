import React, { useState, useRef, useEffect, SyntheticEvent } from "react";
import "./App.css";
import Map from "./assets/mapplic.svg?react";
import LocationInputs from "./components/LocationInputs/LocationInputs";
import Details from "./components/Details/Details";
import panzoom from "panzoom";
import logo from "./assets/maplink.png";

const idMap: {
  [key: string]: string;
} = {
  g050: "Carrefour",
  g450: "Zara",
  g310: "NewYorker",
  g365: "LC",
  g370: "Dr. Max",
};
const locations: {
  [key: string]: string;
} = {
  V1: "Carrefour",
  V4: "Zara",
  V8: "NewYorker",
  V5: "LC",
  V6: "Dr. Max",
};
const vertexMap: {
  [key: string]: string;
} = {
  g050: "V1",
  g450: "V4",
  g310: "V8",
  g365: "V5",
  g370: "V6",
};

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
    console.log(event);
    event.stopPropagation();
    event.target.classList.add("hovered-svg-1");
    // console.log(`Mouse entered: ${event.target.id}`);
    setHovered(true);
    // Get the path element
    const path = event.target;

    // Step 1: Get the bounding box of the path
    const bbox = path.getBBox();

    // Step 2: Calculate the center in the SVG's coordinate system
    const centerX = bbox.x + bbox.width / 2;
    const centerY = bbox.y + bbox.height / 2;

    // Step 3: Transform to screen coordinates
    const svg = path.ownerSVGElement;
    const matrix = path.getScreenCTM();
    const point = svg.createSVGPoint();
    point.x = centerX;
    point.y = centerY;

    const screenPoint = point.matrixTransform(matrix);
    settoolTipPos({ x: screenPoint.x, y: screenPoint.y });
  };
  const handleMouseLeave = (event: any) => {
    event.target.classList.remove("hovered-svg-1");
    // console.log(`Mouse left: ${event.target.id}`);
    setHovered(false);
  };
  const handleClick = (event) => {
    const id = event.target.id;
    if (loc1 === "" && loc2 === "") {
      setloc1(id);
      event.target.classList.add("selected");
    } else if (loc1 !== "" && loc2 === "") {
      setloc2(id);
      event.target.classList.add("selected");
    }
  };

  useEffect(() => {
    // Select the SVG directly from the document by its id
    const svgElement = document.getElementById(
      "promenada-craiova-ground_00000139286873048223725580000001624124750111928240_"
    );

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

  function createSvgMap(pathData, circleCoordinates) {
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

    // Append SVG to the specified div
    const targetDiv = document.getElementById("targetDiv");
    if (targetDiv) {
      targetDiv.appendChild(svg);
    } else {
      console.error(`Div with ID not found.`);
    }
  }

  useEffect(() => {
    // just grab a DOM element
    const element = document.querySelector("#targetDiv") as HTMLElement;
    panzoom(element);
  }, []);

  return (
    // container - this will be fixed

    <div className="flex flex-col w-screen min-h-screen h-screen overflow-hidden bg-white relative justify-center items-center touch-none z-0">
      {/* this will take care of pan */}
      <div
        ref={containerRef}
        id="targetDiv"
        className="map-panzoom touch-none bg-white w-fit h-fit cursor-grab z-0 relative"
      >
        {/* this will take care of zoom */}
        <Map
          onClick={handleClick}
          ref={mapRef}
          style={{
            width: "100%",
            height: "auto",
          }}
        />
        {/* add svg here same size as map programatically */}

        {/* this will take care of details overlay and is relative to the map-panzoom */}
        <div className="map-overlay absolute inset-0 touch-none z-0 pointer-events-none">
          {/* give dynamic position to details */}
          {hovered && (
            <Details
              styles={{
                top: `${toolTipPos.y}px`,
                left: `${toolTipPos.x}px`,
                transform: "translate(-50%, -50%)",
              }}
            />
          )}
        </div>
      </div>
      <LocationInputs
        handleSubmit={handleSubmit}
        handleClear={handleClear}
        loc1={idMap[loc1]}
        loc2={idMap[loc2]}
      />
      <div className="absolute right-8 bottom-8 w-[400px] h-auto">
        <img src={logo} alt="logo" className="w-full object-contain" />
      </div>
    </div>
  );
}

class WeightedGraph {
  constructor() {
    this.adjacencyList = {};
  }

  addVertex(vertex) {
    if (!this.adjacencyList[vertex]) {
      this.adjacencyList[vertex] = [];
    }
  }

  addEdge(vertex1, vertex2, weight) {
    this.adjacencyList[vertex1].push({ node: vertex2, weight });
    this.adjacencyList[vertex2].push({ node: vertex1, weight });
  }

  removeEdge(vertex1, vertex2) {
    this.adjacencyList[vertex1] = this.adjacencyList[vertex1].filter(
      (edge) => edge.node !== vertex2
    );
    this.adjacencyList[vertex2] = this.adjacencyList[vertex2].filter(
      (edge) => edge.node !== vertex1
    );
  }

  removeVertex(vertex) {
    const edges = this.adjacencyList[vertex];
    for (const edge of edges) {
      this.removeEdge(vertex, edge.node);
    }
    delete this.adjacencyList[vertex];
  }

  dijkstra(startVertex, endVertex) {
    const distances = {};
    const previous = {};
    const queue = new PriorityQueue();

    // Initialize distances and previous nodes
    for (const vertex in this.adjacencyList) {
      distances[vertex] = Infinity;
      previous[vertex] = null;
    }
    distances[startVertex] = 0;

    // Enqueue the start vertex
    queue.enqueue(startVertex, 0);

    while (!queue.isEmpty()) {
      const { node, priority } = queue.dequeue();

      if (node === endVertex) {
        const path = [];
        let current = endVertex;
        while (current !== null) {
          path.unshift(current);
          current = previous[current];
        }
        return path;
      }

      if (priority > distances[node]) continue;

      for (const neighbor of this.adjacencyList[node]) {
        const altDistance = distances[node] + neighbor.weight;
        if (altDistance < distances[neighbor.node]) {
          distances[neighbor.node] = altDistance;
          previous[neighbor.node] = node;
          queue.enqueue(neighbor.node, altDistance);
        }
      }
    }

    return null; // No path found
  }
}

type Coordinate = {
  x: number;
  y: number;
};

type Vertices = {
  [key: string]: Coordinate;
};

const vertices: Vertices = {
  V1: { x: 634, y: 434 },
  V2: { x: 644, y: 452 },
  V3: { x: 650, y: 460 },
  V4: { x: 702, y: 547 },
  V5: { x: 814, y: 407 },
  V6: { x: 872, y: 391 },
  V7: { x: 539, y: 499 },
  V8: { x: 443, y: 540 },
};

const edges = "1 2 2 3 3 4 3 5 5 6 2 7 7 8";

const edgesArr = edges.split(" ");
const edgesArr2 = [];
for (let k = 0; k < edgesArr.length; k += 2) {
  const obj = {};
  const vertex1 = `V${edgesArr[k]}`;
  const vertex2 = `V${edgesArr[k + 1]}`;
  const x = vertices[vertex1].x - vertices[vertex2].x;
  const y = vertices[vertex1].y - vertices[vertex2].y;
  const weight = Math.sqrt(x * x + y * y);

  obj.vertex1 = `V${edgesArr[k]}`;
  obj.vertex2 = `V${edgesArr[k + 1]}`;
  obj.weight = weight;

  edgesArr2.push(obj);
}

class PriorityQueue {
  constructor() {
    this.queue = [];
  }

  enqueue(node, priority) {
    this.queue.push({ node, priority });
    this.queue.sort((a, b) => a.priority - b.priority);
  }

  dequeue() {
    return this.queue.shift();
  }

  isEmpty() {
    return this.queue.length === 0;
  }
}

// Example usage:
const graph = new WeightedGraph();

Object.keys(vertices).forEach(function (key, index) {
  graph.addVertex(key);
});

edgesArr2.forEach((edge) => {
  graph.addEdge(edge.vertex1, edge.vertex2, edge.weight);
});

export default App;
