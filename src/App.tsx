import "./App.css";
import Map from "./assets/mapplic.svg?react";

function App() {
  return (
    <div className="max-h-[100vh] max-w-[100vw] w-screen h-screen overflow-hidden">
      <Map
        style={{
          width: "100%",
          height: "100%",
        }}
      />
      ;
    </div>
  );
}

export default App;
