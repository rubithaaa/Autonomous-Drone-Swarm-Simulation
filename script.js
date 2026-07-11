const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const startBtn = document.getElementById("startBtn");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const enemyText = document.getElementById("enemyCount");
let enemyCount=20;

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let score = 0;
let drones = [];
let enemies = [];
let gameStarted = false;
let formationMode = "CIRCLE";
let missionComplete = false;

class Drone {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 8;
        this.speed = 2;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = "lime";
        ctx.fill();
    }

    update() {
        this.draw();
    }
}

class Enemy {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.radius = 10;
        this.speed = 0.6;
        this.health = 100;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = "red";
        ctx.fill();

        ctx.fillStyle = "white";
        ctx.fillRect(this.x - 15, this.y - 18, 30, 4);

        ctx.fillStyle = "lime";
        ctx.fillRect(
            this.x - 15,
            this.y - 18,
            (this.health / 100) * 30,
            4
        );
    }

    update() {
        if (drones.length > 0) {
            let centerX = 0;
            let centerY = 0;

            drones.forEach(drone => {
                centerX += drone.x;
                centerY += drone.y;
            });

            centerX /= drones.length;
            centerY /= drones.length;

            let dx = centerX - this.x;
            let dy = centerY - this.y;

            let dist = Math.sqrt(dx * dx + dy * dy);

            if (dist > 1) {
                this.x += (dx / dist) * this.speed;
                this.y += (dy / dist) * this.speed;
            }
        }

        this.draw();
    }
}

function attackEnemies() {
    drones.forEach(drone => {

        let nearestEnemy = null;
        let nearestDist = Infinity;

        enemies.forEach(enemy => {

            let dx = enemy.x - drone.x;
            let dy = enemy.y - drone.y;

            let dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < nearestDist) {
                nearestDist = dist;
                nearestEnemy = enemy;
            }
        });

        if (nearestEnemy && nearestDist < 80) {
            nearestEnemy.health -= 0.3;
        }
    });

    enemies = enemies.filter(enemy => {
    if (enemy.health <= 0) {
        score += 10;
        enemyCount--;

        if (enemyCount <= 0) {
            enemyText.textContent = "ENEMIES DEFEATED";
            missionComplete = true;
        }

        return false;
    }
    return true;
});
}

let mouse = {
    x: canvas.width / 2,
    y: canvas.height / 2
};

canvas.addEventListener("mousemove", (e) => {

    const rect = canvas.getBoundingClientRect();

    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;

});

startBtn.addEventListener("click", () => {

    homeScreen.style.display = "none";
    gameScreen.style.display = "block";

    drones = [];
    enemies = [];

    for (let i = 0; i < 10; i++) {
        drones.push(
            new Drone(
                canvas.width / 2 + Math.random() * 100 - 50,
                canvas.height / 2 + Math.random() * 100 - 50
            )
        );
    }

    for (let i = 0; i < 20; i++) {
        enemies.push(new Enemy());
    }
enemyCount = 20;
missionComplete = false;
    gameStarted = true;
});

function updateDrones() {
    drones.forEach((drone, index) => {

        let angle = (Math.PI * 2 / drones.length) * index;

        let formationRadius = 60;

        let targetX;
let targetY;

if (formationMode === "CIRCLE") {

    targetX = mouse.x + Math.cos(angle) * formationRadius;
    targetY = mouse.y + Math.sin(angle) * formationRadius;

}
else if (formationMode === "LINE") {

    targetX = mouse.x + (index - drones.length / 2) * 20;
    targetY = mouse.y;

}
else if (formationMode === "V") {

    let offset = index - drones.length / 2;

    targetX = mouse.x + offset * 20;
    targetY = mouse.y + Math.abs(offset) * 15;
}

        let dx = targetX - drone.x;
        let dy = targetY - drone.y;

        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 1) {
            drone.x += (dx / dist) * drone.speed;
            drone.y += (dy / dist) * drone.speed;
        }

        drone.update();
    });
    for (let i = 0; i < drones.length; i++) {

    for (let j = i + 1; j < drones.length; j++) {

        ctx.beginPath();
        ctx.moveTo(drones[i].x, drones[i].y);
        ctx.lineTo(drones[j].x, drones[j].y);

        ctx.strokeStyle = "rgba(0,255,0,0.08)";
        ctx.stroke();
    }
}
}
function drawCommandCircle() {

    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 80, 0, Math.PI * 2);

    ctx.strokeStyle = "rgba(0,255,0,0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 40, 0, Math.PI * 2);

    ctx.strokeStyle = "rgba(0,255,0,0.15)";
    ctx.lineWidth = 1;
    ctx.stroke();
}

function drawEnemies() {
    enemies.forEach(enemy => {
        enemy.update();
    });
}

function animate() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let x = 0; x < canvas.width; x += 50) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.strokeStyle = "rgba(0,255,0,0.08)";
    ctx.stroke();
}

for (let y = 0; y < canvas.height; y += 50) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.strokeStyle = "rgba(0,255,0,0.08)";
    ctx.stroke();
}

    if (gameStarted) {

        updateDrones();
        drawCommandCircle();
        drawEnemies();
        attackEnemies();

        scoreText.textContent = score;
        enemyText.textContent = enemyCount;
        ctx.fillStyle = "white";
ctx.font = "18px Arial";

ctx.fillText(
    "Friendly: " + drones.length,
    canvas.width - 220,
    40
);

ctx.fillText(
    "Enemy: " + enemies.length,
    canvas.width - 220,
    70
);

let threatLevel = "LOW";

if (enemies.length > 15) {
    threatLevel = "HIGH";
} else if (enemies.length > 5) {
    threatLevel = "MEDIUM";
}

ctx.fillText(
    "Threat: " + threatLevel,
    canvas.width - 220,
    100
);

ctx.fillText(
    "Formation: "+formationMode,
    canvas.width - 220,
    130
);

ctx.fillText(
    "Mission: ACTIVE",
    canvas.width - 220,
    160
);
if (missionComplete) {

    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "lime";
    ctx.font = "50px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "🎉 MISSION COMPLETE 🎉",
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.font = "28px Arial";

    ctx.fillText(
        "ENEMIES DEFEATED",
        canvas.width / 2,
        canvas.height / 2 + 60
    );
}
    }

    requestAnimationFrame(animate);
}

animate();
window.addEventListener("keydown", (e) => {

    if (e.key === "c" || e.key === "C") {
        formationMode = "CIRCLE";
    }

    if (e.key === "v" || e.key === "V") {
        formationMode = "V";
    }

    if (e.key === "l" || e.key === "L") {
        formationMode = "LINE";
    }

});

window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});