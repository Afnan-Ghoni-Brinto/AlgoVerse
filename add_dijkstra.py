from pathlib import Path
p=Path('/mnt/data/avnext/AlgoVerse')
html=p/'index.html'; s=html.read_text()
s=s.replace('<a href="#treeLab">Binary Tree</a><a href="#about">About</a>','<a href="#treeLab">Binary Tree</a><a href="#dijkstraLab">Dijkstra</a><a href="#about">About</a>')
section='''
<section class="section wrap" id="dijkstraLab">
  <div class="section-title"><div><div class="eyebrow">INTERACTIVE SHORTEST-PATH PLAYGROUND</div><h2>Find the shortest <span>route.</span></h2></div><p>Choose a starting node and watch Dijkstra’s algorithm discover the shortest distances across a weighted graph.</p></div>
  <div class="lab dijkstra-lab">
    <div class="lab-head"><div><b><i></i> Dijkstra’s Shortest Path Lab</b><small> / Weighted Graph Visualizer</small></div><span class="lab-ready" id="dijkstraStatus" aria-live="polite">Ready to explore</span></div>
    <div class="lab-settings">
      <label>Starting node<select id="dijkstraStart"><option>A</option><option>B</option><option>C</option><option>D</option><option>E</option><option>F</option></select></label>
      <label>Destination node<select id="dijkstraEnd"><option>F</option><option>A</option><option>B</option><option>C</option><option>D</option><option>E</option></select></label>
      <button class="tool-button" id="dijkstraReset">↺ Reset graph</button>
    </div>
    <div class="dijkstra-stage"><svg id="dijkstraCanvas" viewBox="0 0 680 330" role="img" aria-label="Weighted graph with six nodes and labelled edge weights"></svg></div>
    <div class="lab-controls">
      <div class="control-buttons"><button class="btn primary" id="dijkstraRun">▶ Find Shortest Path</button><button class="btn secondary" id="dijkstraPause" disabled>Ⅱ Pause</button><button class="btn secondary" id="dijkstraClear">↺ Clear result</button></div>
      <div class="metrics-row"><div><span>VISITED NODES</span><b id="dijkstraVisited">0 / 6</b></div><div><span>SHORTEST DISTANCE</span><b id="dijkstraDistance">—</b></div></div>
    </div>
    <div class="dijkstra-results"><div><span>DISTANCES FROM START</span><b id="dijkstraDistances">A: — · B: — · C: — · D: — · E: — · F: —</b></div><div><span>SHORTEST PATH</span><b id="dijkstraPath">—</b></div></div>
  </div>
  <div class="complexity-card"><div><span class="eyebrow">ALGORITHM DETAILS</span><h3>Dijkstra’s Algorithm</h3><p>Repeatedly selects the unvisited node with the smallest known distance, then relaxes the weights of its neighboring edges. This lab uses a simple array-based implementation.</p></div><div class="complexity-values"><div><span>TIME</span><b>O(V²)</b></div><div><span>SPACE</span><b>O(V)</b></div></div></div>
  <p class="disclaimer">Tip: Try different start and destination nodes. All edge weights are positive, which is required by Dijkstra’s algorithm.</p>
</section>
'''
s=s.replace('<section class="about wrap" id="about">',section+'\n<section class="about wrap" id="about">')
html.write_text(s)

css=p/'assets/css/style.css'; c=css.read_text()+'''

/* Dijkstra Shortest Path Lab */
.dijkstra-stage{padding:14px 10px 4px;overflow-x:auto;background:#0b1220}
#dijkstraCanvas{display:block;width:100%;min-width:520px;height:auto;max-height:350px}
.dijkstra-edge{stroke:#40516e;stroke-width:2.5;transition:stroke .2s,stroke-width .2s}
.dijkstra-edge.path-edge{stroke:#58e5b3;stroke-width:5;filter:drop-shadow(0 0 5px #58e5b377)}
.dijkstra-weight{fill:#b9c6dc;font:600 11px 'DM Sans',sans-serif;text-anchor:middle;paint-order:stroke;stroke:#0b1220;stroke-width:5px;stroke-linejoin:round}
.dijkstra-node{fill:#17243a;stroke:#7286ad;stroke-width:2.5;transition:fill .2s,stroke .2s}
.dijkstra-node.visited{fill:#164b47;stroke:#58e5b3}.dijkstra-node.current{fill:#55417e;stroke:#c7a8ff;filter:drop-shadow(0 0 8px #a58bff88)}.dijkstra-node.route{fill:#145b48;stroke:#76f0bd;stroke-width:4}
.dijkstra-node-label{fill:#f2f5ff;font:700 14px 'DM Sans',sans-serif;text-anchor:middle;dominant-baseline:middle}
.dijkstra-results{display:grid;grid-template-columns:1fr 1fr;gap:15px;padding:14px 18px;border-top:1px solid var(--line)}
.dijkstra-results div{display:flex;flex-direction:column;gap:7px;min-width:0}.dijkstra-results span{font-size:8px;letter-spacing:1px;color:#8794ad}.dijkstra-results b{font:600 11px var(--display);color:var(--cyan);overflow-wrap:anywhere;line-height:1.7}
@media(max-width:600px){.dijkstra-results{grid-template-columns:1fr}.dijkstra-results b{font-size:10px}}
'''; css.write_text(c)

js=p/'assets/js/main.js'; j=js.read_text()+'''

// Dijkstra Shortest Path Lab
const dijkstraNodes = {
  A:{x:90,y:155}, B:{x:235,y:65}, C:{x:235,y:245},
  D:{x:440,y:65}, E:{x:440,y:245}, F:{x:590,y:155}
};
const dijkstraEdges = [
  ['A','B',4],['A','C',2],['B','C',1],['B','D',5],
  ['C','D',8],['C','E',10],['D','E',2],['D','F',6],['E','F',3]
];
let dijkstraToken = 0;
let dijkstraPaused = false;
let dijkstraBusy = false;
let dijkstraLast = null;
const dijkstraCanvas = document.getElementById('dijkstraCanvas');
const dijkstraStatus = document.getElementById('dijkstraStatus');
const dijkstraStart = document.getElementById('dijkstraStart');
const dijkstraEnd = document.getElementById('dijkstraEnd');
const dijkstraRunButton = document.getElementById('dijkstraRun');
const dijkstraPauseButton = document.getElementById('dijkstraPause');
const dijkstraVisited = document.getElementById('dijkstraVisited');
const dijkstraDistance = document.getElementById('dijkstraDistance');
const dijkstraDistances = document.getElementById('dijkstraDistances');
const dijkstraPath = document.getElementById('dijkstraPath');
function drawDijkstra(current = null, visited = [], route = []) {
  const visitedSet = new Set(visited), routeSet = new Set(route);
  const lines = dijkstraEdges.map(([a,b,w]) => {
    const A=dijkstraNodes[a], B=dijkstraNodes[b];
    const path=routeSet.has(a+'-'+b)||routeSet.has(b+'-'+a);
    return `<g><line class="dijkstra-edge ${path?'path-edge':''}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"/><text class="dijkstra-weight" x="${(A.x+B.x)/2}" y="${(A.y+B.y)/2-9}">${w}</text></g>`;
  }).join('');
  const nodes=Object.entries(dijkstraNodes).map(([name,pos])=>{
    const cls=routeSet.has(name)?'route':name===current?'current':visitedSet.has(name)?'visited':'';
    return `<g><circle class="dijkstra-node ${cls}" cx="${pos.x}" cy="${pos.y}" r="23"/><text class="dijkstra-node-label" x="${pos.x}" y="${pos.y}">${name}</text></g>`;
  }).join('');
  dijkstraCanvas.innerHTML=lines+nodes;
}
function resetDijkstraDisplay(message='Ready to explore') {
  dijkstraToken++; dijkstraPaused=false; dijkstraBusy=false; dijkstraLast=null;
  dijkstraStatus.textContent=message; dijkstraVisited.textContent='0 / 6';
  dijkstraDistance.textContent='—'; dijkstraDistances.textContent='A: — · B: — · C: — · D: — · E: — · F: —';
  dijkstraPath.textContent='—'; dijkstraPauseButton.disabled=true; dijkstraPauseButton.textContent='Ⅱ Pause';
  dijkstraRunButton.disabled=false; drawDijkstra();
}
function dijkstraWait(token) {
  return new Promise(resolve => {
    const check=()=>{
      if(token!==dijkstraToken) return resolve(false);
      if(!dijkstraPaused) return resolve(true);
      setTimeout(check,100);
    };
    setTimeout(check,650);
  });
}
function calculateDijkstra(start) {
  const distance=Object.fromEntries(Object.keys(dijkstraNodes).map(n=>[n,Infinity]));
  const previous=Object.fromEntries(Object.keys(dijkstraNodes).map(n=>[n,null]));
  const visited=new Set(); distance[start]=0;
  const steps=[];
  while(visited.size<Object.keys(dijkstraNodes).length){
    let current=null;
    for(const node of Object.keys(dijkstraNodes)) if(!visited.has(node)&&(current===null||distance[node]<distance[current])) current=node;
    if(current===null||distance[current]===Infinity) break;
    visited.add(current); steps.push({current,visited:[...visited],distance:{...distance},previous:{...previous}});
    for(const [a,b,w] of dijkstraEdges){
      const neighbor=a===current?b:b===current?a:null;
      if(neighbor&&!visited.has(neighbor)&&distance[current]+w<distance[neighbor]){
        distance[neighbor]=distance[current]+w; previous[neighbor]=current;
      }
    }
  }
  return {distance,previous,steps};
}
function reconstructDijkstraPath(previous,start,end){
  if(start!==end&&!previous[end]) return [];
  const path=[]; let cursor=end;
  while(cursor){path.unshift(cursor);if(cursor===start)break;cursor=previous[cursor];}
  return path[0]===start?path:[];
}
dijkstraRunButton.addEventListener('click',async()=>{
  if(dijkstraBusy)return;
  const start=dijkstraStart.value,end=dijkstraEnd.value;
  const token=++dijkstraToken;dijkstraBusy=true;dijkstraPaused=false;
  dijkstraRunButton.disabled=true;dijkstraPauseButton.disabled=false;dijkstraStatus.textContent='Calculating shortest paths';
  const result=calculateDijkstra(start);let shown=[];
  for(const step of result.steps){
    if(token!==dijkstraToken)return;
    const keepGoing=await dijkstraWait(token);if(!keepGoing)return;
    shown=step.visited;drawDijkstra(step.current,shown);
    dijkstraVisited.textContent=`${shown.length} / 6`;
    dijkstraDistances.textContent=Object.keys(dijkstraNodes).map(n=>`${n}: ${Number.isFinite(step.distance[n])?step.distance[n]:'∞'}`).join(' · ');
    dijkstraStatus.textContent=`Visiting node ${step.current}`;
  }
  if(token!==dijkstraToken)return;
  const path=reconstructDijkstraPath(result.previous,start,end);
  const routeEdges=path.slice(1).map((node,i)=>path[i]+'-'+node);
  drawDijkstra(null,shown,routeEdges.concat(path));
  dijkstraDistance.textContent=Number.isFinite(result.distance[end])?String(result.distance[end]):'No route';
  dijkstraPath.textContent=path.length?path.join(' → '):'No route found';
  dijkstraStatus.textContent='Shortest paths found';dijkstraBusy=false;dijkstraRunButton.disabled=false;dijkstraPauseButton.disabled=true;
  dijkstraLast=result;
});
dijkstraPauseButton.addEventListener('click',()=>{
  if(!dijkstraBusy)return;
  dijkstraPaused=!dijkstraPaused;dijkstraPauseButton.textContent=dijkstraPaused?'▶ Resume':'Ⅱ Pause';
  dijkstraStatus.textContent=dijkstraPaused?'Paused':'Calculating shortest paths';
});
document.getElementById('dijkstraReset').addEventListener('click',()=>resetDijkstraDisplay('Graph reset'));
document.getElementById('dijkstraClear').addEventListener('click',()=>resetDijkstraDisplay('Result cleared'));
dijkstraStart.addEventListener('change',()=>resetDijkstraDisplay());
dijkstraEnd.addEventListener('change',()=>resetDijkstraDisplay());
drawDijkstra();
'''; js.write_text(j)

readme=p/'README.md'; r=readme.read_text(); r += '\n\n## Dijkstra Shortest Path Lab\n- Explore a six-node weighted graph with positive edge weights.\n- Choose a source and destination, then animate Dijkstra’s algorithm.\n- View visited nodes, tentative distances, final shortest distance, and route.\n- Includes pause, resume, reset, and clear-result controls.\n'; readme.write_text(r)
