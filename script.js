    (function() {
        // ---------- O'YIN KONFIGURATSIYASI ----------
        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        const scoreSpan = document.getElementById('scoreValue');
        const gameStatusSpan = document.getElementById('gameStatusText');
        const speedLevelSpan = document.getElementById('speedLevel');

        // O'lchamlar: 20x20 grid, har bir katak 25px (500/20)
        const GRID_SIZE = 20;        // 20x20 katak
        const CELL_SIZE = canvas.width / GRID_SIZE; // 25px

        // Boshlang'ich tezlik parametrlari
        const BASE_SPEED = 140;       // boshlang'ich tezlik ms (sekinroq, qulay)
        const MIN_SPEED = 55;         // minimal chegara (juda tez bo'lib ketmasligi uchun)
        const SPEED_FACTOR = 5.5;     // har bir olmada qancha ms kamayishi (tezlashish kuchi)
        
        let snake = [
            [10, 10],
            [9, 10],
            [8, 10],
            [7, 10]
        ];
        let food = { x: 15, y: 10 };
        let direction = 'RIGHT';
        let nextDirection = 'RIGHT';
        let score = 0;
        let gameLoop = null;
        let gameActive = true;
        let currentSpeed = BASE_SPEED;

        // ---------- YORDAMCHI FUNKSIYALAR ----------
        function updateScoreUI() {
            scoreSpan.innerText = score;
            updateSpeedUI();
        }

        function updateSpeedUI() {
            // Tezlik foizini hisoblash (asosiy tezlikka nisbatan)
            // Qancha tezlashganini ko'rsatish: (BASE_SPEED / currentSpeed) * 100
            let speedPercent = Math.floor((BASE_SPEED / currentSpeed) * 100);
            speedPercent = Math.min(300, speedPercent); // maks 300% ko'rinish
            speedLevelSpan.innerText = speedPercent;
        }

        // Tezlikni yangilash (har bir olmada chaqiriladi)
        function updateGameSpeed() {
            // Har bir olma uchun tezlikni oshirish (interval kamayadi)
            // currentSpeed = BASE_SPEED - (score * SPEED_FACTOR)
            let newSpeed = BASE_SPEED - (score * SPEED_FACTOR);
            
            // Chegaralash
            if (newSpeed < MIN_SPEED) {
                newSpeed = MIN_SPEED;
            }
            
            // Agar tezlik o'zgargan bo'lsa, intervalni qayta o'rnatamiz
            if (newSpeed !== currentSpeed && gameActive) {
                currentSpeed = newSpeed;
                if (gameLoop) {
                    clearInterval(gameLoop);
                    gameLoop = setInterval(() => {
                        moveSnake();
                    }, currentSpeed);
                }
                updateSpeedUI();
            }
        }

        // Tasodifiy oziq-ovqat hosil qilish
        function generateRandomFood() {
            const maxAttempts = 3000;
            for (let attempt = 0; attempt < maxAttempts; attempt++) {
                const randX = Math.floor(Math.random() * GRID_SIZE);
                const randY = Math.floor(Math.random() * GRID_SIZE);
                if (!isCellOccupiedBySnake(randX, randY)) {
                    food = { x: randX, y: randY };
                    return true;
                }
            }
            // Agar bo'sh joy topilmasa, g'alaba
            if (isFullGrid()) {
                gameWin();
            }
            return false;
        }

        function isCellOccupiedBySnake(x, y) {
            return snake.some(segment => segment[0] === x && segment[1] === y);
        }

        function isFullGrid() {
            return snake.length === GRID_SIZE * GRID_SIZE;
        }

        function gameWin() {
            if (!gameActive) return;
            gameActive = false;
            if (gameLoop) clearInterval(gameLoop);
            gameLoop = null;
            gameStatusSpan.innerText = "🏆 SIZ YUTDINGIZ! 🏆";
            gameStatusSpan.style.color = "#ffd966";
            drawBoard();
        }

        function gameOver() {
            if (!gameActive) return;
            gameActive = false;
            if (gameLoop) clearInterval(gameLoop);
            gameLoop = null;
            gameStatusSpan.innerText = "💀 O'YIN TUGADI 💀";
            gameStatusSpan.style.color = "#fca5a5";
            drawBoard();
        }

        // Asosiy harakat mantig'i
        function moveSnake() {
            if (!gameActive) return false;

            // Yo'nalishni yangilash
            const newDir = nextDirection;
            if (
                !((direction === 'RIGHT' && newDir === 'LEFT') ||
                  (direction === 'LEFT' && newDir === 'RIGHT') ||
                  (direction === 'UP' && newDir === 'DOWN') ||
                  (direction === 'DOWN' && newDir === 'UP'))
            ) {
                direction = newDir;
            }

            const head = snake[0];
            let newHead = [...head];

            switch (direction) {
                case 'RIGHT': newHead[0] += 1; break;
                case 'LEFT':  newHead[0] -= 1; break;
                case 'UP':    newHead[1] -= 1; break;
                case 'DOWN':  newHead[1] += 1; break;
                default: break;
            }

            const willEat = (newHead[0] === food.x && newHead[1] === food.y);

            if (willEat) {
                // Ovqat yeyildi
                snake.unshift([newHead[0], newHead[1]]);
                score++;
                updateScoreUI();
                
                // HAR BIR OLMA BILAN TEZLASHUV!!!
                updateGameSpeed();
                
                // Yangi ovqat hosil qilish
                const success = generateRandomFood();
                if (!success) {
                    if (isFullGrid()) {
                        gameWin();
                    } else {
                        // Xavfsizlik: qo'lda ovqat joylashtirish
                        for (let y = 0; y < GRID_SIZE; y++) {
                            let placed = false;
                            for (let x = 0; x < GRID_SIZE; x++) {
                                if (!isCellOccupiedBySnake(x, y)) {
                                    food = { x, y };
                                    placed = true;
                                    break;
                                }
                            }
                            if (placed) break;
                        }
                    }
                }
            } else {
                // Oddiy harakat
                snake.unshift([newHead[0], newHead[1]]);
                snake.pop();
            }

            // To'qnashuv tekshiruvi
            const headCollision = snake[0];
            if (headCollision[0] < 0 || headCollision[0] >= GRID_SIZE || 
                headCollision[1] < 0 || headCollision[1] >= GRID_SIZE) {
                gameOver();
                return false;
            }
            
            for (let i = 1; i < snake.length; i++) {
                if (snake[i][0] === headCollision[0] && snake[i][1] === headCollision[1]) {
                    gameOver();
                    return false;
                }
            }

            if (isFullGrid()) {
                gameWin();
                return false;
            }

            drawBoard();
            return true;
        }

        // ---------- GRAFIK CHIZISH ----------
        function drawBoard() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Grid chiziqlari
            ctx.strokeStyle = '#3d5e2b';
            ctx.lineWidth = 0.5;
            for (let i = 0; i <= GRID_SIZE; i++) {
                ctx.beginPath();
                ctx.moveTo(i * CELL_SIZE, 0);
                ctx.lineTo(i * CELL_SIZE, canvas.height);
                ctx.stroke();
                ctx.moveTo(0, i * CELL_SIZE);
                ctx.lineTo(canvas.width, i * CELL_SIZE);
                ctx.stroke();
            }

            // Ilonni chizish
            for (let i = 0; i < snake.length; i++) {
                const [x, y] = snake[i];
                const posX = x * CELL_SIZE;
                const posY = y * CELL_SIZE;
                const gradient = ctx.createLinearGradient(posX, posY, posX + CELL_SIZE, posY + CELL_SIZE);
                if (i === 0) {
                    gradient.addColorStop(0, '#68b84c');
                    gradient.addColorStop(1, '#3f8a2c');
                } else {
                    gradient.addColorStop(0, '#4cae3c');
                    gradient.addColorStop(1, '#2e7d20');
                }
                ctx.fillStyle = gradient;
                ctx.fillRect(posX + 1, posY + 1, CELL_SIZE - 2, CELL_SIZE - 2);
                
                // Boshga ko'zlar
                if (i === 0) {
                    ctx.fillStyle = '#FFFFFF';
                    const eyeOff = CELL_SIZE * 0.25;
                    const eyeSize = CELL_SIZE * 0.2;
                    if (direction === 'RIGHT') {
                        ctx.fillRect(posX + CELL_SIZE - eyeOff - 2, posY + eyeOff, eyeSize, eyeSize);
                        ctx.fillRect(posX + CELL_SIZE - eyeOff - 2, posY + CELL_SIZE - eyeOff - eyeSize, eyeSize, eyeSize);
                    } else if (direction === 'LEFT') {
                        ctx.fillRect(posX + 2, posY + eyeOff, eyeSize, eyeSize);
                        ctx.fillRect(posX + 2, posY + CELL_SIZE - eyeOff - eyeSize, eyeSize, eyeSize);
                    } else if (direction === 'UP') {
                        ctx.fillRect(posX + eyeOff, posY + 2, eyeSize, eyeSize);
                        ctx.fillRect(posX + CELL_SIZE - eyeOff - eyeSize, posY + 2, eyeSize, eyeSize);
                    } else {
                        ctx.fillRect(posX + eyeOff, posY + CELL_SIZE - eyeOff - 2, eyeSize, eyeSize);
                        ctx.fillRect(posX + CELL_SIZE - eyeOff - eyeSize, posY + CELL_SIZE - eyeOff - 2, eyeSize, eyeSize);
                    }
                    
                    ctx.fillStyle = '#1c2c0e';
                    if (direction === 'RIGHT') {
                        ctx.fillRect(posX + CELL_SIZE - eyeOff, posY + eyeOff + 2, eyeSize-2, eyeSize-2);
                        ctx.fillRect(posX + CELL_SIZE - eyeOff, posY + CELL_SIZE - eyeOff - eyeSize + 2, eyeSize-2, eyeSize-2);
                    } else if (direction === 'LEFT') {
                        ctx.fillRect(posX + 4, posY + eyeOff + 2, eyeSize-2, eyeSize-2);
                        ctx.fillRect(posX + 4, posY + CELL_SIZE - eyeOff - eyeSize + 2, eyeSize-2, eyeSize-2);
                    } else if (direction === 'UP') {
                        ctx.fillRect(posX + eyeOff + 2, posY + 4, eyeSize-2, eyeSize-2);
                        ctx.fillRect(posX + CELL_SIZE - eyeOff - eyeSize + 2, posY + 4, eyeSize-2, eyeSize-2);
                    } else {
                        ctx.fillRect(posX + eyeOff + 2, posY + CELL_SIZE - eyeOff, eyeSize-2, eyeSize-2);
                        ctx.fillRect(posX + CELL_SIZE - eyeOff - eyeSize + 2, posY + CELL_SIZE - eyeOff, eyeSize-2, eyeSize-2);
                    }
                }
            }

            // Oziq-ovqat (olma)
            const fx = food.x * CELL_SIZE;
            const fy = food.y * CELL_SIZE;
            ctx.shadowBlur = 5;
            ctx.shadowColor = "#c97e2c";
            ctx.fillStyle = '#e34234';
            ctx.beginPath();
            ctx.ellipse(fx + CELL_SIZE/2, fy + CELL_SIZE/2, CELL_SIZE*0.35, CELL_SIZE*0.4, 0, 0, Math.PI*2);
            ctx.fill();
            ctx.fillStyle = '#6b3e1a';
            ctx.beginPath();
            ctx.moveTo(fx + CELL_SIZE*0.7, fy + CELL_SIZE*0.2);
            ctx.lineTo(fx + CELL_SIZE*0.85, fy + CELL_SIZE*0.05);
            ctx.lineTo(fx + CELL_SIZE*0.6, fy + CELL_SIZE*0.1);
            ctx.fill();
            ctx.fillStyle = '#ffd966';
            ctx.beginPath();
            ctx.ellipse(fx + CELL_SIZE*0.4, fy + CELL_SIZE*0.3, 3, 2, 0, 0, Math.PI*2);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#5c9c2e';
            ctx.beginPath();
            ctx.moveTo(fx + CELL_SIZE*0.75, fy + CELL_SIZE*0.15);
            ctx.lineTo(fx + CELL_SIZE*0.9, fy + CELL_SIZE*0.0);
            ctx.lineTo(fx + CELL_SIZE*0.65, fy + CELL_SIZE*0.05);
            ctx.fill();
            
            // Tezlik effekti - agar juda tez bo'lsa, qizil chiziq
            if (currentSpeed < 80) {
                ctx.strokeStyle = '#ff6666';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(canvas.width, 0);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(0, canvas.height);
                ctx.lineTo(canvas.width, canvas.height);
                ctx.stroke();
            }
        }

        // ---------- O'YINNI QAYTA ISHGA TUSHIRISH ----------
        function resetGame() {
            if (gameLoop) {
                clearInterval(gameLoop);
                gameLoop = null;
            }
            
            // Dastlabki holat
            snake = [
                [10, 10],
                [9, 10],
                [8, 10],
                [7, 10]
            ];
            direction = 'RIGHT';
            nextDirection = 'RIGHT';
            score = 0;
            gameActive = true;
            currentSpeed = BASE_SPEED;
            
            updateScoreUI();
            updateSpeedUI();
            gameStatusSpan.innerText = "▶️ O'YIN JARAYONDA";
            gameStatusSpan.style.color = "#ffecb3";
            
            // Ovqatni ilondan tashqarida joylashtirish
            do {
                food = {
                    x: Math.floor(Math.random() * GRID_SIZE),
                    y: Math.floor(Math.random() * GRID_SIZE)
                };
            } while (isCellOccupiedBySnake(food.x, food.y));
            
            drawBoard();
            
            // Intervalni yangi tezlik bilan boshlash
            gameLoop = setInterval(() => {
                moveSnake();
            }, currentSpeed);
        }

        // ---------- YO'NALISHNI O'ZGARTIRISH ----------
        function changeDirection(newDir) {
            if (!gameActive) return;
            if (
                (direction === 'RIGHT' && newDir === 'LEFT') ||
                (direction === 'LEFT' && newDir === 'RIGHT') ||
                (direction === 'UP' && newDir === 'DOWN') ||
                (direction === 'DOWN' && newDir === 'UP')
            ) {
                return;
            }
            nextDirection = newDir;
        }

        function handleKeydown(e) {
            const key = e.key;
            if (key === 'ArrowUp') {
                e.preventDefault();
                changeDirection('UP');
            } else if (key === 'ArrowDown') {
                e.preventDefault();
                changeDirection('DOWN');
            } else if (key === 'ArrowLeft') {
                e.preventDefault();
                changeDirection('LEFT');
            } else if (key === 'ArrowRight') {
                e.preventDefault();
                changeDirection('RIGHT');
            } else if (key === ' ' || key === 'Space' || key === 'Enter') {
                if (!gameActive) {
                    e.preventDefault();
                    resetGame();
                }
            }
        }

        function setupMobileButtons() {
            const btns = document.querySelectorAll('.arrow-btn');
            btns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    const dir = btn.getAttribute('data-dir');
                    if (dir === 'UP') changeDirection('UP');
                    else if (dir === 'LEFT') changeDirection('LEFT');
                    else if (dir === 'DOWN') changeDirection('DOWN');
                    else if (dir === 'RIGHT') changeDirection('RIGHT');
                });
            });
        }

        function setupRestart() {
            const restartBtn = document.getElementById('restartButton');
            restartBtn.addEventListener('click', () => {
                resetGame();
            });
        }

        function preventTouchScroll() {
            canvas.addEventListener('touchstart', (e) => {
                e.preventDefault();
            });
            document.querySelectorAll('button').forEach(btn => {
                btn.addEventListener('touchstart', (e) => {
                    e.preventDefault();
                });
            });
        }

        // ---------- BOSHLASH ----------
        function init() {
            do {
                food = {
                    x: Math.floor(Math.random() * GRID_SIZE),
                    y: Math.floor(Math.random() * GRID_SIZE)
                };
            } while (isCellOccupiedBySnake(food.x, food.y));
            
            drawBoard();
            gameActive = true;
            currentSpeed = BASE_SPEED;
            updateSpeedUI();
            
            if (gameLoop) clearInterval(gameLoop);
            gameLoop = setInterval(() => {
                moveSnake();
            }, currentSpeed);
            
            setupMobileButtons();
            setupRestart();
            window.addEventListener('keydown', handleKeydown);
            preventTouchScroll();
        }

        init();
    })();