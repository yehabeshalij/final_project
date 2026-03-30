import * as React from "react";
const TeleBirrLogo = (props: any) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 28.87 28.87"
    width={25}
    height={25}
    {...props}
  >
    <rect
      width={28.87}
      height={28.87}
      rx={6.48}
      ry={6.48}
      style={{
        fill: "#00a651",
      }}
    />
    <text
      x="50%"
      y="55%"
      dominantBaseline="middle"
      textAnchor="middle"
      style={{
        fill: "#fff",
        fontSize: "10px",
        fontWeight: "bold",
        fontFamily: "Arial, sans-serif",
      }}
    >
      TB
    </text>
  </svg>
);
export default TeleBirrLogo;
