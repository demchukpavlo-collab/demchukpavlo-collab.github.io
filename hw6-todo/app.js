// ToDo List: HTML5 + Bootstrap 5 + ванільний JavaScript (ООП-підхід).

// Єдиний глобальний масив для всіх завдань
const taskList = [];

/** Повертає поточну дату/час у форматі "YYYY-MM-DD HH:MM" */
function formatNow() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Модель одного завдання — об'єкт зі структурою {title, status, startDate, endDate} */
class ToDoItem {
    constructor(title) {
        this.title = title;
        this.status = 'todo';          // "todo" або "done"
        this.startDate = formatNow();
        this.endDate = '';             // заповнюється при виконанні
    }

    complete() {
        if (this.status === 'done') return;
        this.status = 'done';
        this.endDate = formatNow();
    }

    isDone() {
        return this.status === 'done';
    }
}

/** Відповідає за роботу з масивом завдань */
class ToDoList {
    constructor(items) {
        this.items = items;
    }

    add(title) {
        const item = new ToDoItem(title);
        this.items.push(item);
        return item;
    }

    complete(index) {
        const item = this.items[index];
        if (item) item.complete();
    }
}

/** Відповідає за відображення (DOM) та обробку подій */
class ToDoView {
    constructor(list) {
        this.list = list;
        this.input = document.getElementById('taskInput');
        this.addBtn = document.getElementById('addBtn');
        this.listEl = document.getElementById('taskList');
        this.emptyMsg = document.getElementById('emptyMsg');

        this.addBtn.addEventListener('click', () => this.handleAdd());
        this.input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.handleAdd();
        });
        // делегування подій: один обробник на весь список
        this.listEl.addEventListener('click', (e) => {
            const li = e.target.closest('li[data-index]');
            if (!li) return;
            this.list.complete(Number(li.dataset.index));
            this.render();
        });

        this.render();
    }

    handleAdd() {
        const title = this.input.value.trim();
        if (title === '') {
            this.input.classList.add('is-invalid');
            this.input.focus();
            return;
        }
        this.input.classList.remove('is-invalid');
        this.list.add(title);
        this.input.value = '';
        this.input.focus();
        this.render();
    }

    render() {
        this.listEl.innerHTML = '';
        this.emptyMsg.classList.toggle('d-none', this.list.items.length > 0);

        this.list.items.forEach((item, index) => {
            const li = document.createElement('li');
            li.className = 'list-group-item d-flex justify-content-between align-items-center';
            li.dataset.index = index;

            const title = document.createElement('span');
            title.textContent = item.title;

            const date = document.createElement('small');
            date.className = 'text-muted ms-3 text-nowrap';
            date.textContent = item.isDone()
                ? `${item.startDate} → ${item.endDate}`
                : item.startDate;

            if (item.isDone()) {
                li.classList.add('done');
                title.classList.add('text-decoration-line-through', 'text-muted');
            }

            li.append(title, date);
            this.listEl.appendChild(li);
        });

        console.table(this.list.items);
    }
}

const app = new ToDoView(new ToDoList(taskList));
