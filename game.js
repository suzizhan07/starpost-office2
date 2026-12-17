
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const W = canvas.width;
const H = canvas.height;

const locationName = document.getElementById("locationName");
const dialogue = document.getElementById("dialogue");
const speaker = document.getElementById("speaker");
const dialogueText = document.getElementById("dialogueText");
const dialogueActions = document.getElementById("dialogueActions");

const puzzlePanel = document.getElementById("puzzlePanel");
const confessionPanel = document.getElementById("confessionPanel");
const letterPanel = document.getElementById("letterPanel");

const passwordInput = document.getElementById("passwordInput");
const passwordMessage = document.getElementById("passwordMessage");
const letterContent = document.getElementById("letterContent");

let scene = "town";
let gameLocked = false;
let chestOpened = false;
let hasRuleHint = false;
let lastTime = 0;

const keys = {};
const touch = {
    up: false,
    down: false,
    left: false,
    right: false
};

const player = {
    x: 470,
    y: 470,
    speed: 175,
    direction: "down",
    walkTime: 0
};

const npcs = [
    {
        id: "oldman",
        name: "老居民",
        x: 190,
        y: 335,
        color: "#c9b18c"
    },
    {
        id: "linzi",
        name: "林梓",
        x: 670,
        y: 325,
        color: "#78a9cf"
    },
    {
        id: "qingqing",
        name: "清清",
        x: 420,
        y: 215,
        color: "#f4a5b8"
    }
];

const obstaclesTown = [
    { x: 55, y: 75, w: 245, h: 145 },
    { x: 660, y: 75, w: 245, h: 145 },
    { x: 0, y: 0, w: 960, h: 28 },
    { x: 0, y: 572, w: 960, h: 28 },
    { x: 0, y: 0, w: 25, h: 600 },
    { x: 935, y: 0, w: 25, h: 600 }
];

// 完整表白信，保留原文
const letter = `陈奕云，我喜欢你。我知道这进展的太快，可我和你细说接触的第一天，我的心思便总被你吸引，常常梦见你。我用科学的缘由解释不清楚，但我觉得是我生活了二十年，第一次有人完全符合了我积累了二十年的审美（无论内外在），所以第一次接触到你就想完全占有你。

你能看到这则消息那就说明你接受我的表白啦（嘿嘿，虽然另一个选项只是贴图）。我爱你。这个游戏是我在AI引导下一点一点磕出来的，我是个文科生，第一次做这种…玩法、场景都是我的想法。我也担心过难度太大你会不会嫌麻烦，难度太小又无法让人留下深刻印象…不过看到这，我宝宝肯定聪明通关了！

我爱你，即使我目前没有勇气去想和你的余生，但我会努力，不至于以后你身边的人说“你为什么能看得上他”，我想多占有你一天，我希望朝朝暮暮皆如此，希望和你有余生。`;

function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function text(str, x, y, size = 16, color = "#fff0ce") {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px "Microsoft YaHei", sans-serif`;
    ctx.fillText(str, x, y);
}

function drawStars() {
    for (let i = 0; i < 65; i++) {
        const x = (i * 137 + 43) % W;
        const y = (i * 83 + 31) % 270;
        rect(x, y, 3, 3, i % 3 === 0 ? "#ffe6a3" : "#a9c9e9");
    }

    // 月亮
    rect(790, 42, 44, 44, "#ffe5a2");
    rect(800, 32, 34, 44, "#17233c");
}

function drawGround() {
    rect(0, 0, W, H, "#253b4b");

    for (let y = 28; y < H - 28; y += 32) {
        for (let x = 25; x < W - 25; x += 32) {
            const shade = ((x + y) / 32) % 2 === 0
                ? "#294a4c"
                : "#2d5050";
            rect(x, y, 32, 32, shade);
        }
    }

    // 小镇道路
    rect(25, 390, 910, 110, "#887b69");
    rect(405, 28, 120, 544, "#887b69");

    // 道路砖块
    for (let x = 30; x < W; x += 48) {
        rect(x, 418, 28, 3, "#a89b85");
        rect(x + 20, 465, 28, 3, "#a89b85");
    }

    drawStars();

    // 草地小花
    for (let i = 0; i < 35; i++) {
        const x = (i * 97 + 61) % W;
        const y = (i * 61 + 270) % 550;
        if (y < 375 || y > 510) {
            rect(x, y, 4, 4, i % 2 ? "#f3d99a" : "#c6d5a2");
        }
    }
}

function drawHouse(x, y, w, h, title, locked) {
    // 屋顶
    rect(x - 8, y - 12, w + 16, 28, "#59445b");
    rect(x, y, w, h, "#d5ad81");
    rect(x + 10, y + 10, w - 20, h - 20, "#aa806c");

    // 窗户
    rect(x + 25, y + 32, 45, 42, "#83b9c9");
    rect(x + w - 70, y + 32, 45, 42, "#83b9c9");
    rect(x + 43, y + 32, 4, 42, "#f0d4a5");
    rect(x + 25, y + 51, 45, 4, "#f0d4a5");

    // 门
    rect(x + w / 2 - 20, y + h - 62, 40, 62, "#65483f");
    rect(x + w / 2 + 11, y + h - 33, 5, 5, "#f8d58b");

    text(title, x + 12, y + h + 22, 14);

    if (locked) {
        text("暂未开放", x + 12, y + h + 41, 11, "#f4c8aa");
    }
}

function drawSign() {
    rect(450, 265, 60, 12, "#806149");
    rect(474, 277, 12, 42, "#806149");
    rect(410, 238, 140, 38, "#d6a86d");
    text("像素小镇", 425, 263, 20, "#453047");
}

function drawNPC(npc) {
    const x = npc.x;
    const y = npc.y;

    if (npc.id === "qingqing") {
        // 小猪清清
        rect(x - 17, y - 12, 34, 26, "#f3a7b9");
        rect(x - 22, y - 20, 13, 15, "#f3a7b9");
        rect(x + 9, y - 20, 13, 15, "#f3a7b9");
        rect(x - 10, y - 3, 5, 5, "#352a37");
        rect(x + 6, y - 3, 5, 5, "#352a37");
        rect(x - 6, y + 3, 12, 7, "#d77e9c");
        rect(x - 16, y + 12, 8, 9, "#e98ca8");
        rect(x + 8, y + 12, 8, 9, "#e98ca8");
        rect(x - 5, y + 13, 10, 5, "#c94d6d");
    } else {
        // 人物身体
        rect(x - 13, y - 1, 26, 25, npc.color);
        rect(x - 10, y + 22, 8, 11, "#394052");
        rect(x + 3, y + 22, 8, 11, "#394052");

        // 头发和脸
        rect(x - 13, y - 22, 26, 24, "#171923");
        rect(x - 10, y - 14, 20, 18, "#efc5a1");
        rect(x - 11, y - 22, 22, 9, "#171923");
        rect(x - 7, y - 6, 3, 3, "#25212a");
        rect(x + 4, y - 6, 3, 3, "#25212a");

        if (npc.id === "linzi") {
            rect(x - 15, y - 1, 30, 25, "#91b6d4");
            rect(x - 7, y + 3, 14, 9, "#e7f0f5");
        } else {
            rect(x - 13, y - 23, 26, 7, "#b4a58e");
        }
    }

    text(npc.name, x - 22, y - 35, 13, "#fff0c7");
}

function drawPlayer() {
    const x = player.x;
    const y = player.y;
    const moving = Math.abs(player.walkTime % 1) > 0.5;

    // 长黑发
    rect(x - 14, y - 27, 28, 28, "#16151d");
    rect(x - 17, y - 20, 7, 31, "#16151d");
    rect(x + 10, y - 20, 7, 31, "#16151d");

    // 脸
    rect(x - 10, y - 17, 20, 20, "#f2c8ac");

    // 刘海
    rect(x - 11, y - 20, 22, 7, "#16151d");
    rect(x - 8, y - 13, 5, 4, "#16151d");
    rect(x + 4, y - 13, 5, 4, "#16151d");

    // 眼睛
    rect(x - 6, y - 7, 3, 3, "#29232c");
    rect(x + 4, y - 7, 3, 3, "#29232c");

    // 白色上衣
    rect(x - 13, y + 3, 26, 24, "#f1eee9");
    rect(x - 4, y + 5, 8, 9, "#343047");

    // 深色短裙
    rect(x - 13, y + 24, 26, 9, "#333047");

    // 腿和鞋
    const offset = moving ? 3 : 0;
    rect(x - 10, y + 33, 7, 9 + offset, "#f4dfd3");
    rect(x + 3, y + 33, 7, 9 - offset, "#f4dfd3");
    rect(x - 11, y + 40 + offset, 9, 5, "#343047");
    rect(x + 2, y + 40 - offset, 9, 5, "#343047");
}

function drawTown() {
    drawGround();

    drawHouse(55, 75, 245, 145, "旧居民住宅", true);
    drawHouse(660, 75, 245, 145, "星光邮局", false);

    drawSign();

    npcs.forEach(drawNPC);
    drawPlayer();

    if (!chestOpened) {
        text("✦ 靠近人物，按互动键", 300, 550, 15, "#ffe3aa");
    }
}

function drawRoom() {
    rect(0, 0, W, H, "#433a50");
    rect(35, 30, 890, 540, "#9c806b");
    rect(55, 50, 850, 500, "#c6a68a");

    // 地板
    for (let y = 70; y < 540; y += 48) {
        for (let x = 70; x < 900; x += 48) {
            rect(
                x,
                y,
                46,
                46,
                (x + y) % 2 === 0 ? "#b38f76" : "#bc997e"
            );
        }
    }

    // 墙上装饰
    rect(390, 65, 180, 70, "#6b5260");
    rect(405, 78, 150, 45, "#e7d1a4");
    text("星光邮局", 438, 108, 23, "#554052");

    // 桌子
    rect(115, 175, 180, 85, "#76513e");
    rect(130, 160, 150, 22, "#d3a77c");

    // 宝箱
    if (!chestOpened) {
        rect(700, 340, 100, 70, "#85502d");
        rect(695, 330, 110, 25, "#d49a4f");
        rect(740, 350, 20, 24, "#f8d47c");
        text("神秘宝箱", 700, 435, 16, "#4c3545");
    } else {
        rect(700, 365, 100, 35, "#85502d");
        rect(695, 335, 110, 25, "#d49a4f");
        text("宝箱已开启", 690, 435, 16, "#4c3545");
    }

    // 返回门
    rect(420, 485, 120, 65, "#66473d");
    rect(465, 495, 30, 55, "#9d7255");
    text("返回小镇", 430, 475, 16, "#fff0ce");

    drawPlayer();

    text("靠近宝箱或门，按互动键", 350, 575, 15, "#fff0ce");
}

function draw() {
    ctx.clearRect(0, 0, W, H);

    if (scene === "town") {
        drawTown();
    } else {
        drawRoom();
    }

    requestAnimationFrame(draw);
}

function showDialogue(name, message, buttons = []) {
    gameLocked = true;
    speaker.textContent = name;
    dialogueText.textContent = message;
    dialogueActions.innerHTML = "";

    buttons.forEach(item => {
        const button = document.createElement("button");
        button.textContent = item.label;

        button.addEventListener("click", () => {
            item.action();
        });

        dialogueActions.appendChild(button);
    });

    dialogue.classList.remove("hidden");
}

function closeDialogue() {
    dialogue.classList.add("hidden");
    gameLocked = false;
}

function talkToNPC(npc) {
    if (npc.id === "oldman") {
        showDialogue(
            "老居民",
            "欢迎来到像素小镇。\n这里的夜晚很安静，星光会为每一位来访者指引方向。\n你可以去和镇上的居民聊聊。",
            [
                {
                    label: "继续探索",
                    action: closeDialogue
                }
            ]
        );
    }

    if (npc.id === "linzi") {
        showDialogue(
            "林梓",
            "你终于来了。\n今晚的星星很漂亮，我总觉得这里藏着一份特别的心意。\n要不要去前面的房间看看？",
            [
                {
                    label: "我去看看",
                    action: closeDialogue
                }
            ]
        );
    }

    if (npc.id === "qingqing") {
        hasRuleHint = true;

        showDialogue(
            "清清",
            "哼哼，我知道一个秘密！\n有一种叫 A1Z26 的字母密码。\nA=1，B=2，C=3……一直到 Z=26。\n数字可以对应成英文字母哦！\n你可以把宝箱上的数字一个个转换看看。",
            [
                {
                    label: "记住啦",
                    action: closeDialogue
                }
            ]
        );
    }
}

function distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
}

function enterRoom() {
    scene = "room";
    player.x = 480;
    player.y = 450;
    player.direction = "up";
    locationName.textContent = "星光邮局内部";
}

function leaveRoom() {
    scene = "town";
    player.x = 525;
    player.y = 450;
    locationName.textContent = "像素小镇";
}

function openPuzzle() {
    gameLocked = true;
    puzzlePanel.classList.remove("hidden");
    passwordInput.value = "";
    passwordMessage.textContent = "";
    passwordInput.focus();
}

function closePuzzle() {
    puzzlePanel.classList.add("hidden");
    gameLocked = false;
}

function interact() {
    if (gameLocked) return;

    if (scene === "town") {
        let nearest = null;
        let nearestDistance = Infinity;

        npcs.forEach(npc => {
            const d = distance(player, npc);

            if (d < nearestDistance) {
                nearestDistance = d;
                nearest = npc;
            }
        });

        if (nearest && nearestDistance < 65) {
            talkToNPC(nearest);
            return;
        }

        // 靠近星光邮局入口
        if (
            player.x > 650 &&
            player.x < 910 &&
            player.y < 255
        ) {
            enterRoom();
            return;
        }

        showDialogue(
            "提示",
            "四处走走吧。靠近居民或星光邮局入口，再按互动键。",
            [
                {
                    label: "知道了",
                    action: closeDialogue
                }
            ]
        );
    } else {
        // 房间内的宝箱
        if (distance(player, { x: 750, y: 380 }) < 110) {
            if (chestOpened) {
                showDialogue(
                    "神秘宝箱",
                    "宝箱已经打开了。里面的心意已经被你发现。",
                    [
                        {
                            label: "继续",
                            action: closeDialogue
                        }
                    ]
                );
            } else {
                openPuzzle();
            }

            return;
        }

        // 返回门
        if (
            player.y > 450 &&
            player.x > 400 &&
            player.x < 560
        ) {
            leaveRoom();
            return;
        }

        showDialogue(
            "提示",
            "这里有一个神秘宝箱。靠近它试试看。",
            [
                {
                    label: "知道了",
                    action: closeDialogue
                }
            ]
        );
    }
}

function submitPassword() {
    const answer = passwordInput.value
        .toUpperCase()
        .replace(/[^A-Z]/g, "");

    if (answer === "WOXIHUANNI") {
        chestOpened = true;
        closePuzzle();

        setTimeout(() => {
            gameLocked = true;
            confessionPanel.classList.remove("hidden");
        }, 250);
    } else {
        passwordMessage.textContent =
            "密码好像不太对，再仔细想想吧。";
    }
}

// 点击接受后，由这里打开信件面板。
// 逐行显示动画由 index.html 中的代码负责。
function showLetter() {
    confessionPanel.classList.add("hidden");

    // 先放入完整信件，作为动画未执行时的备用显示内容。
    letterContent.textContent = letter;

    letterPanel.classList.remove("hidden");
}

function finishGame() {
    letterPanel.classList.add("hidden");
    gameLocked = false;

    showDialogue(
        "星光邮局",
        "谢谢你完成了这场小小的冒险。\n愿每一个平凡的日子，都有星光陪伴。",
        [
            {
                label: "再看看小镇",
                action: closeDialogue
            }
        ]
    );
}

function collides(x, y, radius = 13) {
    if (scene === "town") {
        const hitWall =
            x < 42 || x > W - 42 ||
            y < 42 || y > H - 42;

        const house1 =
            x + radius > 55 &&
            x - radius < 300 &&
            y + radius > 75 &&
            y - radius < 220;

        const house2 =
            x + radius > 660 &&
            x - radius < 905 &&
            y + radius > 75 &&
            y - radius < 220;

        return hitWall || house1 || house2;
    }

    return (
        x < 55 || x > 905 ||
        y < 50 || y > 555
    );
}

function movePlayer(delta) {
    if (gameLocked) return;

    let dx = 0;
    let dy = 0;

    if (keys["ArrowUp"] || keys["w"] || touch.up) dy -= 1;
    if (keys["ArrowDown"] || keys["s"] || touch.down) dy += 1;
    if (keys["ArrowLeft"] || keys["a"] || touch.left) dx -= 1;
    if (keys["ArrowRight"] || keys["d"] || touch.right) dx += 1;

    if (dx === 0 && dy === 0) return;

    const length = Math.hypot(dx, dy);
    dx /= length;
    dy /= length;

    const step = player.speed * delta;

    if (Math.abs(dx) > Math.abs(dy)) {
        player.direction = dx > 0 ? "right" : "left";
    } else {
        player.direction = dy > 0 ? "down" : "up";
    }

    const nextX = player.x + dx * step;
    const nextY = player.y + dy * step;

    if (!collides(nextX, player.y)) {
        player.x = nextX;
    }

    if (!collides(player.x, nextY)) {
        player.y = nextY;
    }

    player.walkTime += delta * 7;
}

function gameLoop(time) {
    const delta = Math.min((time - lastTime) / 1000 || 0, 0.05);
    lastTime = time;

    movePlayer(delta);
    requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", event => {
    keys[event.key] = true;

    if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "]
            .includes(event.key)
    ) {
        event.preventDefault();
    }

    if (event.key === " " || event.key === "Enter") {
        interact();
    }

    if (event.key === "Escape") {
        if (!puzzlePanel.classList.contains("hidden")) {
            closePuzzle();
        } else if (!dialogue.classList.contains("hidden")) {
            closeDialogue();
        }
    }
});

window.addEventListener("keyup", event => {
    keys[event.key] = false;
});

document.querySelectorAll("[data-direction]").forEach(button => {
    const direction = button.dataset.direction;

    button.addEventListener("pointerdown", event => {
        event.preventDefault();
        touch[direction] = true;
    });

    ["pointerup", "pointerleave", "pointercancel"].forEach(type => {
        button.addEventListener(type, () => {
            touch[direction] = false;
        });
    });
});

document.getElementById("interactButton")
    .addEventListener("click", interact);

document.getElementById("submitPassword")
    .addEventListener("click", submitPassword);

passwordInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        submitPassword();
    }
});

document.getElementById("closePuzzle")
    .addEventListener("click", closePuzzle);

document.getElementById("acceptButton")
    .addEventListener("click", showLetter);

document.getElementById("finishButton")
    .addEventListener("click", finishGame);

draw();
requestAnimationFrame(gameLoop);
