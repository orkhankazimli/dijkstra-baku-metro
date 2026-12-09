// AI-assisted simulator and quiz. The Python file contains the heap implementation.
const stations = [
  ["İçərişəhər", 103, 390],
  ["Sahil", 206, 321],
  ["28 May", 304, 246],
  ["Gənclik", 398, 184],
  ["Nəriman Nərimanov", 495, 132],
  ["Ulduz", 594, 82],
  ["Koroğlu", 691, 59],
  ["Qara Qarayev", 783, 122],
  ["Nizami Gəncəvi", 150, 246],
  ["Bakmil", 428, 59],
];
const edges = [[0, 1, 3], [1, 2, 4], [2, 3, 3], [3, 4, 4], [4, 5, 3], [5, 6, 5], [6, 7, 3], [2, 8, 4], [4, 9, 5]];
const name = index => stations[index][0];
const byId = id => document.getElementById(id);
const distanceLabel = value => Number.isFinite(value) ? value + " min" : "∞";

function trace(start, end) {
  const distances = stations.map(() => Infinity);
  const predecessors = stations.map(() => null);
  const finalized = new Set();
  const queue = [[0, start]];
  const states = [];
  distances[start] = 0;

  function record(title, detail, current = null, edge = null, route = []) {
    states.push({
      title, detail, current, edge, route,
      distances: [...distances], predecessors: [...predecessors],
      finalized: new Set(finalized), queue: queue.map(entry => [...entry]),
    });
  }

  record("Initialize distances", name(start) + " starts at 0. Every other station starts at ∞.");
  while (queue.length) {
    const [distance, current] = queue.shift();
    if (distance !== distances[current]) {
      record("Skip an outdated entry", name(current) + " was queued at " + distanceLabel(distance) +
        ", but its current estimate is " + distanceLabel(distances[current]) + ".", current);
      continue;
    }
    finalized.add(current);
    record("Finalize " + name(current), "Its " + distanceLabel(distance) +
      " entry is the smallest current distance in the queue.", current);
    if (current === end) {
      const path = [];
      for (let node = end; node !== null; node = predecessors[node]) path.unshift(node);
      record("Shortest route · " + distanceLabel(distance), path.map(name).join(" → "), null, null, path);
      return states;
    }

    for (const [a, b, weight] of edges) {
      if (a !== current && b !== current) continue;
      const neighbor = a === current ? b : a;
      const previous = distances[neighbor];
      const candidate = distance + weight;
      const improves = candidate < previous;
      if (improves) {
        distances[neighbor] = candidate;
        predecessors[neighbor] = current;
        // A stable sort keeps the same insertion-order tie-break as the Python heap.
        queue.push([candidate, neighbor]);
        queue.sort((first, second) => first[0] - second[0]);
      }
      record(improves ? "Update " + name(neighbor) : "Keep " + name(neighbor),
        distance + " + " + weight + " = " + distanceLabel(candidate) + ". " +
        (improves ? "Improves " + distanceLabel(previous) + ". Save " + name(current) + " as predecessor and enqueue."
          : "The current estimate of " + distanceLabel(previous) + " is already as good or better."),
        current, [a, b]);
    }
  }
  record("No route found", "The queue is empty and the destination is unreachable.");
  return states;
}

function draw(state) {
  const rails = edges.map(([a, b, weight]) => {
    const [, ax, ay] = stations[a];
    const [, bx, by] = stations[b];
    const index = state.route.indexOf(a);
    const path = index >= 0 && (state.route[index + 1] === b || state.route[index - 1] === b);
    const active = state.edge?.[0] === a && state.edge?.[1] === b;
    return '<line class="rail ' + (a === 2 && b === 8 ? "branch " : "") + '' + (path ? "route" : active ? "active" : "") +
      '" x1="' + ax + '" y1="' + ay + '" x2="' + bx + '" y2="' + by + '"/>' +
      '<text class="weight" x="' + (ax + bx) / 2 + '" y="' + ((ay + by) / 2 + 5) + '">' + weight + '</text>';
  });
  const nodes = stations.map(([label, x, y], index) => {
    const style = state.route.includes(index) ? "route" : index === state.current ? "active" :
      state.finalized.has(index) ? "done" : "";
    const labelAbove = [2, 5, 6, 9].includes(index);
    return '<circle class="node ' + style + '" cx="' + x + '" cy="' + y + '" r="12"/>' +
      '<text class="station" x="' + x + '" y="' + (y + (labelAbove ? -23 : 33)) + '">' + label + '</text>' +
      '<text class="estimate" x="' + x + '" y="' + (y + (labelAbove ? -45 : 53)) + '">' +
      distanceLabel(state.distances[index]) + '</text>';
  });
  byId("map").innerHTML = rails.concat(nodes).join("");
}

let states;
let cursor;

function render() {
  const state = states[cursor];
  draw(state);
  byId("progress").textContent = "Step " + (cursor + 1) + " / " + states.length;
  byId("event").textContent = state.title;
  byId("detail").textContent = state.detail;
  byId("queue").textContent = state.queue.map(([cost, index]) =>
    name(index) + " (" + distanceLabel(cost) + ")").join(" · ") || "Empty";
  byId("rows").innerHTML = stations.map(([label], index) => {
    const previous = state.predecessors[index];
    const status = state.finalized.has(index) ? "Finalized" :
      Number.isFinite(state.distances[index]) ? "Tentative" : "Undiscovered";
    return '<tr class="' + (index === state.current ? "active" : "") + '"><th scope="row">' + label +
      '</th><td>' + distanceLabel(state.distances[index]) + '</td><td>' +
      (previous === null ? "—" : name(previous)) + '</td><td>' + status + '</td></tr>';
  }).join("");
  byId("prev").disabled = cursor === 0;
  byId("next").disabled = cursor === states.length - 1;
  byId("finish").disabled = byId("next").disabled;
}

function restart() {
  states = trace(Number(byId("start").value), Number(byId("end").value));
  cursor = 0;
  render();
}

function reset() {
  byId("start").value = "0";
  byId("end").value = "7";
  restart();
}

for (const id of ["start", "end"]) {
  const select = byId(id);
  stations.forEach(([label], index) => select.add(new Option(label, index)));
  select.addEventListener("change", restart);
}
byId("reset").addEventListener("click", reset);
byId("prev").addEventListener("click", () => { cursor--; render(); });
byId("next").addEventListener("click", () => { cursor++; render(); });
byId("finish").addEventListener("click", () => { cursor = states.length - 1; render(); });
reset();

const questions = [
  ["Which station does Dijkstra process next?", ["The first station added", "The station with the smallest current estimate", "The station with the fewest neighbors"], 1,
    "The min-priority queue returns the smallest estimate."],
  ["A station’s current distance is 7. You find a route costing 2 + 3. What changes?", ["Its estimate becomes 5 and its predecessor changes", "Its estimate stays 7", "Its estimate becomes 12"], 0,
    "Relaxation replaces 7 with 5, records the predecessor, and queues the improved distance."],
  ["Why can a negative edge cause a wrong answer?", ["It always creates a cycle", "It prevents any queue operation", "It can improve a distance after that station was finalized"], 2,
    "The greedy guarantee depends on every remaining edge adding zero or more."],
  ["When can ordinary BFS find a minimum-cost route here?", ["When every edge has the same positive cost", "Whenever all costs are positive", "Whenever the graph contains a branch"], 0,
    "With equal positive edge costs, fewest edges also gives the lowest total cost."],
];

for (const [prompt, answers, correct, explanation] of questions) {
  const card = document.createElement("article");
  card.className = "question";
  const title = document.createElement("h3");
  title.textContent = prompt;
  const feedback = document.createElement("p");
  feedback.className = "feedback";
  feedback.setAttribute("role", "status");
  card.append(title);
  const buttons = answers.map((answer, index) => {
    const button = document.createElement("button");
    button.className = "answer";
    button.textContent = answer;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      buttons.forEach(choice => choice.setAttribute("aria-pressed", String(choice === button)));
      feedback.textContent = index === correct ? "Correct. " + explanation : "Try again. " + explanation;
      feedback.className = index === correct ? "feedback good" : "feedback retry";
    });
    card.append(button);
    return button;
  });
  card.append(feedback);
  byId("questions").append(card);
}
