// 迷宫游戏相关功能（不重复声明全局 gameState）
if (typeof gameState === 'undefined') {
    // 仅在未定义时创建默认的 gameState（通常 index.html 会提供）
    window.gameState = { currentLevel: 1, isRunning: false, mazeWalls: [] };
}
gameState.mazeWalls = gameState.mazeWalls || [];

// 初始化迷宫
function initMaze() {
    const maze = document.querySelector('.maze-grid');
    if (!maze) return;

    maze.innerHTML = '';
    gameState.mazeWalls = [];

    // 创建5x5的迷宫格子
    for (let i = 0; i < 25; i++) {
        const cell = document.createElement('div');
        cell.className = 'maze-cell';
        cell.setAttribute('data-x', i % 5);
        cell.setAttribute('data-y', Math.floor(i / 5));
        maze.appendChild(cell);
    }

    // 设置起点和终点
    updatePlayerPosition(0, 0);
    const endCell = maze.children[24];
    if (endCell) endCell.innerHTML = '🌟';

    // 随机添加一些墙壁
    for (let i = 0; i < 8; i++) {
        let wallIndex;
        do {
            wallIndex = Math.floor(Math.random() * 25);
        } while (wallIndex === 0 || wallIndex === 24 || maze.children[wallIndex].innerHTML !== '');
        if (maze.children[wallIndex]) {
            maze.children[wallIndex].innerHTML = '🌲';
            gameState.mazeWalls.push({ x: wallIndex % 5, y: Math.floor(wallIndex / 5) });
        }
    }
}

// 更新玩家位置（返回是否移动成功）
function updatePlayerPosition(x, y) {
    const maze = document.querySelector('.maze-grid');
    if (!maze) return false;

    // 检查是否撞墙
    if (gameState.mazeWalls.some(wall => wall.x === x && wall.y === y)) {
        return false;
    }

    // 清除旧位置
    Array.from(maze.children).forEach(cell => {
        if (cell.innerHTML === '🧙‍♂️') cell.innerHTML = '';
    });

    // 设置新位置
    const newCell = Array.from(maze.children).find(
        cell => parseInt(cell.getAttribute('data-x')) === x && parseInt(cell.getAttribute('data-y')) === y
    );

    if (newCell && newCell.innerHTML !== '🌟' && newCell.innerHTML !== '🌲') {
        newCell.innerHTML = '🧙‍♂️';
        return true;
    }
    return false;
}

// 移动玩家（通过方向按钮或脚本）
function movePlayer(direction) {
    const maze = document.querySelector('.maze-grid');
    if (!maze) return;

    // 找到当前玩家位置
    const playerCell = Array.from(maze.children).find(cell => cell.innerHTML === '🧙‍♂️');
    let x = 0, y = 0;
    if (playerCell) {
        x = parseInt(playerCell.getAttribute('data-x'));
        y = parseInt(playerCell.getAttribute('data-y'));
    }

    let nx = x, ny = y;
    if (direction === '前') ny = Math.max(0, y - 1);
    if (direction === '左') nx = Math.max(0, x - 1);
    if (direction === '右') nx = Math.min(4, x + 1);

    // 尝试移动并在存在输入框时填充（用于与模拟器交互）
    const moved = updatePlayerPosition(nx, ny);
    const out = document.querySelector('#output2');
    if (out) {
        // 如果页面中存在模拟器的 input，则也触发其确认按钮
        const input = out.querySelector('input');
        const okBtn = out.querySelector('button');
        if (input && okBtn) {
            input.value = direction;
            okBtn.click();
        } else {
            out.textContent += '你移动了：' + direction + '\n';
        }
    }

    // 如果到达终点，给出提示
    const endCell = maze.children[24];
    if (endCell && endCell.innerHTML === '🧙‍♂️') {
        if (out) out.textContent += '恭喜，你到达了终点！\n';
    }
    return moved;
}
