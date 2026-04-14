// Canvas
const canvas = document.getElementById('colorWheel');
const ctx = canvas.getContext('2d');
const size = 450;
canvas.width = size;
canvas.height = size;

// Elementos UI
const selectedColor = document.getElementById('selectedColor');
const hexCode = document.getElementById('hexCode');
const rBadge = document.getElementById('rBadge');
const gBadge = document.getElementById('gBadge');
const bBadge = document.getElementById('bBadge');

// RGB
const rInput = document.getElementById('r');
const gInput = document.getElementById('g');
const bInput = document.getElementById('b');
const rSlider = document.getElementById('rSlider');
const gSlider = document.getElementById('gSlider');
const bSlider = document.getElementById('bSlider');

// CMYK
const cInput = document.getElementById('c');
const mInput = document.getElementById('m');
const yInput = document.getElementById('y');
const kInput = document.getElementById('k');
const cSlider = document.getElementById('cSlider');
const mSlider = document.getElementById('mSlider');
const ySlider = document.getElementById('ySlider');
const kSlider = document.getElementById('kSlider');

// HSL
const hueHsl = document.getElementById('hueHsl');
const satHsl = document.getElementById('satHsl');
const lightHsl = document.getElementById('lightHsl');
const hueHslSlider = document.getElementById('hueHslSlider');
const satHslSlider = document.getElementById('satHslSlider');
const lightHslSlider = document.getElementById('lightHslSlider');

// HSV
const hueHsv = document.getElementById('hueHsv');
const satHsv = document.getElementById('satHsv');
const valHsv = document.getElementById('valHsv');
const hueHsvSlider = document.getElementById('hueHsvSlider');
const satHsvSlider = document.getElementById('satHsvSlider');
const valHsvSlider = document.getElementById('valHsvSlider');

const modalContent = document.getElementById('modalContent');

let currentRgb = { r: 58, g: 112, b: 180 };
let isUpdating = false;

// ========== CONVERSÕES ==========
function hsvToRgb(h, s, v) {
    let H = h % 360;
    let S = s / 100;
    let V = v / 100;
    
    let c = V * S;
    let x = c * (1 - Math.abs((H / 60) % 2 - 1));
    let m = V - c;
    let r1, g1, b1;
    
    if (H < 60) { r1 = c; g1 = x; b1 = 0; }
    else if (H < 120) { r1 = x; g1 = c; b1 = 0; }
    else if (H < 180) { r1 = 0; g1 = c; b1 = x; }
    else if (H < 240) { r1 = 0; g1 = x; b1 = c; }
    else if (H < 300) { r1 = x; g1 = 0; b1 = c; }
    else { r1 = c; g1 = 0; b1 = x; }
    
    return {
        r: Math.round((r1 + m) * 255),
        g: Math.round((g1 + m) * 255),
        b: Math.round((b1 + m) * 255)
    };
}

function rgbToHsv(r, g, b) {
    let rd = r / 255, gd = g / 255, bd = b / 255;
    let max = Math.max(rd, gd, bd), min = Math.min(rd, gd, bd);
    let h, s, v = max;
    let d = max - min;
    s = max === 0 ? 0 : d / max;
    
    if (max === min) h = 0;
    else if (max === rd) h = (gd - bd) / d + (gd < bd ? 6 : 0);
    else if (max === gd) h = (bd - rd) / d + 2;
    else h = (rd - gd) / d + 4;
    
    h = h * 60;
    return { h: Math.round(h), s: Math.round(s * 100), v: Math.round(v * 100) };
}

function rgbToHsl(r, g, b) {
    let rd = r / 255, gd = g / 255, bd = b / 255;
    let max = Math.max(rd, gd, bd), min = Math.min(rd, gd, bd);
    let h, s, l = (max + min) / 2;
    
    if (max === min) h = s = 0;
    else {
        let d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === rd) h = (gd - bd) / d + (gd < bd ? 6 : 0);
        else if (max === gd) h = (bd - rd) / d + 2;
        else h = (rd - gd) / d + 4;
        h *= 60;
    }
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb(h, s, l) {
    let H = h, S = s / 100, L = l / 100;
    let c = (1 - Math.abs(2 * L - 1)) * S;
    let x = c * (1 - Math.abs((H / 60) % 2 - 1));
    let m = L - c / 2;
    let r1, g1, b1;
    
    if (H < 60) { r1 = c; g1 = x; b1 = 0; }
    else if (H < 120) { r1 = x; g1 = c; b1 = 0; }
    else if (H < 180) { r1 = 0; g1 = c; b1 = x; }
    else if (H < 240) { r1 = 0; g1 = x; b1 = c; }
    else if (H < 300) { r1 = x; g1 = 0; b1 = c; }
    else { r1 = c; g1 = 0; b1 = x; }
    
    return {
        r: Math.round((r1 + m) * 255),
        g: Math.round((g1 + m) * 255),
        b: Math.round((b1 + m) * 255)
    };
}

function rgbToCmyk(r, g, b) {
    let rd = r / 255, gd = g / 255, bd = b / 255;
    let k = 1 - Math.max(rd, gd, bd);
    if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
    
    let c = (1 - rd - k) / (1 - k);
    let m = (1 - gd - k) / (1 - k);
    let y = (1 - bd - k) / (1 - k);
    
    return {
        c: Math.round(c * 100),
        m: Math.round(m * 100),
        y: Math.round(y * 100),
        k: Math.round(k * 100)
    };
}

function cmykToRgb(c, m, y, k) {
    let c1 = c / 100, m1 = m / 100, y1 = y / 100, k1 = k / 100;
    let r = 255 * (1 - c1) * (1 - k1);
    let g = 255 * (1 - m1) * (1 - k1);
    let b = 255 * (1 - y1) * (1 - k1);
    return { r: Math.round(r), g: Math.round(g), b: Math.round(b) };
}

// ========== DESENHAR RODA ==========
function drawColorWheel() {
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 8;
    
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const dx = x - centerX;
            const dy = y - centerY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist > radius) {
                ctx.fillStyle = '#1a1a2e';
                ctx.fillRect(x, y, 1, 1);
                continue;
            }
            
            const angle = Math.atan2(dy, dx) * 180 / Math.PI;
            const hue = (angle + 360) % 360;
            const sat = (dist / radius) * 100;
            
            const rgb = hsvToRgb(hue, sat, 100);
            ctx.fillStyle = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
            ctx.fillRect(x, y, 1, 1);
        }
    }
}

function getColorAtPixel(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    let canvasX = (clientX - rect.left) * scaleX;
    let canvasY = (clientY - rect.top) * scaleY;
    
    if (canvasX < 0 || canvasX >= size || canvasY < 0 || canvasY >= size) return null;
    
    const imageData = ctx.getImageData(canvasX, canvasY, 1, 1);
    return {
        r: imageData.data[0],
        g: imageData.data[1],
        b: imageData.data[2]
    };
}

// ========== ATUALIZAR TUDO ==========
function updateAllFromRgb(rgb) {
    if (isUpdating) return;
    isUpdating = true;
    
    currentRgb = rgb;
    const { r, g, b } = rgb;
    
    document.body.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
    modalContent.style.backgroundColor = `rgba(${r}, ${g}, ${b}, 0.85)`;
    selectedColor.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
    
    const hex = "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
    hexCode.textContent = hex;
    
    rBadge.textContent = `R: ${r}`;
    gBadge.textContent = `G: ${g}`;
    bBadge.textContent = `B: ${b}`;
    
    // RGB
    rInput.value = r;
    rSlider.value = r;
    gInput.value = g;
    gSlider.value = g;
    bInput.value = b;
    bSlider.value = b;
    
    // CMYK
    const cmyk = rgbToCmyk(r, g, b);
    cInput.value = cmyk.c;
    cSlider.value = cmyk.c;
    mInput.value = cmyk.m;
    mSlider.value = cmyk.m;
    yInput.value = cmyk.y;
    ySlider.value = cmyk.y;
    kInput.value = cmyk.k;
    kSlider.value = cmyk.k;
    
    // HSL
    const hsl = rgbToHsl(r, g, b);
    hueHsl.value = hsl.h;
    hueHslSlider.value = hsl.h;
    satHsl.value = hsl.s;
    satHslSlider.value = hsl.s;
    lightHsl.value = hsl.l;
    lightHslSlider.value = hsl.l;
    
    // HSV
    const hsv = rgbToHsv(r, g, b);
    hueHsv.value = hsv.h;
    hueHsvSlider.value = hsv.h;
    satHsv.value = hsv.s;
    satHsvSlider.value = hsv.s;
    valHsv.value = hsv.v;
    valHsvSlider.value = hsv.v;
    
    isUpdating = false;
}

// ========== HANDLERS ==========
function handleRgbChange() {
    if (isUpdating) return;
    const r = Math.min(255, Math.max(0, parseInt(rInput.value) || 0));
    const g = Math.min(255, Math.max(0, parseInt(gInput.value) || 0));
    const b = Math.min(255, Math.max(0, parseInt(bInput.value) || 0));
    updateAllFromRgb({ r, g, b });
}

function handleCmykChange() {
    if (isUpdating) return;
    const c = parseFloat(cInput.value) || 0;
    const m = parseFloat(mInput.value) || 0;
    const y = parseFloat(yInput.value) || 0;
    const k = parseFloat(kInput.value) || 0;
    const rgb = cmykToRgb(c, m, y, k);
    updateAllFromRgb(rgb);
}

function handleHslChange() {
    if (isUpdating) return;
    const h = parseFloat(hueHsl.value) || 0;
    const s = parseFloat(satHsl.value) || 0;
    const l = parseFloat(lightHsl.value) || 0;
    const rgb = hslToRgb(h, s, l);
    updateAllFromRgb(rgb);
}

function handleHsvChange() {
    if (isUpdating) return;
    const h = parseFloat(hueHsv.value) || 0;
    const s = parseFloat(satHsv.value) || 0;
    const v = parseFloat(valHsv.value) || 0;
    const rgb = hsvToRgb(h, s, v);
    updateAllFromRgb(rgb);
}

// Sync functions
function syncRgbSliders() {
    rSlider.value = rInput.value;
    gSlider.value = gInput.value;
    bSlider.value = bInput.value;
    handleRgbChange();
}

function syncCmykSliders() {
    cSlider.value = cInput.value;
    mSlider.value = mInput.value;
    ySlider.value = yInput.value;
    kSlider.value = kInput.value;
    handleCmykChange();
}

function syncHslSliders() {
    hueHslSlider.value = hueHsl.value;
    satHslSlider.value = satHsl.value;
    lightHslSlider.value = lightHsl.value;
    handleHslChange();
}

function syncHsvSliders() {
    hueHsvSlider.value = hueHsv.value;
    satHsvSlider.value = satHsv.value;
    valHsvSlider.value = valHsv.value;
    handleHsvChange();
}

// ========== EVENTOS ==========
canvas.addEventListener('click', (e) => {
    const rgb = getColorAtPixel(e.clientX, e.clientY);
    if (rgb) updateAllFromRgb(rgb);
});

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rgb = getColorAtPixel(touch.clientX, touch.clientY);
    if (rgb) updateAllFromRgb(rgb);
});

// RGB
rInput.addEventListener('input', syncRgbSliders);
rSlider.addEventListener('input', (e) => { rInput.value = e.target.value; handleRgbChange(); });
gInput.addEventListener('input', syncRgbSliders);
gSlider.addEventListener('input', (e) => { gInput.value = e.target.value; handleRgbChange(); });
bInput.addEventListener('input', syncRgbSliders);
bSlider.addEventListener('input', (e) => { bInput.value = e.target.value; handleRgbChange(); });

// CMYK
cInput.addEventListener('input', syncCmykSliders);
cSlider.addEventListener('input', (e) => { cInput.value = e.target.value; handleCmykChange(); });
mInput.addEventListener('input', syncCmykSliders);
mSlider.addEventListener('input', (e) => { mInput.value = e.target.value; handleCmykChange(); });
yInput.addEventListener('input', syncCmykSliders);
ySlider.addEventListener('input', (e) => { yInput.value = e.target.value; handleCmykChange(); });
kInput.addEventListener('input', syncCmykSliders);
kSlider.addEventListener('input', (e) => { kInput.value = e.target.value; handleCmykChange(); });

// HSL
hueHsl.addEventListener('input', syncHslSliders);
hueHslSlider.addEventListener('input', (e) => { hueHsl.value = e.target.value; handleHslChange(); });
satHsl.addEventListener('input', syncHslSliders);
satHslSlider.addEventListener('input', (e) => { satHsl.value = e.target.value; handleHslChange(); });
lightHsl.addEventListener('input', syncHslSliders);
lightHslSlider.addEventListener('input', (e) => { lightHsl.value = e.target.value; handleHslChange(); });

// HSV
hueHsv.addEventListener('input', syncHsvSliders);
hueHsvSlider.addEventListener('input', (e) => { hueHsv.value = e.target.value; handleHsvChange(); });
satHsv.addEventListener('input', syncHsvSliders);
satHsvSlider.addEventListener('input', (e) => { satHsv.value = e.target.value; handleHsvChange(); });
valHsv.addEventListener('input', syncHsvSliders);
valHsvSlider.addEventListener('input', (e) => { valHsv.value = e.target.value; handleHsvChange(); });

// ========== MODAL ==========
const menuBtn = document.getElementById('menuBtn');
const modal = document.getElementById('modal');
const closeModal = document.getElementById('closeModal');
const overlay = document.getElementById('overlay');

function openModal() {
    modal.classList.add('open');
    overlay.classList.add('active');
    modalContent.style.backgroundColor = `rgba(${currentRgb.r}, ${currentRgb.g}, ${currentRgb.b}, 0.85)`;
}

function closeModalFunc() {
    modal.classList.remove('open');
    overlay.classList.remove('active');
}

menuBtn.addEventListener('click', openModal);
closeModal.addEventListener('click', closeModalFunc);
overlay.addEventListener('click', closeModalFunc);

// ========== INICIALIZAR ==========
drawColorWheel();
updateAllFromRgb({ r: 58, g: 112, b: 180 });