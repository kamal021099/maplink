import "./Ads.css";

enum Positon {
  Top = "top",
  Bottom = "bottom",
  Left = "left",
  Right = "right",
}

type Props = {
  position?: string;
  classname?: string;
  image?: string;
};

export default function Ads({
  position = Positon.Top,
  classname,
  image,
}: Props) {
  return (
    <div
      style={{
        position: "fixed",
        width: `${
          position === Positon.Top || position === Positon.Bottom
            ? "100%"
            : "15%"
        }`,
        height: `${
          position === Positon.Top || position === Positon.Bottom
            ? "20%"
            : "100%"
        }`,
        background: "#d3d3d3",
        bottom: 0,
        right: 0,
      }}
      className={`z-40 ${classname}`}
    >
      {image ? (
        <img
          src={image}
          className="w-full h-full object-cover origin-center inline-block"
          alt="ad"
        />
      ) : (
        <iframe
          width="100%"
          height="100%"
          src="https://www.youtube.com/embed/tgbNymZ7vqY?autoplay=1&mute=1&loop=1"
        ></iframe>
      )}
    </div>
  );
}
