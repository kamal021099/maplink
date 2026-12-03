/* eslint-disable @typescript-eslint/no-explicit-any */
import { getAssetPath } from "../../utils/assets";

type Props = {
  setScale?: any;
  scale?: any;
  setPosition?: any;
  initialScale?: any;
};

export default function ZoomButtons({
  scale,
  setScale,
  setPosition,
  initialScale,
}: Props) {
  return (
    <div className="absolute flex gap-1 sm:gap-2 bottom-4 sm:bottom-8 left-4 sm:left-12 z-50 select-none">
      <div className="p-1 sm:p-2 bg-sobha-ivory/90 border border-sobha-sand shadow-sm rounded-lg">
        <button
          onClick={() => {
            if (scale >= 2) return;
            setScale((prev: any) => (prev += prev / 10));
          }}
          className="flex items-center justify-center"
        >
          <img
            src={getAssetPath("assets/plus.svg")}
            alt="zIn"
            className="inline-block w-[24px] sm:w-[32px] md:w-[32px] aspect-square"
          />
        </button>
      </div>
      <div className="p-1 sm:p-2 bg-sobha-ivory/90 border border-sobha-sand shadow-sm rounded-lg">
        <button
          onClick={() => {
            if (scale <= 0.533) return;
            setScale((prev: any) => (prev -= prev / 10));
          }}
          className="flex items-center justify-center"
        >
          <img
            src={getAssetPath("assets/minus.svg")}
            alt="zOut"
            className="inline-block w-[24px] sm:w-[32px] md:w-[32px] aspect-square"
          />
        </button>
      </div>
      <div className="p-1 sm:p-2 bg-sobha-ivory/90 border border-sobha-sand shadow-sm rounded-lg">
        <button
          onClick={() => {
            if (scale <= 0.533) return;
            setScale(initialScale);
            setPosition({ x: 0, y: -150 });
          }}
          className="flex items-center justify-center"
        >
          <img
            src={getAssetPath("assets/reset.svg")}
            alt="reset"
            className="inline-block w-[24px] sm:w-[32px] md:w-[32px] aspect-square"
          />
        </button>
      </div>
    </div>
  );
}
