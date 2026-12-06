class AvatarRequest {
    constructor(name, email, consent) {
        this.name = name;
        this.email = email;
        this.consent = consent;
    }

    print() {
        console.log('Заявка на демонстрацию аватара');
        console.table({
            Имя: this.name,
            Почта: this.email,
            Согласие: this.consent ? 'Да' : 'Нет'
        });
    }
}

const form = document.getElementById('request-form');

form.addEventListener('submit', function (event) {
    event.preventDefault();

    const request = new AvatarRequest(
        form.elements.name.value.trim(),
        form.elements.email.value.trim(),
        form.elements.consent.checked
    );

    request.print();
    document.getElementById('form-status').textContent =
        'Заявка подготовлена. Данные выведены в консоль браузера.';
});
