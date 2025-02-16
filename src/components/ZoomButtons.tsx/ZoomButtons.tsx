/* eslint-disable @typescript-eslint/no-explicit-any */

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
    <div className="absolute flex gap-2 bottom-8 left-12 z-10">
      <div className="p-2 bg-slate-300 rounded-lg z-10">
        <button
          onClick={() => {
            if (scale >= 2) return;
            setScale((prev: any) => (prev += prev / 10));
          }}
        >
          <img
            src="/src/assets/plus.svg"
            alt="zIn"
            className="inline-block w-[40px] aspect-square"
          />
        </button>
      </div>
      <div className="p-2 bg-slate-300 rounded-lg z-10">
        <button
          onClick={() => {
            if (scale <= 0.533) return;
            setScale((prev: any) => (prev -= prev / 10));
          }}
        >
          <img
            src="/src/assets/minus.svg"
            alt="zOut"
            className="inline-block w-[40px] aspect-square"
          />
        </button>
      </div>
      <div className="p-2 bg-slate-300 rounded-lg z-10">
        <button
          onClick={() => {
            if (scale <= 0.533) return;
            setScale(initialScale);
            setPosition({ x: 0, y: 0 });
          }}
        >
          <img
            src="/src/assets/reset.svg"
            alt="reset"
            className="inline-block w-[40px] aspect-square"
          />
        </button>
      </div>
    </div>
  );
}
