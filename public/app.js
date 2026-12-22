/*const chart = document.querySelector("#chart");
const tableBody = document.querySelector("#tableBody");
const metric = document.querySelector("#metric");
const status = document.querySelector("#status");
const sum = document.querySelector("#sum");
const max = document.querySelector("#max");
const metricHeader = document.querySelector("#metricHeader");
let rows = [];
const NS = "http://www.w3.org/2000/svg";
function svgElement(tag, attributes = {}, text = "") {
  const el = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes))
    el.setAttribute(key, String(value));
  if (text !== "") el.textContent = text;
  return el;
}
function renderTable(key) {
  tableBody.replaceChildren();
  for (const item of rows) {
    const tr = document.createElement("tr");
    const name = document.createElement("td");
    name.textContent = item.month;
    const value = document.createElement("td");
    value.textContent = item[key];
    tr.append(name, value);
    tableBody.append(tr);
  }
}
function drawChart(key) {
  chart.replaceChildren();
  // TODO 1: получите максимальное значение rows по ключу key.
  // TODO 2: определите ширину столбца и масштаб по высоте.
  // TODO 3: в цикле создайте <rect> и <text> для каждого месяца через svgElement.
  // TODO 4: добавьте элементы в chart, не забыв подписи значений и ось X.
}
function updateDashboard() {
  const key = metric.value;
  // TODO 5: вызовите drawChart(key) и renderTable(key).
  // TODO 6: вычислите сумму и максимум, обновите sum, max, metricHeader.
}
async function loadMetrics() {
  status.textContent = "Получаем показатели…";
  status.classList.remove("error");
  try {
    const response = await fetch("/api/metrics");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    rows = data.items;
    status.textContent = "Данные за " + data.period + " год загружены.";
    // TODO 7: вызовите updateDashboard.
  } catch (error) {
    status.textContent = "Ошибка: " + error.message;
    status.classList.add("error");
  }
}
// TODO 8: подпишитесь на изменение metric и на кнопку reload.
loadMetrics();*/
const chart = document.querySelector("#chart");
const tableBody = document.querySelector("#tableBody");
const metric = document.querySelector("#metric");
const status = document.querySelector("#status");
const sum = document.querySelector("#sum");
const max = document.querySelector("#max");
const metricHeader = document.querySelector("#metricHeader");

let rows = [];

const NS = "http://www.w3.org/2000/svg";

function svgElement(tag, attributes = {}, text = "") {
  const el = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, String(value));
  if (text !== "") el.textContent = text;
  return el;
}

function renderTable(key) {
  tableBody.replaceChildren();
  for (const item of rows) {
    const tr = document.createElement("tr");
    const name = document.createElement("td");
    name.textContent = item.month;
    const value = document.createElement("td");
    value.textContent = item[key];
    tr.append(name, value);
    tableBody.append(tr);
  }
}

function drawChart(key) {
  chart.replaceChildren();

  const width = 800;
  const height = 360;
  const padding = { top: 30, right: 20, bottom: 40, left: 20 };
  const innerWidth = width - padding.left - padding.right;

  // TODO 1: максимальное значение по ключу key
  const maxValue = Math.max(...rows.map((item) => Number(item[key])));

  if (!rows.length || !Number.isFinite(maxValue) || maxValue <= 0) return;

  // TODO 2: ширина столбца и масштаб по высоте
  const slot = innerWidth / rows.length;          // «слот» на каждый месяц
  const barWidth = Math.min(slot * 0.6, 60);      // сам столбец — 60% слота
  const scale = (height - padding.top - padding.bottom) / maxValue;

  // TODO 3: <rect> и <text> для каждого месяца
  rows.forEach((item, index) => {
    const value = Number(item[key]);
    const barHeight = value * scale;
    const x = padding.left + index * slot + (slot - barWidth) / 2;
    const y = height - padding.bottom - barHeight;

    const rect = svgElement("rect", {
      x: x.toFixed(1),
      y: y.toFixed(1),
      width: barWidth.toFixed(1),
      height: barHeight.toFixed(1),
      rx: 4,
      fill: "#4f6ef7",
    });

    const valueLabel = svgElement(
      "text",
      {
        x: (x + barWidth / 2).toFixed(1),
        y: (y - 8).toFixed(1),
        "text-anchor": "middle",
        "font-size": 14,
        fill: "#333",
      },
      String(value)
    );

    const monthLabel = svgElement(
      "text",
      {
        x: (x + barWidth / 2).toFixed(1),
        y: height - padding.bottom + 22,
        "text-anchor": "middle",
        "font-size": 13,
        fill: "#555",
      },
      item.month
    );

    // TODO 4: добавляем элементы в chart
    chart.append(rect, valueLabel, monthLabel);
  });

  // Ось X — горизонтальная линия под столбцами
  const axis = svgElement("line", {
    x1: padding.left,
    y1: height - padding.bottom,
    x2: width - padding.right,
    y2: height - padding.bottom,
    stroke: "#ccc",
    "stroke-width": 1,
  });
  chart.append(axis);
}

function updateDashboard() {
  const key = metric.value;

  // TODO 5
  drawChart(key);
  renderTable(key);

  // TODO 6: сумма и максимум
  const values = rows.map((item) => Number(item[key]));
  const total = values.reduce((acc, value) => acc + value, 0);
  const maxValue = values.length ? Math.max(...values) : 0;

  sum.textContent = String(total);
  max.textContent = String(maxValue);

  // Название показателя берём из выбранного option — так заголовок всегда актуален
  metricHeader.textContent = metric.options[metric.selectedIndex].textContent;
}

async function loadMetrics() {
  status.textContent = "Получаем показатели…";
  status.classList.remove("error");

  try {
    const response = await fetch("/api/metrics");
    if (!response.ok) throw new Error("HTTP " + response.status);

    const data = await response.json();
    rows = data.items;
    status.textContent = "Данные за " + data.period + " год загружены.";

    // TODO 7
    updateDashboard();
  } catch (error) {
    status.textContent = "Ошибка: " + error.message;
    status.classList.add("error");
  }
}

// TODO 8: подписки
metric.addEventListener("change", updateDashboard);
document.querySelector("#reload").addEventListener("click", loadMetrics);

loadMetrics();

