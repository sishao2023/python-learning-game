// 游戏状态管理
let gameState = {
    currentLevel: 1,
    beans: 5,
    foundExit: false,
    steps: 0,
    isRunning: false
};

const simulator = new PythonSimulator();

const simulator = new PythonSimulator();

// Python 代码模拟器
class PythonSimulator {
    constructor() {
        this.output = '';
        this.variables = {};
        this.inputQueue = [];
    }

    print(...args) {
        this.output += args.join(' ') + '\n';
        this.updateOutput();
    }

    input(prompt) {
        return new Promise((resolve) => {
            this.print(prompt);
            const inputDiv = document.createElement('div');
            inputDiv.className = 'input-area';
            
            const input = document.createElement('input');
            input.type = 'text';
            
            const button = document.createElement('button');
            button.textContent = '确定';
            button.onclick = () => {
                const value = input.value;
                this.print('> ' + value);
                inputDiv.remove();
                resolve(value);
            };

            inputDiv.appendChild(input);
            inputDiv.appendChild(button);
            document.querySelector(`#output${gameState.currentLevel}`).appendChild(inputDiv);
            input.focus();
        });
    }

    updateOutput() {
        const outputElement = document.querySelector(`#output${gameState.currentLevel}`);
        if (outputElement) {
            outputElement.innerHTML = this.output;
            outputElement.scrollTop = outputElement.scrollHeight;
        }
    }

    async runCode(code) {
        this.output = '';
        this.variables = {};
        
        try {
            // 替换 Python 语法为 JavaScript
            code = code.replace(/print\((.*?)\)/g, 'this.print($1)');
            code = code.replace(/input\((.*?)\)/g, 'await this.input($1)');
            
            // 创建异步函数并执行
            const asyncFunction = new Function('return async function() {\n' + code + '\n}')();
            await asyncFunction.call(this);
            
        } catch (error) {
            this.print('错误：' + error.message);
        }
    }
}

// 关卡管理
function startLevel(level) {
    // 隐藏所有关卡内容
    document.querySelectorAll('.level-content').forEach(content => {
        content.classList.add('hidden');
    });
    
    // 显示选中的关卡
    const levelContent = document.querySelector(`#level${level}-content`);
    if (levelContent) {
        levelContent.classList.remove('hidden');
    }
    
    gameState.currentLevel = level;
    
    // 初始化关卡
    switch(level) {
        case 1:
            initBeansLevel();
            break;
        case 2:
            initForestLevel();
            break;
        case 3:
            initTrapLevel();
            break;
    }
}

// 第一关：吃豆子
function initBeansLevel() {
    gameState.beans = 5;
    const container = document.querySelector('#beans-container');
    container.innerHTML = '';
    
    for (let i = 0; i < gameState.beans; i++) {
        const bean = document.createElement('div');
        bean.className = 'bean';
        container.appendChild(bean);
    }
}

// 第二关：魔法森林
function initForestLevel() {
    gameState.foundExit = false;
    gameState.steps = 0;
    
    const grid = document.querySelector('.forest-grid');
    grid.innerHTML = '';
    
    // 创建5x5的森林格子
    for (let i = 0; i < 25; i++) {
        const cell = document.createElement('div');
        cell.className = 'forest-cell';
        cell.style.width = '50px';
        cell.style.height = '50px';
        cell.style.background = '#2ecc71';
        cell.style.position = 'relative';
        cell.style.transition = 'background-color 0.3s';
        
        // 随机添加一些树木装饰
        if (Math.random() < 0.3 && i !== 0 && i !== 24) {
            const tree = document.createElement('div');
            tree.innerHTML = '🌲';
            tree.style.position = 'absolute';
            tree.style.top = '50%';
            tree.style.left = '50%';
            tree.style.transform = 'translate(-50%, -50%)';
            cell.appendChild(tree);
        }
        
        grid.appendChild(cell);
    }
    
    // 放置玩家和终点标记
    const startCell = grid.children[0];
    const endCell = grid.children[24];
    
    startCell.innerHTML = '🚶';
    endCell.innerHTML = '🏁';
    
    // 更新玩家位置变量
    gameState.playerPosition = 0;
}

// 第三关：无限循环陷阱
function initTrapLevel() {
    const container = document.querySelector('#trap-container');
    container.innerHTML = '<div class="trap-warning">⚠️ 小心无限循环！</div>';
}

// 运行代码
async function runCode(level) {
    if (gameState.isRunning) {
        console.log('代码正在运行中，请等待...');
        return;
    }

    const codeElement = document.querySelector(`#code${level}`);
    if (!codeElement) {
        console.error(`找不到关卡 ${level} 的代码编辑器`);
        return;
    }
    
    const outputElement = document.querySelector(`#output${level}`);
    if (outputElement) {
        outputElement.innerHTML = '';  // 清空之前的输出
    }

    try {
        gameState.isRunning = true;
        const code = codeElement.value;
        await simulator.runCode(code);
    } catch (error) {
        console.error('运行错误:', error);
        simulator.print('运行错误: ' + error.message);
    } finally {
        gameState.isRunning = false;
    }
}

// 初始化游戏
window.onload = function() {
    startLevel(1);  // 默认从第一关开始
};