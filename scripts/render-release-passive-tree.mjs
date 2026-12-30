import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Input: https://github.com/grindinggear/poe2-skilltree-export/releases/tag/1.0.0
const [exportDirectory] = process.argv.slice(2);
if (!exportDirectory) throw new Error("Pass the directory containing GGG's 1.0.0 export.");

const tree = JSON.parse(await readFile(join(exportDirectory, "data.json"), "utf8"));
const duelist = tree.classes.find((entry) => entry.name === "Duelist");
const master = duelist?.ascendancies.find((entry) => entry.name === "Master at Arms");
if (!master || !tree.nodes) throw new Error("The export is missing the Master at Arms tree.");

const portrait = await readFile(new URL("../apps/web/src/assets/home-game-art/recap/master-at-arms.webp", import.meta.url));
const slots = new Set(tree.jewelSlots);
const visibleNodes = Object.values(tree.nodes).filter((node) => Number.isFinite(node.x) && Number.isFinite(node.y));
const mainNodes = visibleNodes.filter((node) => !node.ascendancyId);
const ascendancyNodes = visibleNodes.filter((node) => node.ascendancyId === master.id && !node.unlockConstraint);
if (mainNodes.length < 4000 || !ascendancyNodes.some((node) => node.isAscendancyStart)) {
  throw new Error("The export is missing the 1.0 main tree or the Master at Arms start.");
}

const round = Math.round;
const palettes = {
  small: [34, "#383b41", "#a69a85"],
  notable: [62, "#7a653e", "#d5b77c"],
  keystone: [94, "#6c4f34", "#e1bd82"],
  socket: [73, "#191d23", "#a7bcb7"],
  mastery: [70, "#303b51", "#a8bad9"],
  start: [109, "#6c5232", "#f2d7a1"],
};

function nodeKind(node) {
  if (node.isAscendancyStart || node.classStartIndex) return "start";
  if (slots.has(node.skill)) return "socket";
  if (node.isKeystone) return "keystone";
  if (node.isMastery) return "mastery";
  return node.isNotable ? "notable" : "small";
}

function graph(nodes, lineColor, lineWidth) {
  const byId = new Map(nodes.map((node) => [String(node.skill), node]));
  const seen = new Set();
  const connections = [];
  for (const node of nodes) {
    for (const id of node.out ?? []) {
      const other = byId.get(id);
      if (!other || node.hideConnection || other.hideConnection) continue;
      const edgeKey = [node.skill, other.skill].sort().join("/");
      if (seen.has(edgeKey)) continue;
      seen.add(edgeKey);
      const arc = node.connections?.find((connection) => connection.to === id);
      const start = `M${round(node.x)} ${round(node.y)}`;
      const end = `${round(other.x)} ${round(other.y)}`;
      if (arc && Number.isFinite(arc.orbitX) && Number.isFinite(arc.orbitY)) {
        const ax = node.x - arc.orbitX, ay = node.y - arc.orbitY;
        const bx = other.x - arc.orbitX, by = other.y - arc.orbitY;
        const radius = round((Math.hypot(ax, ay) + Math.hypot(bx, by)) / 2);
        const sweep = Number(ax * by - ay * bx > 0);
        connections.push(`${start}A${radius} ${radius} 0 0 ${sweep} ${end}`);
      } else {
        connections.push(`${start}L${end}`);
      }
    }
  }
  const markers = nodes.map((node) => {
    const [radius, fill, stroke] = palettes[nodeKind(node)];
    return `<circle cx="${round(node.x)}" cy="${round(node.y)}" r="${radius}" fill="${fill}" stroke="${stroke}"/>`;
  });
  return `<path d="${connections.join("")}" fill="none" stroke="${lineColor}" stroke-width="${lineWidth}"/><g stroke-width="17">${markers.join("")}</g>`;
}

const extent = Math.ceil(Math.max(...mainNodes.flatMap((node) => [Math.abs(node.x), Math.abs(node.y)])) / 500) * 500 + 500;
const centerX = (Math.min(...ascendancyNodes.map((node) => node.x)) + Math.max(...ascendancyNodes.map((node) => node.x))) / 2;
const centerY = (Math.min(...ascendancyNodes.map((node) => node.y)) + Math.max(...ascendancyNodes.map((node) => node.y))) / 2;
const image = `<svg xmlns="http://www.w3.org/2000/svg" width="3200" height="3200" viewBox="${-extent} ${-extent} ${2 * extent} ${2 * extent}">
<title>Path of Exile 2 1.0 passive skill tree · Master at Arms</title>
<desc>Passive nodes and connections from Grinding Gear Games' 1.0.0 export (73854d1). No passive points are allocated.</desc>
<path fill="#080809" d="M-${extent} -${extent}h${2 * extent}v${2 * extent}h-${2 * extent}Z"/>
${graph(mainNodes, "#605345", 29)}
<circle r="1320" fill="#17120e" stroke="#a18556" stroke-width="32"/>
<image x="-1290" y="-1290" width="2580" height="2580" opacity=".72" href="data:image/webp;base64,${portrait.toString("base64")}"/>
<g transform="scale(.85) translate(${-round(centerX)} ${-round(centerY)})">${graph(ascendancyNodes, "#d3ad6f", 36)}</g>
</svg>
`;

await writeFile(new URL("../apps/web/src/assets/season-1-0-passive-tree.svg", import.meta.url), image);
console.log(`Rendered ${mainNodes.length} main nodes and ${ascendancyNodes.length} Master at Arms nodes.`);
