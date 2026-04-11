// 1. Описываем структуру меню
const toolboxConfig = {
  "kind": "categoryToolbox",
  "contents": [
    {
      "kind": "category",
      "name": "Переменные",
      "colour": "#f1c40f",
      "custom": "VARIABLE"
    },
    {
      "kind": "category",
      "name": "Логика",
      "colour": "#2ecc71",
      "contents": [
        { "kind": "block", "type": "controls_if" },
        { "kind": "block", "type": "logic_compare" }
      ]
    },
    {
      "kind": "category",
      "name": "Циклы",
      "colour": "#9b59b6",
      "contents": [
        { "kind": "block", "type": "controls_repeat_ext" }
      ]
    },
    {
      "kind": "category",
      "name": "Математика",
      "colour": "#3498db",
      "contents": [
        { "kind": "block", "type": "math_number" },
        { "kind": "block", "type": "math_arithmetic" }
      ]
    },
    {
      "kind": "category",
      "name": "Текст / Вывод",
      "colour": "#e74c3c",
      "contents": [
        { "kind": "block", "type": "text" },
        { "kind": "block", "type": "text_print" }
      ]
    }
  ]
};

// ==========================================
// 2. СОЗДАЕМ ГЕНЕРАТОР КОДА ДЛЯ PYTHON
// ==========================================
const pyGen = new Blockly.Generator('Python');

pyGen.ORDER_ATOMIC = 0;
pyGen.ORDER_NONE = 99;
pyGen.INDENT = '    '; // В Python используем 4 пробела для отступов

// Текст и Вывод
pyGen.forBlock['text'] = function(block) {
    return ['"' + block.getFieldValue('TEXT') + '"', pyGen.ORDER_ATOMIC];
};

pyGen.forBlock['text_print'] = function(block, generator) {
    const msg = generator.valueToCode(block, 'TEXT', pyGen.ORDER_NONE) || '""';
    return `print(${msg})\n`;
};

// Математика и Числа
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

// Переменные
pyGen.forBlock['variables_set'] = function(block, generator) {
    const varName = Blockly.Variables.getVariable(workspace, block.getFieldValue('VAR')).name;
    const value = generator.valueToCode(block, 'VALUE', pyGen.ORDER_NONE) || '0';
    return `${varName} = ${value}\n`;
};

pyGen.forBlock['variables_get'] = function(block, generator) {
    const varName = Blockly.Variables.getVariable(workspace, block.getFieldValue('VAR')).name;
    return [varName, pyGen.ORDER_ATOMIC];
};

// Логика (IF)
pyGen.forBlock['controls_if'] = function(block, generator) {
    const condition = generator.valueToCode(block, 'IF0', pyGen.ORDER_NONE) || 'False';
    const branch = generator.statementToCode(block, 'DO0') || pyGen.INDENT + 'pass\n';
    return `if ${condition}:\n${branch}`;
};

pyGen.forBlock['logic_compare'] = function(block, generator) {
    const opMap = { 'EQ': '==', 'NEQ': '!=', 'LT': '<', 'LTE': '<=', 'GT': '>', 'GTE': '>=' };
    const op = opMap[block.getFieldValue('OP')];
    const val1 = generator.valueToCode(block, 'A', pyGen.ORDER_NONE) || '0';
    const val2 = generator.valueToCode(block, 'B', pyGen.ORDER_NONE) || '0';
    return [`${val1} ${op} ${val2}`, pyGen.ORDER_ATOMIC];
};

// Цикл (FOR)
pyGen.forBlock['controls_repeat_ext'] = function(block, generator) {
    const repeats = generator.valueToCode(block, 'TIMES', pyGen.ORDER_NONE) || '0';
    const branch = generator.statementToCode(block, 'DO') || pyGen.INDENT + 'pass\n';
    return `for i in range(${repeats}):\n${branch}`;
};


// ==========================================
// 3. ИНИЦИАЛИЗАЦИЯ И СВЯЗЬ
// ==========================================
let workspace;

document.addEventListener("DOMContentLoaded", function () {
    
    workspace = Blockly.inject('blocklyDiv', {
        toolbox: toolboxConfig,
        scrollbars: true,
        trashcan: true,
        theme: Blockly.Themes.Modern
    });

    workspace.addChangeListener(updateCode);

    function updateCode(event) {
        if (event.type == Blockly.Events.BLOCK_MOVE || 
            event.type == Blockly.Events.BLOCK_CHANGE || 
            event.type == Blockly.Events.BLOCK_DELETE) {
            
            const codeArea = document.getElementById('codeArea');
            const currentBlocksCount = workspace.getAllBlocks(false).length;
            
            if (currentBlocksCount > 0) {
                // Генерируем Python код (для Python не нужны обертки типа int main)
                const fullCode = pyGen.workspaceToCode(workspace);
                codeArea.innerText = fullCode;
            } else {
                codeArea.innerText = "# Перетащите блоки на рабочую область слева,\n# чтобы увидеть изменения здесь...";
            }
        }
    }
});