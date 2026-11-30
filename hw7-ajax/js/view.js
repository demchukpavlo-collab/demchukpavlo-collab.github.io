// VIEW: усе, що стосується DOM та відображення (форма, графік, таблиця).

class CurrencyView {
    constructor() {
        this.form = document.getElementById('paramsForm');
        this.currency = document.getElementById('currency');
        this.startDate = document.getElementById('startDate');
        this.endDate = document.getElementById('endDate');
        this.tableBtn = document.getElementById('tableBtn');
        this.chartBtn = document.getElementById('chartBtn');
        this.status = document.getElementById('status');
        this.chartSection = document.getElementById('chartSection');
        this.tableSection = document.getElementById('tableSection');
        this.tableBody = document.getElementById('tableBody');
        this.canvas = document.getElementById('chart');
        this.chart = null;
    }

    static toInputDate(date) {
        const pad = (n) => String(n).padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    }

    setDefaultDates() {
        const end = new Date();
        const start = new Date();
        start.setDate(end.getDate() - 14);
        this.startDate.value = CurrencyView.toInputDate(start);
        this.endDate.value = CurrencyView.toInputDate(end);
        this.startDate.max = this.endDate.max = CurrencyView.toInputDate(end);
    }

    fillCurrencies(list, selected = 'USD') {
        this.currency.innerHTML = '';
        list.forEach(({ code, name }) => {
            const option = document.createElement('option');
            option.value = code;
            option.textContent = `${code} — ${name}`;
            option.selected = code === selected;
            this.currency.appendChild(option);
        });
    }

    getParams() {
        return {
            valcode: this.currency.value,
            start: new Date(this.startDate.value + 'T00:00:00'),
            end: new Date(this.endDate.value + 'T00:00:00')
        };
    }

    setLoading(isLoading) {
        this.tableBtn.disabled = isLoading;
        this.chartBtn.disabled = isLoading;
        if (isLoading) this.showStatus('Завантаження даних...');
    }

    showStatus(text, isError = false) {
        this.status.textContent = text;
        this.status.classList.toggle('error', isError);
    }

    setMode(mode) {
        this.chartSection.classList.toggle('hidden', mode !== 'chart');
        this.tableSection.classList.toggle('hidden', mode !== 'table');
        this.chartBtn.classList.toggle('active', mode === 'chart');
        this.tableBtn.classList.toggle('active', mode === 'table');
    }

    renderChart(rates, valcode) {
        const labels = rates.map(r => r.date);
        const values = rates.map(r => r.rate);

        if (this.chart) this.chart.destroy();

        this.chart = new Chart(this.canvas, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: `UAH за 1 ${valcode}`,
                    data: values,
                    borderColor: '#7cb5ec',
                    backgroundColor: '#7cb5ec',
                    tension: 0,
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: { display: true, text: `${valcode} rates in UAH`, font: { size: 18 } },
                    subtitle: { display: true, text: 'Source: National Bank of Ukraine (bank.gov.ua)' },
                    legend: { position: 'bottom' }
                },
                scales: {
                    y: { title: { display: true, text: 'UAH' } }
                }
            }
        });
    }

    renderTable(rates) {
        this.tableBody.innerHTML = '';
        rates.forEach((r, i) => {
            const prev = i > 0 ? rates[i - 1].rate : null;
            const diff = prev === null ? 0 : r.rate - prev;
            const row = document.createElement('tr');

            const cells = [r.date, r.cc, r.rate.toFixed(4)];
            cells.forEach(text => {
                const td = document.createElement('td');
                td.textContent = text;
                row.appendChild(td);
            });

            const diffTd = document.createElement('td');
            if (prev !== null && diff !== 0) {
                diffTd.textContent = (diff > 0 ? '▲ +' : '▼ ') + diff.toFixed(4);
                diffTd.className = diff > 0 ? 'up' : 'down';
            } else {
                diffTd.textContent = '—';
            }
            row.appendChild(diffTd);

            this.tableBody.appendChild(row);
        });
    }
}
