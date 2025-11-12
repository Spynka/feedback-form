(function() {
    emailjs.init("YSgl9KoviO11QTuS1");
})();

document.querySelector('.mobile-menu').addEventListener('click', function() {
    const nav = document.querySelector('nav ul');
    nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
});

document.getElementById('feedback-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Показываем индикатор загрузки
    const submitBtn = document.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Отправка...';
    submitBtn.disabled = true;

    // Собираем данные формы
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        message: document.getElementById('message').value,
        rating: document.querySelector('input[name="rating"]:checked')?.value || 'Не указано',
        attachment: document.getElementById('file-input').files[0] ? 'Прикреплено изображение' : 'Без изображения',
        timestamp: new Date().toLocaleString('ru-RU')
    };

    // Отправка через EmailJS
    emailjs.send('service_ndyn5t2', 'template_oeahaw7', formData)
        .then(function(response) {
            console.log('SUCCESS!', response.status, response.text);
            
            // Показываем сообщение об успехе
            const successMessage = document.getElementById('success-message');
            successMessage.style.display = 'block';
            successMessage.style.background = '#8B0000';
            successMessage.textContent = 'Спасибо! Ваш отзыв отправлен.';
            
            // Сбрасываем форму
            document.getElementById('feedback-form').reset();
            resetRatingStars();
            resetFileInput();
            
            // Восстанавливаем кнопку
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
            // Скрываем сообщение через 5 секунд
            setTimeout(() => {
                successMessage.style.display = 'none';
            }, 5000);
            
        }, function(error) {
            console.log('FAILED...', error);
            
            // Показываем сообщение об ошибке
            const successMessage = document.getElementById('success-message');
            successMessage.style.display = 'block';
            successMessage.style.background = '#ff0000';
            successMessage.textContent = 'Ошибка отправки. Попробуйте еще раз.';
            
            // Восстанавливаем кнопку
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
            setTimeout(() => {
                successMessage.style.display = 'none';
            }, 5000);
        });
});

// Сброс звезд рейтинга
function resetRatingStars() {
    document.querySelectorAll('.rating-input').forEach(input => {
        input.checked = false;
    });
}

// Сброс поля загрузки файла
function resetFileInput() {
    document.querySelector('.file-upload-button span').textContent = '📷 Выбрать файл';
}

// Плавная прокрутка для навигационных ссылок
document.querySelectorAll('nav a').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        document.querySelector(targetId).scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
        
        // Закрываем мобильное меню после клика
        if (window.innerWidth <= 768) {
            document.querySelector('nav ul').style.display = 'none';
        }
    });
});

// Отображение имени файла
document.getElementById('file-input').addEventListener('change', function(e) {
    const fileName = e.target.files[0] ? e.target.files[0].name : 'Выбрать файл';
    document.querySelector('.file-upload-button span').textContent = '📷 ' + fileName;
});

// Закрытие мобильного меню при клике вне его
document.addEventListener('click', function(e) {
    const nav = document.querySelector('nav ul');
    const menuBtn = document.querySelector('.mobile-menu');
    
    if (window.innerWidth <= 768 && 
        !nav.contains(e.target) && 
        !menuBtn.contains(e.target) &&
        nav.style.display === 'flex') {
        nav.style.display = 'none';
    }
});