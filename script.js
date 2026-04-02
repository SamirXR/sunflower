let fArray = [];
let bg;
let hatchSize = 100;
let hatchToggle = true;
let chatchSize = 100;
let hatchDelay = 1;
let sketchReady = false;
let imageErrorMessage = "";

const IMAGE_SOURCES = [
  "./sunflowers.jpeg",
  "sunflowers.jpeg",
  "file:///C:/Users/samir/OneDrive/Desktop/sunflowe/sunflowers.jpeg",
  "https://assets.codepen.io/9234665/sunflowers.jpeg"
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  strokeWeight(0.8);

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
  const h = max(windowWidth, 3 * windowHeight);
  const w = (h * bg.width) / bg.height;
  resizeCanvas(w, h);

  // Brighten after preload completes so bg is defined.
  brightenImage(40);

  seedFocalPoints(1000);
  sketchReady = true;
}

function seedFocalPoints(numFocalPoints) {
  fArray = [];

  // Calculate the number of focal points and their spacing.
  const spacingX = width / (numFocalPoints + 1);
  const spacingY = height / (numFocalPoints + 1);

  // Populate the focal points.
  for (let i = 1; i <= numFocalPoints; i++) {
    const focalPoint = createVector(i * spacingX, i * spacingY);
    fArray.push(focalPoint);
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

  if (hatchToggle) {
    if (frameCount % hatchDelay === 0) {
      // Add a delay between each hatch iteration.
      for (let i = 0; i < 10; i++) {
        for (let j = 0; j < fArray.length; j++) {
          circleHatch(fArray[j].x, fArray[j].y);
        }
      }

      // Decrease hatch size.
      if (hatchSize > 5) {
        hatchSize -= 0.5;
      }
    }
  }
}

function circleHatch(cx, cy) {
  const x = random(1, width);
  const y = random(1, height);
  const sampleX = floor(map(x, 0, width, 0, bg.width - 1));
  const sampleY = floor(map(y, 0, height, 0, bg.height - 1));
  const pixCol = bg.get(sampleX, sampleY);
  stroke(pixCol);
  const r = dist(cx, cy, x, y);
  let theta = atan((y - cy) / (x - cx));
  const hs = min(200, chatchSize / 10);
  const d = random(PI / (hs + 10), PI / hs);
  noFill();

  if (cx >= x && cy >= y) {
    theta += PI;
    arc(cx, cy, r * 2, r * 2, theta - d, theta + d);
  }
  if (cx >= x && cy < y) {
    theta -= PI;
    arc(cx, cy, r * 2, r * 2, theta - d, theta + d);
  }
  if (cx < x && cy <= y) {
    arc(cx, cy, r * 2, r * 2, theta - d, theta + d);
  }
  if (cx < x && cy > y) {
    arc(cx, cy, r * 2, r * 2, theta - d, theta + d);
  }
  chatchSize += 0.05;
}

// Change the focal points.
function mousePressed() {
  if (!sketchReady) {
    return;
  }

  seedFocalPoints(20);

  chatchSize = 1;
}

function keyPressed() {
  hatchToggle = !hatchToggle;
}

function classicHatch() {
  const x = random(1, width);
  const y = random(1, height);
  const sampleX = floor(map(x, 0, width, 0, bg.width - 1));
  const sampleY = floor(map(y, 0, height, 0, bg.height - 1));
  const pixCol = bg.get(sampleX, sampleY);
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
