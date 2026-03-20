import React from "react";

export default function Header({ drawFooter }) {
  return (
    <header>
      <button onClick={drawFooter}>Draw Footer</button>
    </header>
  );
}
