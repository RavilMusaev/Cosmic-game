
// Получаем элементы страницы
const amountInput = document.getElementById("amount");
const fromSelect = document.getElementById("fromCurrency");
const toSelect = document.getElementById("toCurrency");
const swapButton = document.getElementById("swapButton");
const convertButton = document.getElementById("convertButton");
const resultOutput = document.getElementById("result");
const message = document.getElementById("exchangeMessage");
const tableBody = document.getElementById("currencyTableBody");

// Здесь будут храниться загруженные валюты
let currencies = [];

// Форматирование чисел
function formatNumber(value) {
    return new Intl.NumberFormat("ru-RU", {
        maximumFractionDigits: 8
    }).format(value);
}

// Загрузка валют из JSON
async function loadCurrencies() {
    try {
        const response = await fetch("../logic/currencies.json");

        if (!response.ok) {
            throw new Error("Не удалось загрузить currencies.json");
        }

        const data = await response.json();

        currencies = data.currencies;

        if (!Array.isArray(currencies) || currencies.length === 0) {
            throw new Error("В JSON отсутствует список валют");
        }

        // Заполняем выпадающие списки
        fillCurrencySelects();

        // Создаём таблицу курсов
        createCurrencyTable();

        // Выполняем первоначальный расчёт
        convertCurrency();

    } catch (error) {
        console.error(error);

        resultOutput.textContent = "Ошибка загрузки";
        message.textContent =
            "Не удалось загрузить валюты. Проверь currencies.json и запуск сервера.";

        tableBody.innerHTML = `
            <tr>
                <td colspan="3">Ошибка загрузки данных</td>
            </tr>
        `;
    }
}

// Заполнение выпадающих списков
function fillCurrencySelects() {
    currencies.forEach(currency => {
        const optionFrom = document.createElement("option");
        const optionTo = document.createElement("option");

        optionFrom.value = currency.code;
        optionTo.value = currency.code;

        optionFrom.textContent =
            `${currency.name} (${currency.symbol})`;

        optionTo.textContent =
            `${currency.name} (${currency.symbol})`;

        fromSelect.appendChild(optionFrom);
        toSelect.appendChild(optionTo);
    });

    // Начальные валюты
    fromSelect.value = "PLT";
    toSelect.value = "ECR";
}

// Поиск валюты по коду
function findCurrency(code) {
    return currencies.find(currency => currency.code === code);
}

// Конвертация валют
function convertCurrency() {
    message.textContent = "";

    const amount = Number(amountInput.value);

    if (amountInput.value.trim() === "" ||
        !Number.isFinite(amount) ||
        amount < 0) {
        resultOutput.textContent = "Введите корректную сумму";
        return;
    }

    const source = findCurrency(fromSelect.value);
    const target = findCurrency(toSelect.value);

    if (!source || !target) {
        resultOutput.textContent = "Ошибка выбора валюты";
        return;
    }

    // Переводим сумму через базовую валюту — Эдди
    const result =
        amount * source.rateToBase / target.rateToBase;

    resultOutput.textContent =
        `${formatNumber(result)} ${target.symbol}`;
}

// Создание таблицы курсов
function createCurrencyTable() {
    tableBody.innerHTML = "";

    currencies.forEach(currency => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        const codeCell = document.createElement("td");
        const rateCell = document.createElement("td");

        nameCell.textContent = currency.name;
        codeCell.textContent = currency.code;
        rateCell.textContent =
            `${formatNumber(currency.rateToBase)} EDD`;

        row.appendChild(nameCell);
        row.appendChild(codeCell);
        row.appendChild(rateCell);

        tableBody.appendChild(row);
    });
}

// Обмен валют местами
function swapCurrencies() {
    const previousFrom = fromSelect.value;

    fromSelect.value = toSelect.value;
    toSelect.value = previousFrom;

    convertCurrency();
}

// Обработчики кнопок
convertButton.addEventListener("click", convertCurrency);
swapButton.addEventListener("click", swapCurrencies);

// Запускаем загрузку данных
loadCurrencies();
