const API_URL = 'http://127.0.0.1:3000';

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

if (form) {
    const nameInput = form.elements.name;
    const emailInput = form.elements.email;
    const consentInput = form.elements.consent;
    const status = document.getElementById('form-status');
    const button = form.querySelector('button');

    function validateForm() {
        const nameError = nameInput.value.trim().length < 2
            ? 'Введите имя: не менее двух символов.' : '';
        const emailError = !emailInput.value.trim() || emailInput.validity.typeMismatch
            ? 'Введите корректную электронную почту.' : '';
        const consentError = !consentInput.checked
            ? 'Необходимо согласие на обработку данных.' : '';

        document.getElementById('name-error').textContent = nameError;
        document.getElementById('email-error').textContent = emailError;
        document.getElementById('consent-error').textContent = consentError;

        return !nameError && !emailError && !consentError;
    }

    nameInput.addEventListener('input', validateForm);
    emailInput.addEventListener('input', validateForm);
    consentInput.addEventListener('change', validateForm);

    form.addEventListener('submit', async function (event) {
        event.preventDefault();
        if (!validateForm()) {
            status.textContent = 'Исправьте ошибки в форме.';
            return;
        }

        const request = new AvatarRequest(
            nameInput.value.trim(), emailInput.value.trim(), consentInput.checked
        );
        request.print();
        button.disabled = true;
        status.textContent = 'Отправка заявки...';

        try {
            const response = await fetch(API_URL + '/requests', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(request)
            });
            if (!response.ok) {
                throw new Error('Сервер вернул ошибку ' + response.status);
            }
            status.textContent = 'Заявка успешно отправлена.';
            form.reset();
        } catch (error) {
            status.textContent = 'Не удалось отправить заявку. Проверьте подключение к серверу.';
            console.error(error);
        } finally {
            button.disabled = false;
        }
    });
}

const tableBody = document.getElementById('avatar-table-body');

if (tableBody) {
    const status = document.getElementById('table-status');

    async function loadAvatars() {
        status.textContent = 'Загрузка данных...';
        try {
            const response = await fetch(API_URL + '/avatars');
            if (!response.ok) {
                throw new Error('Сервер вернул ошибку ' + response.status);
            }
            const result = await response.json();
            if (!Array.isArray(result.data)) {
                throw new Error('Получены некорректные данные');
            }

            tableBody.replaceChildren();
            for (const avatar of result.data) {
                const row = tableBody.insertRow();
                row.insertCell().textContent = avatar.name;
                row.insertCell().textContent = avatar.type;
                row.insertCell().textContent = avatar.purpose;
            }
            status.textContent = 'Данные загружены. Обновление каждые 5 минут.';
        } catch (error) {
            status.textContent = 'Не удалось обновить таблицу. Проверьте подключение к серверу.';
            console.error(error);
        }
    }

    loadAvatars();
    setInterval(loadAvatars, 5 * 60 * 1000);
}
