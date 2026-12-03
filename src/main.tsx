import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConfigProvider } from "antd";

// Create a client
const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      {/* antd (Drawer, Select, Checkbox) themed to the Sobha palette */}
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: "#C6A15B",
            colorText: "#2B2521",
            colorTextHeading: "#2B2521",
            colorTextDescription: "#8A7A66",
            colorBgContainer: "#FBF8F2",
            colorBgElevated: "#FBF8F2",
            colorBorder: "#E3D6C0",
            colorSplit: "#E3D6C0",
            borderRadius: 10,
          },
        }}
      >
        <App />
      </ConfigProvider>
    </QueryClientProvider>
  </StrictMode>
);
