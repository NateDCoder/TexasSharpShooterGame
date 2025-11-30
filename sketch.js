var player;
var gun;
var bullets = [];
var wave;
var currentWave = 1;
var startTime = 0;

var backgroundImage;
var playerImage;
var gunImage;
function setup() {
    createCanvas(800, 500);
    player = new Player();
    gun = new Gun();
    wave = new Wave(currentWave + 2, currentWave / 2 + 1, 300);
    startTime = millis();

    gunImage = loadImage("./assets/gun.png");
    playerImage = loadImage("./assets/player.png");
    backgroundImage = loadImage("./assets/background.webp");
}

function draw() {
    if (!backgroundImage) return;
    background(220);
    if (backgroundImage) {
        image(backgroundImage, 0, 0, width, height);
    }

    handleMovement();
    gun.update();
    for (let bullet of bullets) {
        bullet.update();
        bullet.show();
    }

    player.show();
    gun.show();

    wave.spawnDisk();
    wave.update();

    // Remove bullets that go off screen
    bullets = bullets.filter(
        (bullet) =>
            bullet.position.y > 0 &&
            bullet.position.y < height &&
            bullet.position.x > 0 &&
            bullet.position.x < width
    );
    for (let disk of wave.disks) {
        for (let i = bullets.length - 1; i >= 0; i--) {
            if (disk.intersects(bullets[i])) {
                if (!disk.fallacy) {
                    player.heart -= 1;
                    if (player.heart <= 0) {
                        fill(0);
                        textAlign(CENTER, CENTER);
                        textSize(48);
                        text("Better start hitting the books", width / 2, height / 2);
                        noLoop();
                        return;
                    }
                }
                wave.disks.splice(wave.disks.indexOf(disk), 1);
                bullets.splice(i, 1);
                break;
            }
        }
    }

    if (millis() - startTime < 1000) {
        fill(0);
        textAlign(CENTER, CENTER);
        textSize(32);
        text("Wave " + currentWave + " Start", width / 2, height / 2);
    }
    if (wave.finished() && wave.disks.length === 0) {
        currentWave++;
        if (currentWave > 5) {
            fill(0);
            textAlign(CENTER, CENTER);
            textSize(48);
            textWrap(WORD);
            text("You are the", width / 2, height / 2-48);
            text("Texas Sharp Shooter", width / 2, height / 2);
            text("Good Job!", width / 2, height / 2+48);
            noLoop();
            return;
        }
        wave = new Wave(currentWave + 2, currentWave / 2 + 1, 300);
        startTime = millis();
    }
}

function mousePressed() {
    let bullet = new Bullet(gun);
    bullets.push(bullet);
}

function handleMovement() {
    if (keyIsDown(65) || keyIsDown(37)) {
        // A or Left Arrow
        player.position.x = clamp(
            player.position.x - 5,
            player.size.x / 2,
            width - player.size.x / 2
        );
        gun.position.x = clamp(gun.position.x - 5, player.size.x / 2, width - player.size.x / 2);
    }
    if (keyIsDown(68) || keyIsDown(39)) {
        // D or Right Arrow
        player.position.x = clamp(
            player.position.x + 5,
            player.size.x / 2,
            width - player.size.x / 2
        );
        gun.position.x = clamp(gun.position.x + 5, player.size.x / 2, width - player.size.x / 2);
    }
}
function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

class Player {
    constructor() {
        this.position = createVector(width / 2, height - 50);
        this.size = createVector(100, 120);
        this.heart = 3;
    }
    show() {
        if (playerImage) {
            image(playerImage, this.position.x - this.size.x / 2, this.position.y - this.size.y / 2 - 10, this.size.x, this.size.y);
        }
        
        for (let i = 0; i < this.heart; i++) {
            drawHeart(30 + i * 30, 30);
        }
    }
}

class Gun {
    constructor() {
        this.position = createVector(width / 2, height - 35);
        this.angle = 0;
    }
    update() {
        this.angle = atan2(mouseY - this.position.y, mouseX - this.position.x);
    }
    show() {
        push();
        translate(this.position.x+30, this.position.y-5);
        rotate(this.angle);
        fill(200);
        imageMode(CENTER);
        if (gunImage) {
            image(gunImage, 20, 0, 60, 40);
        }
        pop();
    }
}
class Bullet {
    constructor(gun) {
        this.position = createVector(gun.position.x, gun.position.y);
        this.velocity = p5.Vector.fromAngle(gun.angle).mult(4);
    }
    update() {
        this.position.add(this.velocity);
    }
    show() {
        fill(50);
        ellipse(this.position.x, this.position.y, 8, 8);
    }
}

class Wave {
    constructor(amount, speed, interval) {
        this.disks = [new Disk(speed, random([true, false]))];
        this.amount = amount;
        this.speed = speed;
        this.interval = interval;
        this.amountSpawned = 1;
    }
    // Spawn a disk every interval
    spawnDisk() {
        if (frameCount % this.interval === 0 && this.amountSpawned < this.amount) {
            this.amountSpawned++;
            let disk = new Disk(this.speed, random([true, false]));
            this.disks.push(disk);
        }
    }

    update() {
        for (let disk of this.disks) {
            if (disk.offscreen()) {
                if (disk.fallacy) {
                    player.heart -= 1;
                    if (player.heart <= 0) {
                        fill(0);
                        textAlign(CENTER, CENTER);
                        textSize(48);
                        text("Dont let those fallacies slip away", width / 2, height / 2);
                        noLoop();
                        return;
                    }
                }
                this.disks.splice(this.disks.indexOf(disk), 1);
            }
            disk.update();
            disk.show();
        }
    }
    finished() {
        return this.amountSpawned >= this.amount;
    }
}
class Disk {
    constructor(speed, fallacy = true) {
        this.position = createVector(random(width - 120) + 60, -60);
        this.speed = speed;
        this.fallacy = fallacy;
        this.text = fallacy ? random(falacyExamples) : random(truthExamples);
        this.diameter = 120; // diameter of the disk
        this.baseTextSize = 14; // starting font size
    }
    update() {
        this.position.y += this.speed;
    }
    show() {
        // Draw the disk
        fill(0, 100, 200);
        ellipse(this.position.x, this.position.y, this.diameter);

        // Draw the text
        fill(255);
        textAlign(CENTER, CENTER);
        textWrap(WORD);

        let boxWidth = this.diameter;
        let boxHeight = this.diameter;

        // Offset box to center it
        let boxX = this.position.x - boxWidth / 2;
        let boxY = this.position.y - boxHeight / 2;

        // Optionally shrink text if it's too long
        textSize(this.baseTextSize);
        while (textWidth(this.text) > boxWidth && textSize() > 9) {
            textSize(textSize() - 1);
        }

        text(this.text, boxX, boxY, boxWidth, boxHeight);
    }
    intersects(bullet) {
        let d = dist(this.position.x, this.position.y, bullet.position.x, bullet.position.y);
        return d < this.diameter / 2;
    }
    offscreen() {
        return this.position.y - this.diameter / 2 > height;
    }
}

function drawHeart(x, y) {
    noStroke();
    fill(255, 0, 0);
    triangle(x - 10, y, x + 10, y, x, y + 10);
    circle(x - 5, y - 5, Math.sqrt(200));
    circle(x + 5, y - 5, Math.sqrt(200));
}
