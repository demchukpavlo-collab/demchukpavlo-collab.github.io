// CONTROLLER: зв'язує Model та View, обробляє дії користувача.

class CurrencyController {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        this.mode = 'chart';

        this.view.setDefaultDates();

        this.view.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.show('chart');
        });
        this.view.tableBtn.addEventListener('click', () => this.show('table'));

        this.init();
    }

    async init() {
        try {
            const currencies = await this.model.getCurrencies();
            this.view.fillCurrencies(currencies, 'USD');
        } catch (err) {
            // залишаємо USD/EUR за замовчуванням
            console.warn('Не вдалося завантажити список валют:', err);
        }
        this.show('chart');
    }

    async show(mode) {
        this.mode = mode;
        const { valcode, start, end } = this.view.getParams();

        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
            this.view.showStatus('Оберіть дати початку та кінця', true);
            return;
        }

        this.view.setLoading(true);
        try {
            const rates = await this.model.getRates(valcode, start, end);
            if (!rates.length) {
                this.view.showStatus('Немає даних за обраний період', true);
                return;
            }

            this.view.setMode(mode);
            if (mode === 'chart') {
                this.view.renderChart(rates, valcode);
            } else {
                this.view.renderTable(rates);
            }
            this.view.showStatus(`Отримано ${rates.length} записів (${valcode})`);
        } catch (err) {
            this.view.showStatus('Помилка: ' + err.message, true);
        } finally {
            this.view.setLoading(false);
        }
    }
}
