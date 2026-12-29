import styles from "./Logo.module.css";

// 5 x 7 pixel letters, only those needed for the title
const LETTRES: Record<string, string[]> = {
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
};
const TITRE = "CYBERDECK";
const PAS = 6; // letter width + 1 pixel of space

// One path for the whole title (a square per pixel): much lighter than hundreds of <rect> on the Raspberry Pi
const TRACE = [...TITRE]
  .flatMap((lettre, i) =>
    LETTRES[lettre].flatMap((ligne, y) =>
      [...ligne].map((c, x) => (c === "#" ? `M${i * PAS + x} ${y}h1v1h-1z` : ""))
    )
  )
  .join("");

export default function Logo() {
  return (
    <h1 className={styles.titre}>
      <svg viewBox={`-1 -1 ${TITRE.length * PAS + 1} 9`} shapeRendering="crispEdges" role="img" aria-label={TITRE}>
        <path d={TRACE} className={styles.magenta} />
        <path d={TRACE} className={styles.cyan} />
        <path d={TRACE} className={styles.vert} />
      </svg>
    </h1>
  );
}
