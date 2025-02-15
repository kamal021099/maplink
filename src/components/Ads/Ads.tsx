import React from "react";
import "./Ads.css";

enum Positon {
  Top = "top",
  Bottom = "bottom",
  Left = "left",
  Right = "right",
}

type Props = {
  position?: string;
};

export default function Ads({ position = Positon.Top }: Props) {
  return (
    <div
      style={{
        position: "fixed",
        width: `${
          position === Positon.Top || position === Positon.Bottom
            ? "100%"
            : "20%"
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
      className="z-40"
    >
      Ads
    </div>
  );
}
