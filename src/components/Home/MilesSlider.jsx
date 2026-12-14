import React, { useState } from "react";

export default function DistanceSlider({ setMile }) {
  const [distance, setDistance] = useState(0); // Starting at 100 miles (2nd position)

  const handleSliderChange = (e) => {
    setDistance(parseInt(e.target.value));
    setMile(e.target.value);
  };

  return (
    <div className="w-full">
      <div className="mb-3 flex items-baseline justify-between">
        <span className="text-sm font-bold">Distance</span>
        <span className="text-lg font-black text-brand-deep">
          {distance ? `${distance} miles` : "Any"}
        </span>
      </div>
      <input
        type="range"
        min="50"
        max="1000"
        step="50"
        value={distance}
        onChange={handleSliderChange}
        aria-label="Distance in miles"
        className="border border-line w-full cursor-pointer accent-brand-deep"
      />
      <div className="mt-1 flex justify-between text-xs text-muted">
        <span>50</span>
        <span>1000</span>
      </div>
    </div>
  );
}
