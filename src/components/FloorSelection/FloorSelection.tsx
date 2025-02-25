export default function FloorSelection({ floor, setfloor }) {
  const totalFloors = 2;
  return (
    <div className="absolute top-8 right-32 z-10 flex flex-col gap-1">
      {Array(totalFloors)
        .fill(0)
        .map((_, index) => {
          return (
            <button
              className={`${floor === index + 1 ? "font-bold" : ""} border p-2`}
              key={index}
              onClick={() => setfloor(index + 1)}
            >
              {index === 1 ? "Ground Floor" : "First Floor"}
            </button>
          );
        })}
    </div>
  );
}
