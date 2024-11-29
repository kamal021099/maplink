import React from "react";
import "./LocationInputs.css";

type Props = {
  loc1?: string;
  loc2?: string;
  onSubmit?: (e: any) => void;
};

export default function LocationInputs({
  loc1 = "",
  loc2 = "",
  onSubmit = (e) => {
    e.target.preventDefault();
  },
}: Props) {
  return (
    <div className="flex flex-col gap-2 p-2 bg-slate-300 rounded-lg absolute top-8 left-8">
      <p>Directions</p>
      <form className="flex flex-col gap-2">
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
        <button type="submit" onSubmit={onSubmit}>
          Show way
        </button>
      </form>
    </div>
  );
}
