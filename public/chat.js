document.addEventListener('DOMContentLoaded', async () => {
    let currentUser = null;
    let socket = null;

    // DOM элементы
    const currentUserNameEl = document.getElementById('currentUserName');
    const chatMessagesEl = document.getElementById('chatMessages');
    const messageInputEl = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    // Проверка авторизации
    try {
        const response = await fetch('/api/current-user');
        const data = await response.json();

        if (!data.success) {
            window.location.href = '/';
            return;
        }

        currentUser = data.user;
        currentUserNameEl.textContent = currentUser.name;

        // Загружаем историю сообщений
        await loadMessages();

        // Инициализируем WebSocket соединение
        initWebSocket();
    } catch (error) {
        console.error('Ошибка загрузки данных:', error);
        window.location.href = '/';
    }

    // Загрузка истории сообщений
    async function loadMessages() {
        try {
            const response = await fetch('/api/messages');
            const data = await response.json();

            if (data.success) {
                if (data.messages.length === 0) {
                    showEmptyChatMessage();
                } else {
                    data.messages.forEach(message => {
                        addMessageToChat(message, false);
                    });
                    scrollToBottom();
                }
            }
        } catch (error) {
            console.error('Ошибка загрузки сообщений:', error);
        }
    }

    // Инициализация WebSocket
    function initWebSocket() {
        socket = io();

        socket.on('connect', () => {
            console.log('WebSocket подключен');
            socket.emit('join', currentUser);
        });

        socket.on('new-message', (message) => {
            addMessageToChat(message, true);
        });

        socket.on('disconnect', () => {
            console.log('WebSocket отключен');
        });
    }

    // Отображение сообщения в чате
    function addMessageToChat(message, isNew = false) {
        const emptyMessageEl = chatMessagesEl.querySelector('.empty-chat');
        if (emptyMessageEl) {
            emptyMessageEl.remove();
        }

        const messageEl = document.createElement('div');
        messageEl.className = `message ${
            message.userId === currentUser.id ? 'sent' : 'received'
        }`;

        const date = new Date(message.timestamp);
        const timeString = date.toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit'
        });

        messageEl.innerHTML = `
            <div class="message-header">
                <span class="message-sender">${message.userName}</span>
                <span class="message-time">${timeString}</span>
            </div>
            <div class="message-text">${escapeHtml(message.text)}</div>
        `;

        chatMessagesEl.appendChild(messageEl);

        if (isNew) {
            scrollToBottom();
        }
    }

    // Показ сообщения о пустом чате
    function showEmptyChatMessage() {
        const emptyMessageEl = document.createElement('div');
        emptyMessageEl.className = 'empty-chat';
        emptyMessageEl.textContent = 'Пока нет сообщений. Начните общение!';
        chatMessagesEl.appendChild(emptyMessageEl);
    }

    // Прокрутка вниз
    function scrollToBottom() {
        chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
    }

    // Отправка сообщения
    async function sendMessage() {
        const text = messageInputEl.value.trim();

        if (!text) {
            return;
        }

        const messageData = {
            userId: currentUser.id,
            userName: currentUser.name,
            text: text
        };

        // Отправляем через WebSocket
        socket.emit('send-message', messageData);

        // Очищаем поле ввода
        messageInputEl.value = '';
        messageInputEl.focus();
    }

    // Обработчики событий
    sendBtn.addEventListener('click', sendMessage);

    messageInputEl.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    logoutBtn.addEventListener('click', async () => {
        try {
            await fetch('/api/logout', { method: 'POST' });
            window.location.href = '/';
        } catch (error) {
            console.error('Ошибка выхода:', error);
        }
    });

    // Функция для экранирования HTML
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
});