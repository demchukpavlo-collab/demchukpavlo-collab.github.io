// JS Task 1: масиви, цикли, умовні оператори.
// Основна ідея — НЕ використовуємо метод Array.sort().
// Кожна функція повертає новий відсортований масив (вхідний масив не змінюється).

/**
 * Завдання 1. Сортування бульбашкою (Bubble Sort).
 * Вкладені цикли for + оптимізація: якщо за прохід не було жодної заміни — масив уже
 * відсортований, тому перериваємо цикл.
 */
function bubbleSort(arr) {
    const a = [...arr];
    const n = a.length;

    for (let i = 0; i < n - 1; i++) {
        let swapped = false;

        // після кожного проходу останні i елементів уже на своїх місцях
        for (let j = 0; j < n - 1 - i; j++) {
            if (a[j] > a[j + 1]) {
                const tmp = a[j];
                a[j] = a[j + 1];
                a[j + 1] = tmp;
                swapped = true;
            }
        }

        if (!swapped) {
            break; // оптимізація*
        }
    }

    return a;
}

/**
 * Завдання 2. Сортування вибором (Selection Sort).
 * minIndex зберігає індекс найменшого елемента в невідсортованій частині.
 */
function selectionSort(arr) {
    const a = [...arr];
    const n = a.length;

    for (let i = 0; i < n - 1; i++) {
        let minIndex = i; // припускаємо, що перший елемент — мінімальний

        for (let j = i + 1; j < n; j++) {
            if (a[j] < a[minIndex]) {
                minIndex = j;
            }
        }

        if (minIndex !== i) {
            const tmp = a[i];
            a[i] = a[minIndex];
            a[minIndex] = tmp;
        }
    }

    return a;
}

/**
 * Завдання 3. Сортування вставками (Insertion Sort).
 * Цикл while всередині циклу for зсуває більші елементи праворуч.
 */
function insertionSort(arr) {
    const a = [...arr];

    for (let i = 1; i < a.length; i++) {
        const current = a[i];
        let j = i - 1;

        while (j >= 0 && a[j] > current) {
            a[j + 1] = a[j];
            j--;
        }

        a[j + 1] = current;
    }

    return a;
}

// Експорт для Node.js (тести), у браузері функції доступні глобально.
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { bubbleSort, selectionSort, insertionSort };
}
