import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The backend only accepts requests from CLIENT_URL, so never switch to another port silently
  server: { port: 5173, strictPort: true },
});
