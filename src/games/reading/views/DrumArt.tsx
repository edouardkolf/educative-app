// Le tambour gonflé, en trois pièces superposées : la peau s'enfonce et les baguettes rebondissent à chaque frappe.
import caisse from "../art/tambour-caisse.webp";
import baguettes from "../art/tambour-baguettes.webp";
import peau from "../art/tambour-peau.webp";
import "./drum.css";

export function DrumArt({ class: extra }: { class?: string }) {
  return (
    <span class={extra ? `rv-drum-art ${extra}` : "rv-drum-art"} aria-hidden="true">
      <img class="rv-drum-body" src={caisse} alt="" draggable={false} />
      <img class="rv-drum-skin" src={peau} alt="" draggable={false} />
      <img class="rv-stick" src={baguettes} alt="" draggable={false} />
    </span>
  );
}
