class PythonSimulator {
    constructor() {
        this.variables = {};
        this.output = '';
    }

    translate(pythonCode) {
        let jsCode = [];
        let lines = pythonCode.split('\n');
        let inBlock = false;

        for (let line of lines) {
            let trimmedLine = line.trim();
            if (trimmedLine === '' || trimmedLine.startsWith('#')) {
                continue;  // Skip empty lines and comments
            }

            // 计算缩进级别
            let indent = line.search(/\S/);
            if (indent === -1) continue;  // 跳过空行

            // 处理缩进变化
            if (indent < this.indentLevel) {
                jsCode.push('}');
                this.indentLevel = indent;
            }

            // 转换 Python 语法到 JavaScript
            let jsLine = this.convertLine(trimmedLine);
            jsCode.push('  '.repeat(this.indentLevel) + jsLine);

            // 更新缩进级别
            if (trimmedLine.endsWith(':')) {
                this.indentLevel = indent + 4;
            }
        }

        // 关闭所有打开的块
        while (this.indentLevel > 0) {
            jsCode.push('}');
            this.indentLevel -= 4;
        }

        return jsCode.join('\n');
    }

    convertLine(line) {
        // 处理 print 语句
        if (line.startsWith('print(')) {
            return line.replace('print(', 'await this.print(');
        }

        // 处理 input 语句
        if (line.includes('input(')) {
            return line.replace('input(', 'await this.input(');
        }

        // 处理 while 循环
        if (line.startsWith('while ')) {
            return line.replace(/while (.+):/, 'while ($1) {');
        }

        // 处理 if 语句
        if (line.startsWith('if ')) {
            return line.replace(/if (.+):/, 'if ($1) {');
        }

        // 处理 else 语句
        if (line === 'else:') {
            return '} else {';
        }

        // 处理变量赋值
        if (line.includes('=') && !line.includes('==')) {
            let parts = line.split('=').map(p => p.trim());
            return `this.variables['${parts[0]}'] = ${parts[1]};`;
        }

        // 处理变量引用
        line = line.replace(/\b([a-zA-Z_][a-zA-Z0-9_]*)\b(?!\s*=)/g, (match) => {
            if (['if', 'while', 'else', 'for', 'return'].includes(match)) {
                return match;
            }
            return `this.variables['${match}']`;
        });

        return line + (line.endsWith('{') ? '' : ';');
    }
}

window.PythonSimulator = class PythonSimulator {
    constructor() {
        this.variables = {};
        this.output = '';
        this.translator = new PythonToJavaScriptTranslator();
        console.log('PythonSimulator 已初始化');
    }

    async print(...args) {
        const text = args.map(arg => String(arg)).join(' ');
        this.output += text + '\n';
        this.updateOutput();
    }

    async input(prompt = '') {
        return new Promise((resolve) => {
            this.print(prompt);
            
            const inputDiv = document.createElement('div');
            inputDiv.className = 'input-area';
            
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'input-field';
            
            const button = document.createElement('button');
            button.textContent = '确定';
            button.className = 'input-button';
            
            const handleInput = () => {
                const value = input.value;
                this.print('> ' + value);
                inputDiv.remove();
                resolve(value);
            };

            button.onclick = handleInput;
            input.onkeypress = (e) => {
                if (e.key === 'Enter') {
                    handleInput();
                }
            };

            inputDiv.appendChild(input);
            inputDiv.appendChild(button);

            const outputEl = document.querySelector(`#output${gameState.currentLevel}`);
            outputEl.appendChild(inputDiv);
            input.focus();
        });
    }

    updateOutput() {
        const outputEl = document.querySelector(`#output${gameState.currentLevel}`);
        if (outputEl) {
            outputEl.innerHTML = this.output;
            outputEl.scrollTop = outputEl.scrollHeight;
        }
    }

    async runCode(pythonCode) {
        this.output = '';
        this.variables = {};
        
        try {
            console.log('Python code:', pythonCode);  // Debug log
            const jsCode = this.translator.translate(pythonCode);
            console.log('Translated JS code:', jsCode);  // Debug log

            const fullCode = `
                async () => {
                    try {
                        ${jsCode}
                    } catch (e) {
                        await this.print('错误：' + e.message);
                        console.error(e);
                    }
                }
            `;

            const executeFunction = eval(fullCode);
            await executeFunction.call(this);

            // 根据关卡更新游戏状态
            this.updateGameState();
        } catch (error) {
            this.print('代码执行错误：' + error.message);
            console.error('Execution error:', error);
        }
    }

    updateGameState() {
        switch(gameState.currentLevel) {
            case 1:
                this.updateBeansVisual();
                break;
            case 2:
                this.updateForestVisual();
                break;
            case 3:
                this.updateTrapVisual();
                break;
        }
    }

    updateBeansVisual() {
        const container = document.querySelector('#beans-container');
        if (!container) return;

        const beanCount = this.variables['bean_count'] || 5;
        container.innerHTML = '';
        
        for (let i = 0; i < beanCount; i++) {
            const bean = document.createElement('div');
            bean.className = 'bean';
            container.appendChild(bean);
        }
    }

    updateForestVisual() {
        const grid = document.querySelector('.forest-grid');
        if (!grid) return;

        // 获取当前位置
        const position = this.variables['position'] || 0;
        const cells = grid.children;

        // 更新所有单元格的状态
        Array.from(cells).forEach((cell, index) => {
            cell.classList.remove('current');
            if (index < position) {
                cell.classList.add('visited');
            }
        });

        // 标记当前位置
        if (cells[position]) {
            cells[position].classList.add('current');
        }

        // 检查是否到达终点
        if (position === 24) {
            this.variables['found_exit'] = true;
            this.print('🎉 恭喜！你成功到达终点！');
        }
    }

    updateTrapVisual() {
        const container = document.querySelector('#trap-container');
        if (!container) return;

        const number = this.variables['number'] || 1;
        container.innerHTML = `<div class="trap-status">当前数字：${number}</div>`;
    }
}