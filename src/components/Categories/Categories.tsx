/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import { Drawer, Select } from "antd";
import { categorizedBrands, idMap } from "../../utils/data";
import { useEffect, useState } from "react";
import { getAssetPath } from "../../utils/assets";

export default function Categories({ setSelectedPath }: any) {
  const [open, setopen] = useState(false);
  const [selectValue, setSelectValue] = useState<string>("all");
  const handleSelectChange = (value) => {
    setSelectValue(value);
  };

  useEffect(() => {
    // highlight the boxes
    // on return highlight "all" the boxes
    const colorToFill = selectValue === "all" ? "#fef9e0" : "#f3a2a2";
    Object.keys(idMap).map((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.style.fill = "#fef9e0";
      }
    });
    categorizedBrands[selectValue].brands.forEach((o) => {
      const ele = document.querySelector("#" + o.code);
      if (ele) {
        console.log(ele);
        ele.style.fill = colorToFill;
      }
    });
  }, [selectValue]);

  return (
    <div>
      <div
        onClick={() => {
          setopen(true);
        }}
        className="p-2 bg-black rounded-lg text-white cursor-pointer font-bold"
      >
        <button>Categories</button>
      </div>

      {/* Show selected category with remove option */}
      {selectValue !== "all" && (
        <div className="mt-1   pr-2 pl-1 rounded-lg flex items-center justify-between shadow-sm">
          <span className="text-[12px] font-bold text-black">
            <span className="italic font-normal text-black">
              Category Selected:
            </span>{" "}
            <span className="italic font-bold text-black">
              {categorizedBrands[selectValue]?.label}
            </span>
          </span>
          <button
            onClick={() => setSelectValue("all")}
            className="text-blue-400 hover:text-red-500 hover:bg-red-50 font-bold text-lg p-1 ml-1 w-3 h-3 rounded-full flex items-center justify-center transition-all duration-200"
            title="Remove filter"
          >
            ×
          </button>
        </div>
      )}

      <Drawer
        title="Find your favourite store"
        onClose={() => setopen(false)}
        open={open}
        placement="left"
      >
        <Select
          defaultValue="all"
          onChange={handleSelectChange}
          style={{
            width: "100%",
          }}
          options={Object.keys(categorizedBrands).map((cat: string) => {
            return {
              value: cat,
              label: categorizedBrands[cat].label,
            };
          })}
        />
        {categorizedBrands[selectValue].brands.map((brand: any) => (
          <div
            onClick={() => {
              setSelectedPath(brand.code);
              setopen(false);
            }}
            className="py-4 pl-2 flex gap-4 items-center cursor-pointer"
            key={brand.code}
          >
            <img
              src={getAssetPath(`assets/logosByIds/${brand.code}.svg`)}
              className="inline-block w-[60px] aspect-square"
              alt={brand.name}
            />
            <h1 className="text-2xl">{brand.name}</h1>
          </div>
        ))}
      </Drawer>
    </div>
  );
}
