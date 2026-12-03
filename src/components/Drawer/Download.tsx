/* eslint-disable @typescript-eslint/no-explicit-any */
import { Drawer } from "antd";
import { useCapture } from "../../hooks/useCapture";
import QRCode from "react-qr-code";
import { Spin } from "antd";
import { useEffect, useState } from "react";
import { getAssetPath } from "../../utils/assets";

type Props = {
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
  svgRef: any;
};

export default function Download({ onOpen, onClose, open, svgRef }: Props) {
  const { mutate: upload, isPending, isError, data } = useCapture();
  const [url, seturl] = useState<string>("www.google.com");
  const [isMobile, setIsMobile] = useState(false);

  // Check if screen is mobile size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 640); // 640px is Tailwind's 'sm' breakpoint
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);

    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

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
          upload(formData);
        };

        img.src = "data:image/svg+xml;base64," + btoa(svgData);
      }, 0);
    }
  }

  return (
    <div>
      <div className="p-1 sm:p-2 bg-sobha-ivory/90 border border-sobha-sand shadow-sm rounded-lg absolute top-4 sm:top-8 right-4 sm:right-12 z-50 select-none">
        <button
          onClick={() => {
            onOpen();
            handleDownload();
          }}
          className="flex items-center justify-center"
        >
          <img
            src={getAssetPath("assets/download.svg")}
            alt="download"
            className="inline-block w-[24px] sm:w-[32px] md:w-[32px] aspect-square"
          />
        </button>
      </div>
      <Drawer
        title="Download your map"
        onClose={onClose}
        open={open}
        placement={isMobile ? "bottom" : "right"}
        height={isMobile ? "80vh" : undefined}
        width={isMobile ? undefined : 400}
      >
        <div className="flex flex-col justify-center items-center w-full h-full px-2 sm:px-0">
          {isPending && <Spin size="large" />}
          {!isPending && (
            <>
              <div className="p-4 sm:p-8 aspect-square mx-auto rounded-2xl border-4 max-w-[280px] sm:max-w-none">
                <QRCode
                  style={
                    isMobile
                      ? {
                          width: "100%",
                          height: "100%",
                          maxWidth: "200px",
                          maxHeight: "200px",
                        }
                      : {
                          width: "fit",
                        }
                  }
                  value={url}
                />
              </div>
              <h4 className="p-2 font-bold text-sm sm:text-base text-center">
                Scan the QR to get the image of your route in your device.
              </h4>
            </>
          )}
        </div>
      </Drawer>
    </div>
  );
}
