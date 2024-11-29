import React, { useState, useRef, useEffect, SyntheticEvent } from "react";
import "./App.css";
import Map from "./assets/mapplic.svg?react";
import LocationInputs from "./components/LocationInputs/LocationInputs";
import Details from "./components/Details/Details";

function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(0.533);
  const [isPanning, setIsPanning] = useState(false);
  const lastMousePosition = useRef({ x: 0, y: 0 });
  const mapRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [toolTipPos, settoolTipPos] = useState({ x: 0, y: 0 });

  const MAP_WIDTH = 1680; // Width of the map (set according to your map's actual size)
  const MAP_HEIGHT = 1000; // Height of the map (set according to your map's actual size)
  const MIN_SCALE = 1; // Minimum zoom scale
  const MAX_SCALE = 4; // Maximum zoom scale

  const updateTransform = () => {
    return `matrix(${scale}, 0, 0, ${scale}, 0, 0)`;
  };

  const updateTranlation = () => {
    return `matrix(1, 0, 0, 1, ${position.x} , ${position.y})`;
  };

  const handleWheel = (e) => {
    e.preventDefault(); // Prevent default scroll behavior
    const delta = Math.sign(e.deltaY); // Determine scroll direction
    const newScale = Math.max(
      MIN_SCALE,
      Math.min(MAX_SCALE, scale - delta * 0.3)
    ); // Adjust scale with limits
    // console.log(scale - delta * 0.1);

    // let newX = position.x;
    console.log(e.clientX, e.clientY);
    const nx = e.clientX * delta * newScale - e.clientX;
    const ny = e.clientY * delta * newScale - e.clientY;
    // setPosition({ x: nx, y: ny });

    setScale(newScale); // Update the scale
  };

  const handleMouseDown = (e) => {
    console.log(e.preventDefault());
    setIsPanning(true);
    lastMousePosition.current = { x: e.clientX, y: e.clientY }; // Store the initial mouse position
  };

  const handleMouseMove = (e) => {
    if (!isPanning) return; // Only pan if we are currently panning

    const dx = e.clientX - lastMousePosition.current.x; // Change in mouse position
    const dy = e.clientY - lastMousePosition.current.y;

    setPosition((prevPosition) => {
      const newX = prevPosition.x + dx;
      const newY = prevPosition.y + dy;

      console.log(containerRef.current?.clientWidth);
      console.log(containerRef.current?.clientHeight);
      const MAP_WIDTH = containerRef.current?.clientWidth;
      const MAP_HEIGHT = containerRef.current?.clientHeight;

      // Limit panning based on scale
      // const limitedX = Math.min(
      //   0,
      //   Math.max(newX, containerRef.current?.clientWidth - MAP_WIDTH * scale)
      // );
      // const limitedY = Math.min(
      //   0,
      //   Math.max(newY, containerRef.current?.clientHeight - MAP_HEIGHT * scale)
      // );

      const containerWidth = containerRef.current?.clientWidth || 0;
      const containerHeight = containerRef.current?.clientHeight || 0;
      const mapWidth = MAP_WIDTH * scale;
      const mapHeight = MAP_HEIGHT * scale;

      const limitedX = Math.max(
        Math.min(newX, 0), // Don't allow panning beyond the left edge
        containerWidth - mapWidth // Don't allow panning beyond the right edge
      );

      const limitedY = Math.max(
        Math.min(newY, 0), // Don't allow panning beyond the top edge
        containerHeight - mapHeight // Don't allow panning beyond the bottom edge
      );

      return { x: limitedX, y: limitedY };
    });

    lastMousePosition.current = { x: e.clientX, y: e.clientY }; // Update last mouse position
  };

  const handleMouseUp = () => {
    setIsPanning(false); // Stop panning
  };

  useEffect(() => {
    // window.addEventListener("wheel", handleWheel, { passive: false }); // Add wheel event listener
    window.addEventListener("mousemove", handleMouseMove); // Add mousemove event listener
    window.addEventListener("mouseup", handleMouseUp); // Add mouseup event listener

    return () => {
      // window.removeEventListener("wheel", handleWheel); // Clean up on unmount
      window.removeEventListener("mousemove", handleMouseMove); // Clean up
      window.removeEventListener("mouseup", handleMouseUp); // Clean up
    };
  }, [isPanning]);

  useEffect(() => {
    const preventDefaultZoom = (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault(); // Prevent browser zoom on pinch or ctrl+scroll
      }
    };

    window.addEventListener("wheel", preventDefaultZoom, { passive: false });

    return () => {
      window.removeEventListener("wheel", preventDefaultZoom);
    };
  }, []);

  useEffect(() => {
    const handleMouseEnter = (event: any) => {
      const path = event.target;
      event.target.classList.add("hovered-svg-1");
      console.log(`Mouse entered: ${event.target.id}`);
      setHovered(true);
      const rect = path.getBoundingClientRect();

      // Calculate center of the path
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      settoolTipPos({ x: centerX, y: centerY });
    };

    const handleMouseLeave = (event: any) => {
      event.target.classList.remove("hovered-svg-1");
      console.log(`Mouse left: ${event.target.id}`);
      setHovered(false);
    };

    // Select the SVG directly from the document by its id
    const svgElement = document.getElementById(
      "promenada-craiova-ground_00000139286873048223725580000001624124750111928240_"
    );

    if (svgElement) {
      const elementsWithId = svgElement.querySelectorAll("[id]");
      elementsWithId.forEach((element) => {
        element.addEventListener("mouseover", handleMouseEnter);
        element.addEventListener("mouseleave", handleMouseLeave);
      });

      // Cleanup event listeners on unmount
      return () => {
        elementsWithId.forEach((element) => {
          element.removeEventListener("mouseenter", handleMouseEnter);
          element.removeEventListener("mouseleave", handleMouseLeave);
        });
      };
    }
  }, []);

  return (
    // container - this will be fixed
    <div
      className="flex flex-col w-screen min-h-screen h-screen overflow-hidden bg-white relative justify-center items-center touch-none z-0"
      ref={containerRef}
    >
      {/* this will take care of pan */}
      <div
        className="map-panzoom touch-none bg-amber-400 w-[90%] h-[90%] cursor-grab z-0 relative"
        onMouseDown={handleMouseDown} // Start panning on mousedown
        style={{
          cursor: isPanning ? "grabbing" : "grab",
          transform: updateTranlation(),
        }}
      >
        {/* this will take care of zoom */}
        <div
          className="map-zoom bg-black relative overflow-visible min-w-[100%] z-0 aspect-[1.68/1]"
          onWheel={handleWheel}
          style={{ transform: updateTransform() }} // Apply the transformation
        >
          {/* testing another div here  */}
          {/* and it worked */}
          <div className="w-[1680px] h-[1000px]">
            <Map
              ref={mapRef}
              style={{
                width: "100%",
                height: "auto",
              }}
            />
          </div>
        </div>
        {/* this will take care of details overlay and is relative to the map-panzoom */}
        <div
          style={{ transform: updateTransform() }} // Apply the transformation
          className="map-overlay absolute bg-red-500 inset-0 opacity-35 touch-none z-0 pointer-events-none"
        >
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
      <LocationInputs />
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

let vertices = {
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

console.log(vertices);

export default App;
