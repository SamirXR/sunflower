let fArray = [];
let bg;
let hatchSize = 100;
let hatchToggle = true;
let chatchSize = 100;
let hatchDelay = 1;
let sketchReady = false;
let imageErrorMessage = "";
let focalPointCount = 220;
let strokesPerFrame = 320;
let lastPerfAdjustFrame = 0;

const IMAGE_SOURCES = [
  "./sunflowers.jpeg",
  "sunflowers.jpeg",
  "file:///C:/Users/samir/OneDrive/Desktop/sunflowe/sunflowers.jpeg",
  "https://assets.codepen.io/9234665/sunflowers.jpeg"
];

function setup() {
  pixelDensity(1);
  createCanvas(windowWidth, windowHeight);
  strokeWeight(0.8);
  noFill();

  loadFirstAvailableImage(0);
}

function loadFirstAvailableImage(sourceIndex) {
  if (sourceIndex >= IMAGE_SOURCES.length) {
    imageErrorMessage = "Could not load sunflowers.jpeg. Open the page with a local server (for example Live Server) and try again.";
    return;
  }

  loadImage(
    IMAGE_SOURCES[sourceIndex],
    (loadedImage) => {
      bg = loadedImage;
      initializeSketch();
    },
    () => {
      loadFirstAvailableImage(sourceIndex + 1);
    }
  );
}

function initializeSketch() {
  resizeCanvas(windowWidth, windowHeight);

  configurePerformanceProfile();

  // Brighten after preload completes so bg is defined.
  brightenImage(35);
  bg.loadPixels();

  seedFocalPoints(focalPointCount);
  sketchReady = true;
  background(250);
}

function configurePerformanceProfile() {
  const shortSide = min(windowWidth, windowHeight);
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const isLikelyPhone = shortSide < 700 || /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(ua);

  focalPointCount = isLikelyPhone ? 120 : 260;
  strokesPerFrame = isLikelyPhone ? 120 : 320;
  hatchDelay = isLikelyPhone ? 2 : 1;
}

function seedFocalPoints(numFocalPoints) {
  fArray = [];

  // Spread focal points in a grid for even coverage.
  const cols = ceil(sqrt(numFocalPoints));
  const rows = ceil(numFocalPoints / cols);
  const spacingX = width / (cols + 1);
  const spacingY = height / (rows + 1);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (fArray.length >= numFocalPoints) {
        return;
      }
      const x = (col + 1) * spacingX;
      const y = (row + 1) * spacingY;
      fArray.push(createVector(x, y));
    }
  }
}

function draw() {
  if (!sketchReady) {
    background(250);
    if (imageErrorMessage) {
      noStroke();
      fill(30);
      textAlign(CENTER, CENTER);
      textSize(16);
      text(imageErrorMessage, width / 2, height / 2, min(width - 40, 700), 200);
    }
    return;
  }

  if (!hatchToggle || frameCount % hatchDelay !== 0 || fArray.length === 0) {
    return;
  }

  const startIndex = frameCount % fArray.length;
  for (let i = 0; i < strokesPerFrame; i++) {
    const point = fArray[(startIndex + i) % fArray.length];
    circleHatch(point.x, point.y);
  }

  if (hatchSize > 5) {
    hatchSize -= 0.12;
  }

  if (frameCount - lastPerfAdjustFrame > 60) {
    adjustForCurrentFps();
    lastPerfAdjustFrame = frameCount;
  }
}

function adjustForCurrentFps() {
  const fps = frameRate();
  if (fps < 22 && strokesPerFrame > 70) {
    strokesPerFrame -= 20;
  } else if (fps > 52 && strokesPerFrame < 420) {
    strokesPerFrame += 10;
  }
}

function samplePixelColor(x, y) {
  const sampleX = floor(map(x, 0, width, 0, bg.width - 1));
  const sampleY = floor(map(y, 0, height, 0, bg.height - 1));
  const idx = (sampleY * bg.width + sampleX) * 4;

  if (idx < 0 || idx + 3 >= bg.pixels.length) {
    return color(60, 60, 60, 180);
  }

  return color(
    bg.pixels[idx],
    bg.pixels[idx + 1],
    bg.pixels[idx + 2],
    bg.pixels[idx + 3]
  );
}

function circleHatch(cx, cy) {
  const x = random(1, width);
  const y = random(1, height);
  const pixCol = samplePixelColor(x, y);
  stroke(pixCol);

  const r = dist(cx, cy, x, y);
  const theta = atan2(y - cy, x - cx);
  const hs = min(200, chatchSize / 10);
  const d = random(PI / (hs + 10), PI / hs);

  arc(cx, cy, r * 2, r * 2, theta - d, theta + d);
  chatchSize += 0.05;
}

// Change the focal points.
function mousePressed() {
  if (!sketchReady) {
    return;
  }

  seedFocalPoints(max(12, floor(focalPointCount * 0.35)));
  chatchSize = 1;
}

function touchStarted() {
  mousePressed();
  return false;
}

function keyPressed() {
  hatchToggle = !hatchToggle;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);

  if (!sketchReady) {
    return;
  }

  configurePerformanceProfile();
  seedFocalPoints(focalPointCount);
}

function classicHatch() {
  const x = random(1, width);
  const y = random(1, height);
  const pixCol = samplePixelColor(x, y);
  stroke(pixCol);
  const d = random(0, hatchSize);
  line(x - d / 2, y - d / 2, x + d / 22, y + d / 2);
  // Crosshatch:
  // line(x - d / 2, y + d / 2, x - d / 22, y - d / 2);
}

function brightenImage(amount) {
  if (!bg) {
    return;
  }

  bg.loadPixels();

  for (let i = 0; i < bg.pixels.length; i += 4) {
    bg.pixels[i] = constrain(bg.pixels[i] + amount, 0, 255);
    bg.pixels[i + 1] = constrain(bg.pixels[i + 1] + amount, 0, 255);
    bg.pixels[i + 2] = constrain(bg.pixels[i + 2] + amount, 0, 255);
  }

  bg.updatePixels();
}
