/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // The brand colours the app already used, named so new UI can share them.
      colors: {
        brand: {
          DEFAULT: "#0098EA",
          deep: "#003DAC",
          night: "#002468",
          soft: "#E5F6FD",
        },
        ink: "#0B1B3F",
        muted: "#5C6784",
        line: "#E2E9F4",
        canvas: "#F4F7FC",
        sale: "#E53935",
      },
      boxShadow: {
        card: "0 1px 2px rgba(11,27,63,0.04), 0 8px 24px -12px rgba(11,27,63,0.12)",
        lift: "0 2px 4px rgba(0,61,172,0.06), 0 24px 40px -16px rgba(0,61,172,0.24)",
        float: "0 16px 48px -12px rgba(11,27,63,0.28)",
      },
    },
  },
  plugins: [],
};
