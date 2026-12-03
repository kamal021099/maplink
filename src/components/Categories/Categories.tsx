/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import { Drawer, Select, Checkbox } from "antd";
import { categorizedBrands, idMap, offers } from "../../utils/data";
import { useEffect, useState } from "react";
import { getAssetPath } from "../../utils/assets";

export default function Categories({ setSelectedPath }: any) {
  const [open, setopen] = useState(false);
  const [selectValue, setSelectValue] = useState<string>("all");
  const [showOnlyWithOffers, setShowOnlyWithOffers] = useState(false);

  const handleSelectChange = (value) => {
    setSelectValue(value);
  };

  const getOfferForBrand = (brandCode: string) => {
    return offers.find((offer) => offer.code === brandCode);
  };

  const filteredBrands = showOnlyWithOffers
    ? categorizedBrands[selectValue].brands.filter((brand) =>
        offers.some((offer) => offer.code === brand.code)
      )
    : categorizedBrands[selectValue].brands;

  useEffect(() => {
    // highlight the boxes
    // on return highlight "all" the boxes
    const colorToFill = selectValue === "all" ? "#EFE7D8" : "#E8D9BE";
    Object.keys(idMap).map((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.style.fill = "#EFE7D8";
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
        className="p-2 bg-sobha-ink hover:bg-sobha-bark rounded-lg text-sobha-ivory cursor-pointer font-semibold transition-colors"
      >
        <button>Offers and Categories</button>
      </div>

      {/* Show selected category with remove option */}
      {selectValue !== "all" && (
        <div className="mt-1   pr-2 pl-1 rounded-lg flex items-center justify-between shadow-sm">
          <span className="text-[12px] font-bold text-sobha-ink">
            <span className="italic font-normal text-sobha-bronze">
              Category Selected:
            </span>{" "}
            <span className="italic font-bold text-sobha-ink">
              {categorizedBrands[selectValue]?.label}
            </span>
          </span>
          <button
            onClick={() => setSelectValue("all")}
            className="text-sobha-brass hover:text-sobha-clay hover:bg-sobha-cream font-bold text-lg p-1 ml-1 w-3 h-3 rounded-full flex items-center justify-center transition-all duration-200"
            title="Remove filter"
          >
            ×
          </button>
        </div>
      )}

      <Drawer
        title="Explore residences & amenities"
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

        <div className="mt-4 mb-4">
          <Checkbox
            checked={showOnlyWithOffers}
            onChange={(e) => setShowOnlyWithOffers(e.target.checked)}
          >
            Show only with offers
          </Checkbox>
        </div>

        {filteredBrands.map((brand: any) => {
          const offer = getOfferForBrand(brand.code);
          return (
            <div
              onClick={() => {
                setSelectedPath(brand.code);
                setopen(false);
              }}
              className="py-4 pl-2 flex gap-4 items-center cursor-pointer border-b border-sobha-sand hover:bg-sobha-cream/60"
              key={brand.code}
            >
              <img
                src={getAssetPath(`assets/logosByIds/${brand.code}.svg`)}
                className="inline-block w-[60px] aspect-square"
                alt={brand.name}
              />
              <div className="flex-1">
                <h1 className="text-2xl font-serif text-sobha-ink">{brand.name}</h1>
                {offer && (
                  <div className="mt-1 inline-block bg-sobha-clay text-sobha-ivory px-3 py-1 rounded-full text-sm font-semibold">
                    {offer.offerType === "upto" ? "Upto" : "Flat"}{" "}
                    {offer.offerPercent}% OFF
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </Drawer>
    </div>
  );
}
