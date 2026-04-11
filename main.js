// 1. Настройка меню (Тулбокса)
const toolboxConfig = {
  "kind": "categoryToolbox",
  "contents": [
    {
      "kind": "category",
      "name": "Переменные",
      "colour": "#F6C143", // Желтый
      "custom": "VARIABLE"
    },
    {
      "kind": "category",
      "name": "Математика",
      "colour": "#E74C3C", // Красный
      "contents": [
        { "kind": "block", "type": "math_number" },
        { "kind": "block", "type": "math_arithmetic" }
      ]
    },
    {
      "kind": "category",
      "name": "Логика",
      "colour": "#68C77E", // Зеленый
      "contents": [
        { "kind": "block", "type": "controls_if" },
        { "kind": "block", "type": "logic_compare" }
      ]
    },
    {
      "kind": "category",
      "name": "Циклы",
      "colour": "#C785D6", // Фиолетовый
      "contents": [
        { "kind": "block", "type": "controls_repeat_ext" }
      ]
    },
    {
      "kind": "category",
      "name": "Текст / Вывод",
      "colour": "#5A9CE2", // Синий
      "contents": [
        { "kind": "block", "type": "text" },
        { "kind": "block", "type": "text_print" }
      ]
    }
  ]
};

// ==========================================
// 2. ГЕНЕРАТОР PYTHON КОДА
// ==========================================
const pyGen = new Blockly.Generator('Python');
pyGen.ORDER_ATOMIC = 0;
pyGen.ORDER_NONE = 99;
pyGen.INDENT = '    '; // Используем 4 пробела для отступов Python

// === ГЛАВНОЕ ИСПРАВЛЕНИЕ: Функция склеивания блоков ===
// Эта функция заставляет генератор идти по цепочке вниз и переводить все прикрепленные блоки
pyGen.scrub_ = function(block, code, opt_thisOnly) {
    const nextBlock = block.nextConnection && block.nextConnection.targetBlock();
    let nextCode = '';
    if (nextBlock && !opt_thisOnly) {
        nextCode = this.blockToCode(nextBlock);
    }
    return code + nextCode;
};

// Правила для Текста и Вывода
pyGen.forBlock['text'] = function(block) { 
    return ['"' + block.getFieldValue('TEXT') + '"', pyGen.ORDER_ATOMIC]; 
};
pyGen.forBlock['text_print'] = function(block, generator) {
    const msg = generator.valueToCode(block, 'TEXT', pyGen.ORDER_NONE) || '""';
    return `print(${msg})\n`;
};

// Правила для Математики
pyGen.forBlock['math_number'] = function(block) {
    return [String(block.getFieldValue('NUM')), pyGen.ORDER_ATOMIC];
};
pyGen.forBlock['math_arithmetic'] = function(block, generator) {
    const op = block.getFieldValue('OP');
    const map = { 'ADD': '+', 'MINUS': '-', 'MULTIPLY': '*', 'DIVIDE': '/' };
    const val1 = generator.valueToCode(block, 'A', pyGen.ORDER_NONE) || '0';
    const val2 = generator.valueToCode(block, 'B', pyGen.ORDER_NONE) || '0';
    return [`${val1} ${map[op]} ${val2}`, pyGen.ORDER_ATOMIC];
};

// Правила для Переменных
pyGen.forBlock['variables_set'] = function(block, generator) {
    const varName = Blockly.Variables.getVariable(workspace, block.getFieldValue('VAR')).name;
    const value = generator.valueToCode(block, 'VALUE', pyGen.ORDER_NONE) || '0';
    return `${varName} = ${value}\n`;
};
pyGen.forBlock['variables_get'] = function(block) {
    const varName = Blockly.Variables.getVariable(workspace, block.getFieldValue('VAR')).name;
    return [varName, pyGen.ORDER_ATOMIC];
};

// Правила для Логики
pyGen.forBlock['controls_if'] = function(block, generator) {
    let n = 0;
    let code = '';
    do {
        const conditionCode = generator.valueToCode(block, 'IF' + n, pyGen.ORDER_NONE) || 'False';
        let branchCode = generator.statementToCode(block, 'DO' + n) || pyGen.INDENT + 'pass\n';
        code += (n === 0 ? 'if ' : 'elif ') + conditionCode + ':\n' + branchCode;
        n++;
    } while (block.getInput('IF' + n));

    if (block.getInput('ELSE')) {
        let branchCode = generator.statementToCode(block, 'ELSE') || pyGen.INDENT + 'pass\n';
        code += 'else:\n' + branchCode;
    }
    return code;
};

pyGen.forBlock['logic_compare'] = function(block, generator) {
    const opMap = { 'EQ': '==', 'NEQ': '!=', 'LT': '<', 'LTE': '<=', 'GT': '>', 'GTE': '>=' };
    const op = opMap[block.getFieldValue('OP')];
    const val1 = generator.valueToCode(block, 'A', pyGen.ORDER_NONE) || '0';
    const val2 = generator.valueToCode(block, 'B', pyGen.ORDER_NONE) || '0';
    return [`${val1} ${op} ${val2}`, pyGen.ORDER_ATOMIC];
};

// Правила для Циклов
pyGen.forBlock['controls_repeat_ext'] = function(block, generator) {
    const repeats = generator.valueToCode(block, 'TIMES', pyGen.ORDER_NONE) || '10'; // Заглушка, если число не прикреплено
    const branch = generator.statementToCode(block, 'DO') || pyGen.INDENT + 'pass\n';
    return `for i in range(${repeats}):\n${branch}`;
};


// ==========================================
// 3. ИНИЦИАЛИЗАЦИЯ И СЛУШАТЕЛИ
// ==========================================
let workspace;

document.addEventListener("DOMContentLoaded", function () {
    // Внедряем Blockly
    workspace = Blockly.inject('blocklyDiv', {
        toolbox: toolboxConfig,
        scrollbars: true,
        trashcan: true,
        theme: Blockly.Themes.Modern
    });

    // Обновление кода при любых изменениях
    workspace.addChangeListener(function(event) {
        // Фильтруем события, чтобы реагировать только на те, что меняют логику
        if (event.type == Blockly.Events.BLOCK_MOVE || 
            event.type == Blockly.Events.BLOCK_CHANGE || 
            event.type == Blockly.Events.BLOCK_DELETE ||
            event.type == Blockly.Events.VAR_CREATE ||
            event.type == Blockly.Events.VAR_RENAME) {
            
            const codeArea = document.getElementById('codeArea');
            if (workspace.getAllBlocks(false).length > 0) {
                codeArea.innerText = pyGen.workspaceToCode(workspace);
            } else {
                codeArea.innerText = "# Перетащите блоки на рабочую область слева,\n# чтобы увидеть изменения здесь...";
            }
        }
    });

    // Логика Терминала и Skulpt
    const runBtn = document.getElementById('runBtn');
    const consoleWindow = document.getElementById('consoleWindow');
    const consoleOutput = document.getElementById('consoleOutput');
    const closeConsole = document.getElementById('closeConsole');

    closeConsole.addEventListener('click', () => consoleWindow.classList.remove('visible'));

    function outf(text) { consoleOutput.innerText += text; }
    function builtinRead(x) {
        if (Sk.builtinFiles === undefined || Sk.builtinFiles["files"][x] === undefined) throw "File not found: '" + x + "'";
        return Sk.builtinFiles["files"][x];
    }

    runBtn.addEventListener('click', () => {
        const code = pyGen.workspaceToCode(workspace);
        if (!code || code.trim() === "") {
            alert("Сначала соберите логику из блоков!");
            return;
        }

        consoleOutput.innerText = ">>> Запуск...\n\n";
        consoleOutput.style.color = "#68c77e"; 
        consoleWindow.classList.add('visible');

        Sk.pre = "consoleOutput";
        Sk.configure({ output: outf, read: builtinRead });

        Sk.misceval.asyncToPromise(() => Sk.importMainWithBody("<stdin>", false, code, true))
            .then(() => consoleOutput.innerText += "\n\n>>> Программа успешно завершена.")
            .catch(err => {
                consoleOutput.style.color = "#e74c3c";
                consoleOutput.innerText += "\n\n[ОШИБКА]: " + err.toString();
            });
    });
});