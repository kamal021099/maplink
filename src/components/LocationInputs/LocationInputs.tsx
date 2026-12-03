/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect } from "react";
import Categories from "../Categories/Categories";
import "./LocationInputs.css";
import { idMap } from "../../utils/data";
// import Ads from "../Ads/Ads";
// import getAssetPath from "../../utils/assets";

type Props = {
  loc1?: string;
  loc2?: string;
  handleSubmit?: () => void;
  handleClear?: () => void;
  setSelectedPath?: any;
  setLoc1?: (val: string) => void;
  setLoc2?: (val: string) => void;
};

export default function LocationInputs({
  loc1 = "",
  loc2 = "",
  handleSubmit,
  handleClear,
  setSelectedPath,
  setLoc1,
  setLoc2,
}: Props) {
  // calcluate scale level as per screen size
  console.log(loc1, loc2);
  const scaleLevel = () => {
    const width =
      window.innerWidth ||
      document.documentElement.clientWidth ||
      document.body.clientWidth;
    if (width <= 768) {
      return 0.6;
    }
    if (width <= 1440) {
      return 0.8;
    }
    if (width <= 1920) {
      return 1;
    }
    return 1.5;
  };

  // Build options array
  const options = Object.entries(idMap).map(([key, value]) => ({ key, value }));

  // Autocomplete logic - separate states for search input and selected value
  const [searchInput1, setSearchInput1] = React.useState("");
  const [searchInput2, setSearchInput2] = React.useState("");
  const [filteredOptions1, setFilteredOptions1] = React.useState<
    { key: string; value: string }[]
  >([]);
  const [filteredOptions2, setFilteredOptions2] = React.useState<
    { key: string; value: string }[]
  >([]);
  const [showDropdown1, setShowDropdown1] = React.useState(false);
  const [showDropdown2, setShowDropdown2] = React.useState(false);

  useEffect(() => {
    setSearchInput1(loc1);
    setSearchInput2(loc2);
  }, [loc1, loc2]);

  const handleInput1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchInput1(val);
    setShowDropdown1(true);
    setFilteredOptions1(
      options.filter(
        (opt) =>
          opt.value.toLowerCase().includes(val.toLowerCase()) ||
          opt.key.toLowerCase().includes(val.toLowerCase())
      )
    );
  };
  const handleInput2Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchInput2(val);
    setShowDropdown2(true);
    setFilteredOptions2(
      options.filter(
        (opt) =>
          opt.value.toLowerCase().includes(val.toLowerCase()) ||
          opt.key.toLowerCase().includes(val.toLowerCase())
      )
    );
  };

  const handleFocus1 = () => {
    setSearchInput1("");
    setShowDropdown1(true);
    setFilteredOptions1(options);
  };

  const handleFocus2 = () => {
    setSearchInput2("");
    setShowDropdown2(true);
    setFilteredOptions2(options);
  };

  const handleSelect1 = (key: string) => {
    setSearchInput1(idMap[key]);

    setShowDropdown1(false);
    if (setLoc1) setLoc1(key);
    if (setSelectedPath) setSelectedPath(key);
  };
  const handleSelect2 = (key: string) => {
    setSearchInput2(idMap[key]);
    setShowDropdown2(false);
    if (setLoc2) setLoc2(key);
    if (setSelectedPath) setSelectedPath(key);
  };

  return (
    <div
      className="flex flex-col gap-3 p-4 bg-sobha-ivory/95 backdrop-blur-sm border border-sobha-sand shadow-lg rounded-xl text-sobha-ink absolute top-8 left-8 z-10 select-none max-h-[85%] overflow-hidden max-w-[15%]"
      style={{
        transformOrigin: "top left",
        transform: `scale(${scaleLevel()})`,
      }}
    >
      <p className="font-serif text-xl leading-none text-sobha-ink">Directions</p>
      <div className="flex flex-col gap-3">
        <div style={{ position: "relative" }}>
          <label className="block text-xs uppercase tracking-[0.18em] text-sobha-bronze mb-1">From</label>
          <input
            className="input-loc"
            type="text"
            value={searchInput1}
            onChange={handleInput1Change}
            onFocus={handleFocus1}
            onBlur={() => setTimeout(() => setShowDropdown1(false), 150)}
            placeholder="Select from"
            autoComplete="off"
          />
          {showDropdown1 && (
            <ul className="autocomplete-dropdown">
              {filteredOptions1.map((opt) => (
                <li
                  key={opt.key}
                  onMouseDown={() => handleSelect1(opt.key)}
                  style={{ cursor: "pointer", padding: "4px 8px" }}
                >
                  {opt.value} <span style={{ color: "#888" }}>({opt.key})</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div style={{ position: "relative" }}>
          <label className="block text-xs uppercase tracking-[0.18em] text-sobha-bronze mb-1">To</label>
          <input
            className="input-loc"
            type="text"
            value={searchInput2}
            onChange={handleInput2Change}
            onFocus={handleFocus2}
            onBlur={() => setTimeout(() => setShowDropdown2(false), 150)}
            placeholder="Select to"
            autoComplete="off"
          />
          {showDropdown2 && (
            <ul className="autocomplete-dropdown">
              {filteredOptions2.map((opt) => (
                <li
                  key={opt.key}
                  onMouseDown={() => handleSelect2(opt.key)}
                  style={{ cursor: "pointer", padding: "4px 8px" }}
                >
                  {opt.value} <span style={{ color: "#888" }}>({opt.key})</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex gap-2">
          <button
            className="bg-sobha-ink hover:bg-sobha-bark text-sobha-ivory font-semibold py-2 px-2 rounded-md grow"
            onClick={() => {
              if (handleSubmit) {
                handleSubmit();
              }
            }}
          >
            Show way
          </button>
          <button
            className="bg-sobha-brass hover:bg-sobha-champagne text-sobha-ink font-semibold py-2 px-2 rounded-md grow"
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

      {/* <div className="mb-4">
        <Ads
          classname="!static !object-cover !w-full !h-auto !pointer-events-none rounded-l pt-4"
          image={getAssetPath("/assets/ads/ad2.jpg")}
          position="RIGHT"
        />
      </div> */}
    </div>
  );
}
