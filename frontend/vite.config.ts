import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
  define: {
    global: "globalThis",
    "process.env": "{}",
  },
  optimizeDeps: {
    include: ["@babel/parser", "@babel/traverse", "@babel/types", "process"],
  },
  resolve: {
    alias: {
      process: "process/browser",
    },
  },
});
