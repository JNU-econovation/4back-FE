// Original pixel badges. Each repository keeps the same icon when the order changes.
const art = [
  [
    "#9a73ff",
    "#6946d5",
    "#eeeaff",
    [
      "....dddd....",
      "..ddaaaadd..",
      ".daaaaaaaad.",
      ".daaaaaaaad.",
      "daaaaaaaaaad",
      "daww aawwaa ad".replaceAll(" ", ""),
      "dawk aawkaa ad".replaceAll(" ", ""),
      "daaaaaaaaaad",
      "daaaaaaaaaad",
      "daddaddaddad",
      "dd..dd..d.dd",
    ],
  ],
  [
    "#65d495",
    "#169662",
    "#ddf7ec",
    [
      "........dddd",
      "......ddaaad",
      "ddddd.daaaad",
      "daaaaddaaad.",
      ".daaaadaad..",
      "..ddadddd...",
      "....dd......",
      ".....d......",
      ".....d......",
      "...ddddd....",
      "..daaaaad...",
      "..ddddddd...",
    ],
  ],
  [
    "#ffcb46",
    "#e48b13",
    "#fff4d3",
    [
      ".......ddd..",
      "......dad...",
      ".....daad...",
      "....daaad...",
      "...daaaaddd.",
      "..daaaaaaad.",
      ".ddddaaaad..",
      "....daaad...",
      "....daad....",
      "....dad.....",
      "...dad......",
      "...dd.......",
    ],
  ],
  [
    "#ff8299",
    "#ed4267",
    "#ffe6ec",
    [
      "............",
      ".dddd..dddd.",
      "dwwaaddaaaad",
      "dwaaaaaaaaad",
      "daaaaaaaaaad",
      "daaaaaaaaaad",
      ".daaaaaaaad.",
      "..daaaaaad..",
      "...daaaad...",
      "....daad....",
      ".....dd.....",
    ],
  ],
  [
    "#5fa6ff",
    "#2773ee",
    "#e3f0ff",
    [
      "....dddd....",
      "...dwwaad...",
      "..dwwaaaad..",
      "..dwaaaaad..",
      ".daaaaaaaad.",
      ".daaaaaaaad.",
      "daaakaakaaad",
      "daaaaaaaaaad",
      ".daaaaaaaad.",
      "..ddaaaadd..",
      "....dddd....",
    ],
  ],
  [
    "#ff995e",
    "#df6326",
    "#ffebda",
    [
      ".........d..",
      "...dd...da d.".replaceAll(" ", ""),
      "..daad..dad.",
      "..daaaddadd.",
      ".daaaaaaaad.",
      ".daaaaaaaad.",
      "daaaaaaaaad.",
      "daaaawaaaad.",
      "daawwawaaad.",
      ".dawwww aad..".replaceAll(" ", ""),
      "..dawwwad...",
      "...ddddd....",
    ],
  ],
];
export function Pixel({ id }) {
  const [a, d, bg, rows] =
    art[((Number(id) % art.length) + art.length) % art.length];
  return (
    <span aria-hidden="true" className="pixel" style={{ background: bg }}>
      {rows.map((row, i) => (
        <span key={i}>
          {[...row].map((cell, j) => (
            <i
              key={j}
              style={{ background: { a, d, w: "white", k: "#241952" }[cell] }}
            />
          ))}
        </span>
      ))}
    </span>
  );
}
