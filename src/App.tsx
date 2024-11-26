import React, { useState, useRef, useEffect } from "react";
import "./App.css";
import Map from "./assets/mapplic.svg?react";
import LocationInputs from "./components/LocationInputs/LocationInputs";

function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const lastMousePosition = useRef({ x: 0, y: 0 });
  const mapRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const MAP_WIDTH = 2000; // Width of the map (set according to your map's actual size)
  const MAP_HEIGHT = 1000; // Height of the map (set according to your map's actual size)
  const MIN_SCALE = 1; // Minimum zoom scale
  const MAX_SCALE = 2; // Maximum zoom scale

  const updateTransform = () => {
    return `matrix(${scale}, 0, 0, ${scale}, ${position.x}, ${position.y})`;
  };

  const handleWheel = (e) => {
    e.preventDefault(); // Prevent default scroll behavior
    const delta = Math.sign(e.deltaY); // Determine scroll direction
    const newScale = Math.max(
      MIN_SCALE,
      Math.min(MAX_SCALE, scale - delta * 0.1)
    ); // Adjust scale with limits

    // Calculate the mouse position relative to the map-zoom div
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left; // Mouse position relative to the map-zoom div
    const mouseY = e.clientY - rect.top;

    // Calculate the new position adjustment
    const scaleFactor = newScale / scale; // Factor to adjust the position
    const newPositionX = mouseX * (1 - scaleFactor);
    const newPositionY = mouseY * (1 - scaleFactor);

    setPosition((prevPosition) => ({
      x: prevPosition.x + newPositionX,
      y: prevPosition.y + newPositionY,
    }));

    setScale(newScale); // Update the scale
  };

  const handleMouseDown = (e) => {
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

      // Limit panning based on scale
      const limitedX = Math.min(
        0,
        Math.max(newX, containerRef.current?.clientWidth - MAP_WIDTH * scale)
      );
      const limitedY = Math.min(
        0,
        Math.max(newY, containerRef.current?.clientHeight - MAP_HEIGHT * scale)
      );

      return { x: limitedX, y: limitedY };
    });

    lastMousePosition.current = { x: e.clientX, y: e.clientY }; // Update last mouse position
  };

  const handleMouseUp = () => {
    setIsPanning(false); // Stop panning
  };

  useEffect(() => {
    window.addEventListener("wheel", handleWheel, { passive: false }); // Add wheel event listener
    window.addEventListener("mousemove", handleMouseMove); // Add mousemove event listener
    window.addEventListener("mouseup", handleMouseUp); // Add mouseup event listener

    return () => {
      window.removeEventListener("wheel", handleWheel); // Clean up on unmount
      window.removeEventListener("mousemove", handleMouseMove); // Clean up
      window.removeEventListener("mouseup", handleMouseUp); // Clean up
    };
  }, [isPanning]);

  return (
    // container - this will be fixed
    <div
      className="w-screen min-h-screen h-screen overflow-hidden bg-white relative flex justify-center items-center"
      ref={containerRef}
    >
      {/* this will take care of pan */}
      <div
        className="map-panzoom bg-white w-[80%] h-[80%] cursor-grab"
        onMouseDown={handleMouseDown} // Start panning on mousedown
        style={{ cursor: isPanning ? "grabbing" : "grab" }} // Change cursor based on panning state
      >
        {/* this will take care of zoom */}
        <div
          className="map-zoom bg-white"
          onWheel={handleWheel}
          style={{ transform: updateTransform() }} // Apply the transformation
        >
          <Map
            ref={mapRef}
            style={{
              width: "100%",
              height: "100%",
            }}
          />
        </div>
      </div>
      <LocationInputs />
    </div>
  );
}

export default App;
