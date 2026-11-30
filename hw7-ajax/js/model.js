// MODEL: отримання даних з API НБУ за допомогою AJAX (Fetch API).
//
// Ендпоінт діапазону (NBU_Exchange/exchange_site) не віддає CORS-заголовок, тому браузер
// не дозволяє викликати його зі сторінки на github.io. Тому використовуємо ендпоінт
// NBUStatService (з CORS) і робимо по одному запиту на кожен день діапазону паралельно.

class CurrencyModel {
    constructor() {
        this.baseUrl = 'https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange';
        this.maxDays = 92;
    }

    /** Date -> "YYYYMMDD" */
    static toApiDate(date) {
        const pad = (n) => String(n).padStart(2, '0');
        return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
    }

    /** Список усіх валют НБУ на сьогодні (для <select>) */
    async getCurrencies() {
        const response = await fetch(`${this.baseUrl}?json`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        return data
            .map(item => ({ code: item.cc, name: item.txt }))
            .filter(item => item.code);
    }

    /** Курс однієї валюти на одну дату */
    async getRate(valcode, date) {
        const url = `${this.baseUrl}?valcode=${encodeURIComponent(valcode)}&date=${CurrencyModel.toApiDate(date)}&json`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (!data.length) return null;
        return { date: data[0].exchangedate, rate: data[0].rate, cc: data[0].cc, name: data[0].txt };
    }

    /** Курси за діапазон дат [start, end] */
    async getRates(valcode, start, end) {
        if (start > end) throw new Error('Дата початку має бути не пізніше дати кінця');

        const dates = [];
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            dates.push(new Date(d));
        }
        if (dates.length > this.maxDays) {
            throw new Error(`Оберіть діапазон не більше ${this.maxDays} днів`);
        }

        const results = await Promise.all(dates.map(d => this.getRate(valcode, d)));
        return results.filter(Boolean);
    }
}
