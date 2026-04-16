const canvas = document.querySelector('#gameCanvas');
const c = canvas.getContext('2d');

const gameOverScreen = document.querySelector('#game-over-screen');
const gameOverText = document.querySelector('#game-over-text');
const restartButton = document.querySelector('#restart-button');

canvas.width = 1024;
canvas.height = 576;

c.fillRect(0, 0, canvas.width, canvas.height);

const gravity = 0.7;

class Sprite {
    constructor({ position, velocity, color = 'red', offset }) {
        this.position = position;
        this.velocity = velocity;
        this.width = 50;
        this.height = 150;
        this.lastKey;
        this.attackBox = {
            position: {
                x: this.position.x,
                y: this.position.y
            },
            offset,
            width: 100,
            height: 50
        };
        this.color = color;
        this.isAttacking;
        this.attackType = 'punch'; // 新增攻擊類型
        this.health = 100;
    }

    draw() {
        // 計算面向 (面向對手)
        const isFacingRight = this.position.x < (this === player ? enemy.position.x : player.position.x);

        c.strokeStyle = this.color;
        c.lineWidth = 4;
        c.lineCap = 'round';

        const centerX = this.position.x + this.width / 2;
        const topY = this.position.y;

        // 1. 畫頭 (Head)
        c.beginPath();
        c.arc(centerX, topY + 20, 15, 0, Math.PI * 2);
        c.stroke();

        // 2. 畫身體 (Torso)
        c.beginPath();
        c.moveTo(centerX, topY + 35);
        c.lineTo(centerX, topY + 90);
        c.stroke();

        // 3. 畫手 (Arms)
        c.beginPath();
        if (this.isAttacking && this.attackType === 'punch') {
            // 攻擊動作：手向前伸
            const handX = isFacingRight ? centerX + 40 : centerX - 40;
            c.moveTo(centerX, topY + 50);
            c.lineTo(handX, topY + 50);
        } else {
            // 平常動作：手自然下垂
            c.moveTo(centerX, topY + 50);
            c.lineTo(centerX - 15, topY + 75);
            c.moveTo(centerX, topY + 50);
            c.lineTo(centerX + 15, topY + 75);
        }
        c.stroke();

        // 4. 畫腳 (Legs)
        c.beginPath();
        c.moveTo(centerX, topY + 90);
        if (this.isAttacking && this.attackType === 'kick') {
            // 踢腿動作：一條腿向前伸
            const kickLegX = isFacingRight ? centerX + 30 : centerX - 30;
            const kickLegY = topY + 120;
            c.lineTo(kickLegX, kickLegY); // 踢出的腿
            c.moveTo(centerX, topY + 90); // 另一條腿站立
            c.lineTo(isFacingRight ? centerX - 15 : centerX + 15, topY + 140);
        } else {
            // 平常動作：兩條腿自然下垂或根據移動狀態微調
            const legSpread = this.velocity.y !== 0 ? 25 : 15;
            c.lineTo(centerX - legSpread, topY + 140);
            c.moveTo(centerX, topY + 90);
            c.lineTo(centerX + legSpread, topY + 140);
        }
        c.stroke();

        // 繪製攻擊盒 (調試用，平時可註解掉)
        /*
        if (this.isAttacking) {
            c.fillStyle = 'rgba(0, 255, 0, 0.2)';
            c.fillRect(
                this.attackBox.position.x,
                this.attackBox.position.y,
                this.attackBox.width,
                this.attackBox.height
            );
        }
        */
    }

    update() {
        this.draw();
        // 根據攻擊類型和面向調整攻擊盒
        const isFacingRight = this.position.x < (this === player ? enemy.position.x : player.position.x);
        if (this.attackType === 'punch') {
            this.attackBox.width = 100;
            this.attackBox.height = 50;
            this.attackBox.offset.x = isFacingRight ? 0 : -50; // 拳擊盒在身體前方
            this.attackBox.position.x = this.position.x + this.attackBox.offset.x;
            this.attackBox.position.y = this.position.y;
        } else if (this.attackType === 'kick') {
            this.attackBox.width = 80; // 踢擊盒較窄
            this.attackBox.height = 30; // 踢擊盒較扁
            this.attackBox.offset.x = isFacingRight ? 20 : -50; // 踢擊盒在腿部位置
            this.attackBox.position.x = this.position.x + this.attackBox.offset.x;
            this.attackBox.position.y = this.position.y + this.height - this.attackBox.height; // 踢擊盒在底部
        } else { // 預設情況，例如沒有攻擊時
            this.attackBox.position.x = this.position.x + this.attackBox.offset.x;
            this.attackBox.position.y = this.position.y;
        }


        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;

        // 重力邏輯
        if (this.position.y + this.height + this.velocity.y >= canvas.height - 20) {
            this.velocity.y = 0;
            this.position.y = canvas.height - this.height - 20; // 修正位置，防止陷入地板
        } else {
            this.velocity.y += gravity;
        }

        // 左右邊界限制
        if (this.position.x < 0) {
            this.position.x = 0;
        } else if (this.position.x + this.width > canvas.width) {
            this.position.x = canvas.width - this.width;
        }
    }

    attack(type = 'punch') { // 接受攻擊類型參數，預設為 'punch'
        this.isAttacking = true;
        this.attackType = type;
        setTimeout(() => {
            this.isAttacking = false;
            this.attackType = 'punch'; // 攻擊結束後重設為預設類型
        }, 100);
    }
}

class Background {
    draw() {
        // 天藍色天空漸層
        const skyGradient = c.createLinearGradient(0, 0, 0, canvas.height);
        skyGradient.addColorStop(0, '#87CEEB'); // 深天藍
        skyGradient.addColorStop(1, '#E0F6FF'); // 淺天藍
        c.fillStyle = skyGradient;
        c.fillRect(0, 0, canvas.width, canvas.height);

        // 綠色地板
        c.fillStyle = '#4d8a31';
        c.fillRect(0, canvas.height - 20, canvas.width, 20);
        
        // 地板邊界
        c.strokeStyle = '#3e6e27';
        c.lineWidth = 2;
        c.strokeRect(0, canvas.height - 20, canvas.width, 20);
    }
}

const background = new Background();

const player = new Sprite({
    position: { x: 0, y: 0 },
    velocity: { x: 0, y: 0 },
    offset: { x: 0, y: 0 }
});

const enemy = new Sprite({
    position: { x: 974, y: 0 }, // 1024 - 50 (width) = 974
    velocity: { x: 0, y: 0 },
    color: 'blue',
    offset: { x: -50, y: 0 }
});

const keys = {
    a: { pressed: false },
    d: { pressed: false },
    w: { pressed: false },
    ArrowRight: { pressed: false },
    ArrowLeft: { pressed: false }
};

function rectangularCollision({ rectangle1, rectangle2 }) {
    return (
        rectangle1.attackBox.position.x + rectangle1.attackBox.width >= rectangle2.position.x &&
        rectangle1.attackBox.position.x <= rectangle2.position.x + rectangle2.width &&
        rectangle1.attackBox.position.y + rectangle1.attackBox.height >= rectangle2.position.y &&
        rectangle1.attackBox.position.y <= rectangle2.position.y + rectangle2.height
    );
}

function determineWinner({ player, enemy, timerId }) {
    clearTimeout(timerId);
    gameOverScreen.classList.add('show'); // 顯示遊戲結束畫面
    if (player.health === enemy.health) {
        gameOverText.innerHTML = '平局';
    } else if (player.health > enemy.health) {
        gameOverText.innerHTML = '玩家 1 獲勝';
    } else if (player.health < enemy.health) {
        gameOverText.innerHTML = '玩家 2 獲勝';
    }
    // 隱藏原有的結果顯示
    document.querySelector('#display-result').style.display = 'none';
}

let timer = 60;
let timerId;
let gameEnded = false; // 新增遊戲結束標誌

function decreaseTimer() {
    if (timer > 0 && !gameEnded) { // 只有遊戲未結束時才減少計時器
        timerId = setTimeout(decreaseTimer, 1000);
        timer--;
        document.querySelector('#timer').innerHTML = timer;
    }

    if (timer === 0) {
        determineWinner({ player, enemy, timerId });
        gameEnded = true; // 遊戲結束
    }
}

decreaseTimer();

function animate() {
    if (gameEnded) return; // 如果遊戲結束，則停止動畫

    window.requestAnimationFrame(animate);
    background.draw();

    // 先計算移動量，再執行 update
    // 玩家 1 (紅) 移動邏輯
    player.velocity.x = 0;
    if (keys.a.pressed && player.lastKey === 'a') {
        player.velocity.x = -5;
    } else if (keys.d.pressed && player.lastKey === 'd') {
        player.velocity.x = 5;
    }

    // 玩家 2 (藍) 移動邏輯
    enemy.velocity.x = 0;
    if (keys.ArrowLeft.pressed && enemy.lastKey === 'ArrowLeft') {
        enemy.velocity.x = -5;
    } else if (keys.ArrowRight.pressed && enemy.lastKey === 'ArrowRight') {
        enemy.velocity.x = 5;
    }

    player.update();
    enemy.update();

    // 碰撞偵測：Player 攻擊 Enemy
    if (
        rectangularCollision({ rectangle1: player, rectangle2: enemy }) &&
        player.isAttacking
    ) {
        player.isAttacking = false;
        const damage = player.attackType === 'kick' ? 30 : 20; // 踢擊造成 30 傷害，拳擊造成 20 傷害
        enemy.health -= damage;
        document.querySelector('#enemy-health').style.width = enemy.health + '%';
    }

    // 碰撞偵測：Enemy 攻擊 Player
    if (
        rectangularCollision({ rectangle1: enemy, rectangle2: player }) &&
        enemy.isAttacking
    ) {
        enemy.isAttacking = false;
        const damage = enemy.attackType === 'kick' ? 30 : 20; // 踢擊造成 30 傷害，拳擊造成 20 傷害
        player.health -= damage;
        document.querySelector('#player-health').style.width = player.health + '%';
    }

    // 根據血量結束遊戲
    if (enemy.health <= 0 || player.health <= 0) {
        determineWinner({ player, enemy, timerId });
        gameEnded = true; // 遊戲結束
    }
}

animate();

// 重新開始遊戲功能
restartButton.addEventListener('click', () => {
    location.reload(); // 重新載入頁面以重新開始遊戲
});

window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase(); // 轉為小寫處理

    if (gameEnded) return; // 遊戲結束時不處理按鍵

    switch (key) {
        case 'd':
            keys.d.pressed = true;
            player.lastKey = 'd';
            break;
        case 'a':
            keys.a.pressed = true;
            player.lastKey = 'a';
            break;
        case 'w':
            if (player.velocity.y === 0) player.velocity.y = -20; // 只有在地板才能跳
            break;
        case ' ':
            player.attack('punch'); // 預設為拳擊
            break;
        case 'e': // 新增玩家 1 踢擊
            player.attack('kick');
            break;

        // 玩家 2 使用 Arrow Keys (非字母，不需 lowercase 影響)
        case 'arrowright':
            keys.ArrowRight.pressed = true;
            enemy.lastKey = 'ArrowRight';
            break;
        case 'arrowleft':
            keys.ArrowLeft.pressed = true;
            enemy.lastKey = 'ArrowLeft';
            break;
        case 'arrowup':
            if (enemy.velocity.y === 0) enemy.velocity.y = -20;
            break;
        case 'enter':
            enemy.attack('punch'); // 預設為拳擊
            break;
        case 'p': // 新增玩家 2 踢擊
            enemy.attack('kick');
            break;
    }
});

window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    switch (key) {
        case 'd':
            keys.d.pressed = false;
            break;
        case 'a':
            keys.a.pressed = false;
            break;

        case 'arrowright':
            keys.ArrowRight.pressed = false;
            break;
        case 'arrowleft':
            keys.ArrowLeft.pressed = false;
            break;
    }
});
