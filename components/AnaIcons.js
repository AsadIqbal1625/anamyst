/* The small drawn pictures on Ana's answer cards: white artwork on a
   coloured orb. Each entry is [light colour, deep colour, drawing]. */

const line = { fill: "none", stroke: "#fff", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" };
const soft = { ...line, fill: "#fff", fillOpacity: 0.28 };
const solid = { fill: "#fff" };

const petals = (n, d) =>
  Array.from({ length: n }, (_, i) => <path key={i} {...soft} d={d} transform={`rotate(${(360 / n) * i} 24 24)`} />);

const coins = (n) =>
  Array.from({ length: n }, (_, i) => (
    <g key={i} transform={`translate(0 ${(n - 1) * 3.5 - i * 7})`}>
      <path {...soft} d="M11 24v5c0 2.800 5.800 5 13 5s13-2.200 13-5v-5" />
      <ellipse {...soft} cx="24" cy="24" rx="13" ry="5" />
    </g>
  ));

export const ANSWER_ART = {
  "For him": ["#5f86c9", "#1d3566", <g key="a"><rect {...soft} x="12" y="19" width="24" height="22" rx="3" /><path {...line} d="M20 19v-5h8v5M12 28h24" /><rect {...solid} x="17" y="6" width="14" height="8" rx="2" /></g>],
  "For her": ["#ee8fae", "#a83361", <g key="a"><circle {...soft} cx="23" cy="29" r="12" /><path {...line} d="M19 17v-4h8v4M27 11c5-3 8-1 9 3" /><rect {...solid} x="18" y="6" width="10" height="7" rx="2" /><circle {...solid} cx="38" cy="18" r="4" /></g>],
  Anyone: ["#e2b94c", "#96640f", <g key="a"><path {...soft} d="M20 10c1.500 8 4 10.500 12 12-8 1.500-10.500 4-12 12-1.500-8-4-10.500-12-12 8-1.500 10.500-4 12-12Z" /><path {...solid} d="M36 27c.8 4 2 5.200 6 6-4 .8-5.200 2-6 6-.8-4-2-5.200-6-6 4-.8 5.200-2 6-6ZM36 7c.5 2.500 1.500 3.500 4 4-2.500.5-3.500 1.500-4 4-.5-2.500-1.500-3.500-4-4 2.500-.5 3.500-1.500 4-4Z" /></g>],
  "My car": ["#e2745a", "#8f2618", <g key="a"><path {...soft} d="M7 34v-8l4-3 4-9h18l4 9 4 3v8Z" /><path {...line} d="M12 23h24M11 34v4M37 34v4" /><circle {...solid} cx="14" cy="28.500" r="2.200" /><circle {...solid} cx="34" cy="28.500" r="2.200" /></g>],

  "Fresh & Citrus": ["#a9cf4f", "#4b8424", <g key="a"><circle {...soft} cx="24" cy="24" r="17" /><path {...line} d="M24 12v24M13.600 18l20.800 12M34.400 18 13.600 30" /></g>],
  Floral: ["#f29bb9", "#b5376b", <g key="a">{petals(6, "M24 21c-6-4-5-14 0-15 5 1 6 11 0 15Z")}<circle {...solid} cx="24" cy="24" r="4" /></g>],
  "Oud & Woody": ["#c98a4b", "#6b3411", <g key="a"><circle {...soft} cx="24" cy="24" r="17" /><circle {...line} cx="23" cy="24" r="10.500" /><circle {...line} cx="22" cy="24" r="4" /></g>],
  "Sweet & Fruity": ["#f0705f", "#a81f36", <g key="a"><circle {...soft} cx="16" cy="33" r="8" /><circle {...soft} cx="33" cy="31" r="8" /><path {...line} d="M16 25c1-8 6-14 13-17 1 6 3 11 4 15" /><path {...solid} d="M29 8c5-3 10-2 13 2-5 3-10 2-13-2Z" /></g>],
  "Surprise me": ["#a883dc", "#53308c", <g key="a"><path {...line} strokeWidth="3.400" d="M17 18c0-9 15-9 15 0 0 6-8 6-8 13" /><circle {...solid} cx="24" cy="39" r="2.800" /></g>],

  "Everyday & office": ["#f0b246", "#b0620f", <g key="a"><circle {...soft} cx="24" cy="24" r="9" /><path {...line} d="M24 5v4M24 39v4M5 24h4M39 24h4M10.500 10.500l3 3M34.500 34.500l3 3M10.500 37.500l3-3M34.500 13.500l3-3" /></g>],
  "Gym & sport": ["#52b79b", "#14614f", <g key="a"><rect {...soft} x="9" y="13" width="7" height="22" rx="3" /><rect {...soft} x="32" y="13" width="7" height="22" rx="3" /><path {...line} d="M16 24h16M5 20v8M43 20v8" /></g>],
  "Party & date": ["#b45fd0", "#54207a", <g key="a"><path {...soft} d="M38 29A16 16 0 1 1 21 9a13 13 0 0 0 17 20Z" /><path {...solid} d="M34 6c.9 4.600 2.400 6.100 7 7-4.600.9-6.100 2.400-7 7-.9-4.600-2.400-6.100-7-7 4.600-.9 6.100-2.400 7-7Z" /></g>],
  "A gift": ["#ea7365", "#a02334", <g key="a"><path {...soft} d="M9 22h30v18H9ZM6 15h36v7H6Z" /><path {...line} d="M24 15v25M24 15c-4-9-13-8-12-3 .5 3 6 3 12 3ZM24 15c4-9 13-8 12-3-.5 3-6 3-12 3Z" /></g>],

  "Under ₹400": ["#86bd5a", "#37701f", coins(1)],
  "Under ₹500": ["#dcb048", "#8c5f0c", coins(2)],
  "Under ₹800": ["#e58c4d", "#9a4315", coins(3)],
  "Any budget": ["#a883dc", "#53308c", <g key="a"><path {...soft} d="M14 10h20l8 10-18 20L6 20Z" /><path {...line} d="M6 20h36M18 20l6 20 6-20-6-10Z" /></g>],
};
