// Описываем структуру меню (Тулбокса) с добавленными переменными
const toolboxConfig = {
  "kind": "categoryToolbox",
  "contents": [
    {
      "kind": "category",
      "name": "Переменные",
      "colour": "#f1c40f", // Наш желтый цвет из дизайна
      "custom": "VARIABLE" // Это волшебное слово заставит Blockly создать меню переменных
    },
    {
      "kind": "category",
      "name": "Логика",
      "colour": "#2ecc71",
      "contents": [
        { "kind": "block", "type": "controls_if" },
        { "kind": "block", "type": "logic_compare" },
        { "kind": "block", "type": "logic_operation" },
        { "kind": "block", "type": "logic_boolean" }
      ]
    },
    {
      "kind": "category",
      "name": "Циклы",
      "colour": "#9b59b6",
      "contents": [
        { "kind": "block", "type": "controls_repeat_ext" },
        { "kind": "block", "type": "controls_whileUntil" }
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


// Инициализируем рабочее пространство после загрузки страницы
document.addEventListener("DOMContentLoaded", function () {
    
    // Внедряем Blockly в наш div
    const workspace = Blockly.inject('blocklyDiv', {
        toolbox: toolboxConfig,
        scrollbars: true,
        trashcan: true, // Добавляем корзину
        theme: Blockly.Themes.Modern
    });

    // Добавляем слушатель событий: реагируем на любые изменения на холсте
    workspace.addChangeListener(updateCode);

    function updateCode(event) {
        // Фильтруем события, чтобы реагировать только на перетаскивание, изменение или удаление блоков
        if (event.type == Blockly.Events.BLOCK_MOVE || 
            event.type == Blockly.Events.BLOCK_CHANGE || 
            event.type == Blockly.Events.BLOCK_DELETE) {
            
            // Подсчитываем количество блоков для проверки связи
            const currentBlocksCount = workspace.getAllBlocks(false).length;
            const codeArea = document.getElementById('codeArea');
            
            if (currentBlocksCount > 0) {
                codeArea.innerText = `// Обнаружено блоков на холсте: ${currentBlocksCount}\n// Скоро здесь будет генерироваться C++ код...`;
            } else {
                codeArea.innerText = `// Перетащите блоки на рабочую область слева,\n// чтобы увидеть изменения здесь...`;
            }
        }
    }
});
