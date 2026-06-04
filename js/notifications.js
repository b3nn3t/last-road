const Notifications = {
    // Создаем HTML структуру модального окна, если её еще нет
    init() {
        if (document.getElementById('modal-overlay')) return;
        
        const overlay = document.createElement('div');
        overlay.id = 'modal-overlay';
        overlay.className = 'modal-overlay';
        overlay.innerHTML = `
            <div class="modal-window" id="modal-window">
                <div class="modal-title" id="modal-title">Уведомление</div>
                <div class="modal-text" id="modal-text">Текст сообщения</div>
                <div id="modal-input-container" style="display: none;">
                    <textarea id="modal-input" class="modal-input" rows="3" placeholder="Введите текст..."></textarea>
                </div>
                <div class="modal-buttons" id="modal-buttons">
                    <button class="btn" id="modal-btn-cancel" style="background: #444; display: none;">Отмена</button>
                    <button class="btn" id="modal-btn-ok">ОК</button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);
    },

    // Аналог alert
    alert(title, text, callback) {
        this.init();
        const overlay = document.getElementById('modal-overlay');
        document.getElementById('modal-title').innerText = title;
        
        const textEl = document.getElementById('modal-text');
        if (text.includes('<') && text.includes('>')) {
            textEl.innerHTML = text;
        } else {
            textEl.innerText = text;
        }
        
        document.getElementById('modal-input-container').style.display = 'none';
        document.getElementById('modal-btn-cancel').style.display = 'none';        
        const okBtn = document.getElementById('modal-btn-ok');
        okBtn.onclick = () => {
            overlay.style.display = 'none';
            if (callback) callback();
        };
        
        overlay.style.display = 'flex';
    },

<<<<<<< HEAD
    // Аналог success (быстрое уведомление)
    success(text) {
        this.alert('Успех', text);
        setTimeout(() => {
            const overlay = document.getElementById('modal-overlay');
            if (overlay) overlay.style.display = 'none';
        }, 2000);
    },

=======
>>>>>>> 49f7670c28232aca3d45230811cfccfcbc664615
    // Аналог prompt
    prompt(title, text, callback) {
        this.init();
        const overlay = document.getElementById('modal-overlay');
        const input = document.getElementById('modal-input');
        document.getElementById('modal-title').innerText = title;
        document.getElementById('modal-text').innerText = text;
        document.getElementById('modal-input-container').style.display = 'block';
        document.getElementById('modal-btn-cancel').style.display = 'inline-block';
        input.value = '';
        
        document.getElementById('modal-btn-ok').onclick = () => {
            overlay.style.display = 'none';
            if (callback) callback(input.value);
        };
        
        document.getElementById('modal-btn-cancel').onclick = () => {
            overlay.style.display = 'none';
            if (callback) callback(null);
        };
        
        overlay.style.display = 'flex';
        input.focus();
    },

    // Аналог confirm
    confirm(title, text, callback) {
        this.init();
        const overlay = document.getElementById('modal-overlay');
        document.getElementById('modal-title').innerText = title;
        document.getElementById('modal-text').innerText = text;
        document.getElementById('modal-input-container').style.display = 'none';
        document.getElementById('modal-btn-cancel').style.display = 'inline-block';
        
        document.getElementById('modal-btn-ok').onclick = () => {
            overlay.style.display = 'none';
            if (callback) callback(true);
        };
        
        document.getElementById('modal-btn-cancel').onclick = () => {
            overlay.style.display = 'none';
            if (callback) callback(false);
        };
        
        overlay.style.display = 'flex';
    }
};
