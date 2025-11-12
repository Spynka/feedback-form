(function() {
    emailjs.init("YSgl9KoviO11QTuS1");
})();

document.querySelector('.mobile-menu').addEventListener('click', function() {
    const nav = document.querySelector('nav ul');
    nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
});

document.getElementById('feedback-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const submitBtn = document.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Отправка...';
    submitBtn.disabled = true;

    const fileInput = document.getElementById('file-input');
    const file = fileInput.files[0];
    
    let fileInfo = 'Файлы не прикреплены';
    let fileLink = '';

    // Если есть файл, пытаемся загрузить его
    if (file) {
        try {
            submitBtn.textContent = 'Загрузка файла...';
            
            // Проверяем размер файла (макс. 10MB)
            if (file.size > 10 * 1024 * 1024) {
                throw new Error('Файл слишком большой. Максимальный размер: 10MB');
            }
            
            // Пробуем разные сервисы по очереди
            fileLink = await uploadFileWithFallback(file);
            fileInfo = `📎 Прикреплен файл: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
            
        } catch (error) {
            console.error('Ошибка загрузки файла:', error);
            fileInfo = `📎 Файл: ${file.name} (${(file.size / 1024).toFixed(1)} KB) - не удалось загрузить на сервер`;
        }
    }

    // Собираем данные формы
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        message: document.getElementById('message').value,
        rating: document.querySelector('input[name="rating"]:checked')?.value || 'Не указано',
        attachment: fileInfo,
        fileLink: fileLink,
        timestamp: new Date().toLocaleString('ru-RU')
    };

    // Отправка через EmailJS
    emailjs.send('service_ndyn5t2', 'template_oeahaw7', formData)
        .then(function(response) {
            console.log('SUCCESS!', response.status, response.text);
            
            const successMessage = document.getElementById('success-message');
            successMessage.style.display = 'block';
            successMessage.style.background = '#8B0000';
            
            if (file && !fileLink) {
                successMessage.textContent = 'Отзыв отправлен! Файл не загружен, но сохранена информация о нем.';
            } else {
                successMessage.textContent = 'Спасибо! Ваш отзыв отправлен.';
            }
            
            document.getElementById('feedback-form').reset();
            resetRatingStars();
            resetFileInput();
            
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
            setTimeout(() => {
                successMessage.style.display = 'none';
            }, 5000);
            
        }, function(error) {
            console.log('FAILED...', error);
            
            const successMessage = document.getElementById('success-message');
            successMessage.style.display = 'block';
            successMessage.style.background = '#ff0000';
            successMessage.textContent = 'Ошибка отправки. Попробуйте еще раз.';
            
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
            setTimeout(() => {
                successMessage.style.display = 'none';
            }, 5000);
        });
});

// Функция с несколькими fallback-сервисами
async function uploadFileWithFallback(file) {
    try {
        console.log('Попытка загрузки на File.io...');
        return await uploadToFileIO(file);
    } catch (error) {
        console.log('File.io не сработал, пробуем Transfer.sh...', error);
        try {
            return await uploadToTransferSH(file);
        } catch (error2) {
            console.log('Transfer.sh не сработал, пробуем Anonfiles...', error2);
            return await uploadToAnonfiles(file);
        }
    }
}

// File.io - основной сервис
async function uploadToFileIO(file) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('https://file.io', {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.success) {
        console.log('File.io upload successful:', data.link);
        return data.link;
    } else {
        throw new Error('File upload failed: ' + (data.message || 'Unknown error'));
    }
}

// Transfer.sh - резервный сервис
async function uploadToTransferSH(file) {
    const response = await fetch(`https://transfer.sh/${encodeURIComponent(file.name)}`, {
        method: 'PUT',
        body: file,
        headers: {
            'Content-Type': 'application/octet-stream'
        }
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const link = await response.text();
    console.log('Transfer.sh upload successful:', link.trim());
    return link.trim();
}

// Anonfiles - еще один резервный сервис
async function uploadToAnonfiles(file) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('https://api.anonfiles.com/upload', {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.status) {
        console.log('Anonfiles upload successful:', data.data.file.url.short);
        return data.data.file.url.short;
    } else {
        throw new Error('Anonfiles upload failed');
    }
}

// Простая версия без загрузки файлов (если всё остальное не работает)
async function uploadFileSimple(file) {
    // В этом случае просто возвращаем информацию о файле без ссылки
    return '';
}

function resetRatingStars() {
    document.querySelectorAll('.rating-input').forEach(input => {
        input.checked = false;
    });
}

function resetFileInput() {
    document.querySelector('.file-upload-button span').textContent = '📷 Выбрать файл';
}

document.querySelectorAll('nav a').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        document.querySelector(targetId).scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
        
        if (window.innerWidth <= 768) {
            document.querySelector('nav ul').style.display = 'none';
        }
    });
});

document.getElementById('file-input').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const fileName = file.name;
        const fileSize = (file.size / 1024).toFixed(1);
        document.querySelector('.file-upload-button span').textContent = `📷 ${fileName} (${fileSize} KB)`;
    } else {
        document.querySelector('.file-upload-button span').textContent = '📷 Выбрать файл';
    }
});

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