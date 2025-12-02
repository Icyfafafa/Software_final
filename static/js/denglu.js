document.addEventListener('DOMContentLoaded', function () {
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');

    togglePassword.addEventListener('click', function () {
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            this.innerHTML = '&#9650;'; // 使用innerHTML
        } else {
            passwordInput.type = 'password';
            this.innerHTML = '&#9632;'; // 使用innerHTML
        }
    });

});