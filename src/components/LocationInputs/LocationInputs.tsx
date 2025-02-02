import React from "react";
import "./LocationInputs.css";

type Props = {
  loc1?: string;
  loc2?: string;
  handleSubmit?: () => void;
  handleClear?: () => void;
};

export default function LocationInputs({
  loc1 = "",
  loc2 = "",
  handleSubmit,
  handleClear,
}: Props) {
  return (
    <div className="flex flex-col gap-3 p-4 bg-slate-300 rounded-lg absolute top-8 left-8 z-10">
      <p className="font-bold">Directions</p>
      <div className="flex flex-col gap-3">
        <input
          className="input-loc"
          type="text"
          value={loc1}
          placeholder="Select from"
        />
        <input
          className="input-loc"
          type="text"
          value={loc2}
          placeholder="Select to"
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
    </div>
  );
}
