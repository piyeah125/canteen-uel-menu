"use strict";

const config = {
  template: "./assets/phoi-menu.png",
  font: { family: "Montserrat Menu", weight: 900 },
  title: {
    area: { x: 430, y: 30, width: 1060, height: 195 },
    baseline: 191, fontSize: 168, horizontalScale: 0.91, minScale: 0.85,
    color: "#301213"
  },
  items: { fontSize: 29, lineHeight: 43, maxRows: 10, color: "#02472e" },
  left_column_items: {
    area: { x: 180, y: 318, width: 474, height: 431 },
    startX: 188, baseline: 359, warning: "left-warning"
  },
  right_column_items: {
    area: { x: 680, y: 318, width: 321, height: 431 },
    startX: 688, baseline: 359, warning: "right-warning"
  }
};

const sample = {
  title: "MENU 16.11",
  left_column_items: [
    "KHÔ CÁ DỨA RIM ĐƯỜNG", "THỊT KHO TRỨNG", "THỊT RIM SẢ", "THỊT XÁ XÍU",
    "CÁ LÓC KHO TIÊU", "TRỨNG CUỘN THỊT", "GÀ KHO SẢ", "XÚC XÍCH BƠ TỎI"
  ].join("\n"),
  right_column_items: [
    "GÀ BƠ TỎI", "GÀ RÔTI", "BÚN BÒ", "MÌ XÀO",
    "NUI XÀO", "MIẾN XÀO", "BÁNH MÌ CHẢO", "MÌ TRỘN INDO"
  ].join("\n")
};

const storageKey = "cafe-teen-menu-v1";
const editor = document.querySelector("#editor");
const canvas = document.querySelector("#menu");
const context = canvas.getContext("2d");
const download = document.querySelector("#download");
const status = document.querySelector("#status");
const template = new Image();
let ready = false;
let exporting = false;
let frame = 0;

function readFields() {
  return Object.fromEntries(Object.keys(sample).map(key => [key, editor.elements[key].value]));
}

function setFields(values) {
  for (const key of Object.keys(sample)) {
    editor.elements[key].value = typeof values?.[key] === "string" ? values[key] : sample[key];
  }
}

function restoreFields() {
  try {
    setFields(JSON.parse(localStorage.getItem(storageKey)));
  } catch {
    setFields(sample);
  }
}

function saveFields() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(readFields()));
  } catch {
    // Preview and export also work when browser storage is unavailable.
  }
}

function uppercase(text) {
  return text.trim().normalize("NFC").toLocaleUpperCase("vi");
}

function fontAt(size) {
  return `${config.font.weight} ${size}px "${config.font.family}"`;
}

function fits(metrics, x, baseline, scale, area) {
  const left = x - metrics.actualBoundingBoxLeft * scale;
  const right = x + metrics.actualBoundingBoxRight * scale;
  return left >= area.x && right <= area.x + area.width &&
    baseline - metrics.actualBoundingBoxAscent >= area.y &&
    baseline + metrics.actualBoundingBoxDescent <= area.y + area.height;
}

function drawTitle(value) {
  const text = uppercase(value);
  if (!text) return "";

  const { area, baseline, fontSize, horizontalScale, minScale, color } = config.title;
  context.font = fontAt(fontSize);
  const original = context.measureText(text);
  const inkWidth = original.actualBoundingBoxLeft + original.actualBoundingBoxRight;
  const availableScale = Math.min(1,
    area.width / Math.max(1, inkWidth * horizontalScale),
    (baseline - area.y) / Math.max(1, original.actualBoundingBoxAscent),
    (area.y + area.height - baseline) / Math.max(1, original.actualBoundingBoxDescent)
  );
  context.font = fontAt(Math.max(minScale, availableScale) * fontSize);
  const metrics = context.measureText(text);
  const center = area.x + area.width / 2;
  const x = center + (metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) * horizontalScale / 2;
  if (!fits(metrics, x, baseline, horizontalScale, area)) {
    return "Tiêu đề quá dài hoặc cao. Hãy rút gọn để tải ảnh.";
  }

  context.save();
  context.translate(x, baseline);
  context.scale(horizontalScale, 1);
  context.fillStyle = color;
  context.fillText(text, 0, 0);
  context.restore();
  return "";
}

function drawColumn(value, column) {
  const { area, startX, baseline } = column;
  const { maxRows, fontSize, lineHeight, color } = config.items;
  const lines = value.split(/\r?\n/).map(uppercase).filter(Boolean);
  const warnings = [];
  const oversizedRows = [];

  context.font = fontAt(fontSize);
  context.fillStyle = color;
  lines.slice(0, maxRows).forEach((text, index) => {
    const y = baseline + index * lineHeight;
    if (!fits(context.measureText(text), startX, y, 1, area)) {
      oversizedRows.push(index + 1);
      return;
    }
    context.fillText(text, startX, y);
  });

  if (lines.length > maxRows) warnings.push(`Có ${lines.length} món. Hãy giữ tối đa ${maxRows} món.`);
  if (oversizedRows.length) warnings.push(`Món số ${oversizedRows.join(", ")} vượt vùng chữ. Hãy sửa nội dung.`);
  return warnings.join(" ");
}

function showWarning(field, id, message) {
  const element = document.getElementById(id);
  element.textContent = message;
  element.hidden = !message;
  editor.elements[field].setAttribute("aria-invalid", String(Boolean(message)));
}

function render() {
  if (!ready) return false;

  const data = readFields();
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.drawImage(template, 0, 0);
  context.textAlign = "left";
  context.textBaseline = "alphabetic";

  const titleWarning = drawTitle(data.title);
  showWarning("title", "title-warning", titleWarning);
  let valid = !titleWarning;

  for (const field of ["left_column_items", "right_column_items"]) {
    const message = drawColumn(data[field], config[field]);
    showWarning(field, config[field].warning, message);
    valid = valid && !message;
  }

  const message = valid ? "" : "Sửa các mục được đánh dấu để tải PNG.";
  if (status.textContent !== message) status.textContent = message;
  download.disabled = exporting || !valid;
  return valid;
}

function scheduleRender() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(render);
}

function filename(title) {
  const slug = title.normalize("NFD").replace(/\p{M}/gu, "")
    .toLowerCase().replaceAll("đ", "d").replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!slug) return "menu.png";
  return `${slug === "menu" || slug.startsWith("menu-") ? slug : `menu-${slug}`}.png`;
}

editor.addEventListener("submit", event => event.preventDefault());
editor.addEventListener("input", () => {
  saveFields();
  scheduleRender();
});

document.querySelector("#reset").addEventListener("click", () => {
  setFields(sample);
  saveFields();
  scheduleRender();
});

download.addEventListener("click", async () => {
  if (exporting || !render()) return;
  const name = filename(editor.elements.title.value);
  exporting = true;
  download.disabled = true;

  try {
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("PNG encoding failed");

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    status.textContent = `Đã tạo ${name}`;
  } catch {
    status.textContent = "Không thể tạo PNG. Hãy mở trang qua máy chủ local hoặc GitHub Pages rồi thử lại.";
  } finally {
    exporting = false;
    download.disabled = editor.querySelector('[aria-invalid="true"]') !== null;
  }
});

async function init() {
  restoreFields();
  document.querySelector("#max-items").textContent = config.items.maxRows;
  template.src = config.template;

  try {
    const [, fonts] = await Promise.all([
      template.decode(),
      document.fonts.load(fontAt(config.items.fontSize), "MENU 16.11 ĐỒNG GIÁ TRỨNG")
    ]);
    if (!context || !fonts.length) throw new Error("Canvas or font unavailable");
    canvas.width = template.naturalWidth;
    canvas.height = template.naturalHeight;
    document.querySelector("#dimensions").textContent = `${canvas.width} × ${canvas.height} px`;
    ready = true;
    render();
  } catch {
    status.textContent = "Không tải được phôi hoặc font. Hãy kiểm tra thư mục assets và mở lại trang qua máy chủ local.";
  }
}

init();
