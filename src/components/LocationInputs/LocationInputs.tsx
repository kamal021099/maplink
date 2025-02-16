/* eslint-disable @typescript-eslint/no-explicit-any */
import Categories from "../Categories/Categories";
import "./LocationInputs.css";

type Props = {
  loc1?: string;
  loc2?: string;
  handleSubmit?: () => void;
  handleClear?: () => void;
  setSelectedPath?: any;
};

export default function LocationInputs({
  loc1 = "",
  loc2 = "",
  handleSubmit,
  handleClear,
  setSelectedPath,
}: Props) {
  // calcluate scale level as per screen size
  const scaleLevel = () => {
    const width =
      window.innerWidth ||
      document.documentElement.clientWidth ||
      document.body.clientWidth;
    if (width <= 768) {
      return 0.6;
    }
    if (width <= 1024) {
      return 0.8;
    }
    if (width <= 1366) {
      return 1;
    }
    if (width <= 1440) {
      return 1;
    }
    if (width <= 1920) {
      return 1.2;
    }
    return 2;
  };

  return (
    <div
      className="flex flex-col gap-3 p-4 bg-slate-300 rounded-lg absolute top-8 left-8 z-10"
      style={{
        transformOrigin: "top left",
        transform: `scale(${scaleLevel()})`,
      }}
    >
      <p className="font-bold">Directions</p>
      <div className="flex flex-col gap-3">
        <input
          className="input-loc"
          type="text"
          value={loc1}
          placeholder="Select from"
          readOnly
        />
        <input
          className="input-loc"
          type="text"
          value={loc2}
          placeholder="Select to"
          readOnly
        />
        <div className="flex gap-2">
          <button
            // type="submit"
            className="bg-black hover:bg-slate-800 text-white font-bold py-2 px-2 rounded-md grow"
            onClick={() => {
              if (handleSubmit) {
                handleSubmit();
              }
            }}
          >
            Show way
          </button>
          <button
            className="bg-blue-500 hover:bg-blue-500 text-white font-bold py-2 px-2 rounded-md grow"
            onClick={() => {
              if (handleClear) {
                handleClear();
              }
            }}
          >
            Clear
          </button>
        </div>
      </div>

      <Categories setSelectedPath={setSelectedPath} />
    </div>
  );
}
