const KEY = "workouts";
const KG_PER_LB = 0.45359237;
const toKg = w => w.sets * w.reps * w.weight * ((w.unit || "kg") === "lb" ? KG_PER_LB : 1);
const $ = id => document.getElementById(id);
let workouts = load();

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}
function save() {
  localStorage.setItem(KEY, JSON.stringify(workouts));
}

function render() {
  const q = $("filter").value.trim().toLowerCase();
  const list = workouts
    .filter(w => w.exercise.toLowerCase().includes(q))
    .sort((a, b) => b.date.localeCompare(a.date));

  $("rows").innerHTML = "";
  list.forEach(w => {
    const tr = document.createElement("tr");
    const u = w.unit || "kg";
    const cells = [w.date, w.exercise, w.sets, w.reps, w.weight + " " + u, w.sets * w.reps * w.weight + " " + u];
    cells.forEach(v => { const td = document.createElement("td"); td.textContent = v; tr.appendChild(td); });
    const td = document.createElement("td");
    const b = document.createElement("button");
    b.textContent = "Delete"; b.className = "del";
    b.onclick = () => { workouts = workouts.filter(x => x.id !== w.id); save(); render(); };
    td.appendChild(b); tr.appendChild(td);
    $("rows").appendChild(tr);
  });

  $("empty").hidden = workouts.length > 0;
  const volume = Math.round(list.reduce((s, w) => s + toKg(w), 0));
  $("stats").textContent = list.length + " entries · total volume " + volume + " kg";

  $("exercises").innerHTML = "";
  [...new Set(workouts.map(w => w.exercise))].forEach(n => {
    const o = document.createElement("option"); o.value = n; $("exercises").appendChild(o);
  });
}

$("form").addEventListener("submit", e => {
  e.preventDefault();
  workouts.push({
    id: Date.now(),
    date: $("date").value,
    exercise: $("exercise").value.trim(),
    sets: +$("sets").value,
    reps: +$("reps").value,
    weight: +$("weight").value,
    unit: $("unit").value
  });
  save();
  ["exercise", "sets", "reps", "weight"].forEach(id => $(id).value = "");
  render();
});

$("filter").addEventListener("input", render);

$("export").addEventListener("click", () => {
  const rows = [["date", "exercise", "sets", "reps", "weight", "unit"]]
    .concat(workouts.map(w => [w.date, '"' + w.exercise.replace(/"/g, '""') + '"', w.sets, w.reps, w.weight, w.unit || "kg"]));
  const blob = new Blob([rows.map(r => r.join(",")).join("\n")], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "workouts.csv"; a.click();
});

$("unit").value = localStorage.getItem("unit") || "kg";
$("unit").addEventListener("change", () => localStorage.setItem("unit", $("unit").value));
$("date").valueAsDate = new Date();
render();
