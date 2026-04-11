// 1. Описываем структуру меню (Тулбокс)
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
// 2. СОЗДАЕМ ГЕНЕРАТОР КОДА ДЛЯ C++
// ==========================================
const cppGenerator = new Blockly.Generator('CPP');

// Настраиваем приоритеты операций
cppGenerator.ORDER_ATOMIC = 0;
cppGenerator.ORDER_NONE = 99;

// Правило для текстовой строки ("Привет")
cppGenerator.forBlock['text'] = function(block) {
    const textValue = block.getFieldValue('TEXT');
    return ['"' + textValue + '"', cppGenerator.ORDER_ATOMIC];
};

// Правило для вывода в консоль (std::cout)
cppGenerator.forBlock['text_print'] = function(block, generator) {
    const msg = generator.valueToCode(block, 'TEXT', cppGenerator.ORDER_NONE) || '""';
    return `    std::cout << ${msg} << std::endl;\n`;
};

// Правило для чисел
cppGenerator.forBlock['math_number'] = function(block) {
    const code = String(block.getFieldValue('NUM'));
    return [code, cppGenerator.ORDER_ATOMIC];
};

// Правило для математики (+, -, *, /)
cppGenerator.forBlock['math_arithmetic'] = function(block, generator) {
    const op = block.getFieldValue('OP');
    const map = { 'ADD': '+', 'MINUS': '-', 'MULTIPLY': '*', 'DIVIDE': '/' };
    const operator = map[op];
    const val1 = generator.valueToCode(block, 'A', cppGenerator.ORDER_NONE) || '0';
    const val2 = generator.valueToCode(block, 'B', cppGenerator.ORDER_NONE) || '0';
    return [`${val1} ${operator} ${val2}`, cppGenerator.ORDER_ATOMIC];
};

// Правила для переменных (для MVP считаем их целыми числами - int)
cppGenerator.forBlock['variables_set'] = function(block, generator) {
    const varName = Blockly.Variables.getVariable(workspace, block.getFieldValue('VAR')).name;
    const value = generator.valueToCode(block, 'VALUE', cppGenerator.ORDER_NONE) || '0';
    return `    int ${varName} = ${value};\n`; 
};

cppGenerator.forBlock['variables_get'] = function(block, generator) {
    const varName = Blockly.Variables.getVariable(workspace, block.getFieldValue('VAR')).name;
    return [varName, cppGenerator.ORDER_ATOMIC];
};


// ==========================================
// 3. ИНИЦИАЛИЗАЦИЯ И СВЯЗЬ С ИНТЕРФЕЙСОМ
// ==========================================
let workspace; // Делаем переменную глобальной

document.addEventListener("DOMContentLoaded", function () {
    
    // Внедряем Blockly
    workspace = Blockly.inject('blocklyDiv', {
        toolbox: toolboxConfig,
        scrollbars: true,
        trashcan: true,
        theme: Blockly.Themes.Modern
    });

    // Слушатель изменений
    workspace.addChangeListener(updateCode);

    function updateCode(event) {
        // Игнорируем события, которые не меняют логику (например, клики по UI)
        if (event.type == Blockly.Events.BLOCK_MOVE || 
            event.type == Blockly.Events.BLOCK_CHANGE || 
            event.type == Blockly.Events.BLOCK_DELETE) {
            
            const codeArea = document.getElementById('codeArea');
            const currentBlocksCount = workspace.getAllBlocks(false).length;
            
            if (currentBlocksCount > 0) {
                // 1. Генерируем "мясо" программы из блоков
                const generatedCore = cppGenerator.workspaceToCode(workspace);
                
                // 2. Оборачиваем это в базовую структуру C++ (Header и Main)
                const fullCode = `#include <iostream>\n\nint main() {\n\n${generatedCore}\n    return 0;\n}`;
                
                // 3. Выводим на экран
                codeArea.innerText = fullCode;
            } else {
                codeArea.innerText = "// Перетащите блоки на рабочую область слева,\n// чтобы увидеть изменения здесь...";
            }
        }
    }
});
