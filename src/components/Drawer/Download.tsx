/* eslint-disable @typescript-eslint/no-explicit-any */
import { Drawer } from "antd";
import { useCapture } from "../../hooks/useCapture";
import QRCode from "react-qr-code";
import { Spin } from "antd";
import { useEffect, useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
  svgRef: any;
};

export default function Download({ onOpen, onClose, open, svgRef }: Props) {
  const { mutate: upload, isPending, isError, data } = useCapture();
  const [url, seturl] = useState<string>("www.google.com");

  const handleDownload = async () => {
    await captureSnapshot();
  };

  useEffect(() => {
    if (data && !isError && !isPending) {
      seturl(data.url);
    }
  }, [data]);

  async function captureSnapshot() {
    const svg = svgRef;
    console.log(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (svg) {
      const { width, height } = svg.getBBox();
      canvas.width = width;
      canvas.height = height;
      setTimeout(() => {
        const svgData = new XMLSerializer().serializeToString(svg);
        const img = new Image();
        img.onload = async () => {
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
          }
          // Convert the canvas to a data URL (PNG or JPEG)
          const dataURL = canvas.toDataURL("image/png"); // You can change to "image/jpeg" for JPEG

          // Upload the image to Cloudinary
          const formData = new FormData();
          formData.append("file", dataURL);
          formData.append("upload_preset", "testing");
          formData.append("cloud_name", "kamal021099");
          formData.append("folder", "Cloudinary-React");
          console.log(formData);
          upload(formData);
        };

        img.src = "data:image/svg+xml;base64," + btoa(svgData);
      }, 0);
    }
  }

  return (
    <div>
      <div className="p-2 bg-slate-300 rounded-lg absolute top-8 right-12 z-10">
        <button
          onClick={() => {
            onOpen();
            handleDownload();
          }}
        >
          <img
            src="/src/assets/download.svg"
            alt="download"
            className="inline-block w-[40px] aspect-square"
          />
        </button>
      </div>
      <Drawer title="Download your map" onClose={onClose} open={open}>
        <div className="flex flex-col justify-center items-center  w-full h-full">
          {isPending && <Spin />}
          {!isPending && (
            <>
              <div className="p-8 aspect-square mx-auto rounded-2xl border-4">
                <QRCode
                  style={{
                    width: "fit",
                  }}
                  value={url}
                />
              </div>
              <h4 className="p-2 font-bold">
                Scan the qr to get the image of your route in your device.
              </h4>
            </>
          )}
        </div>
      </Drawer>
    </div>
  );
}
