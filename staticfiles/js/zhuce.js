document.addEventListener('DOMContentLoaded', function () {
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    const togglePassword2 = document.getElementById('togglePassword2');
    const passwordInput2 = document.getElementById('password2');

    togglePassword.addEventListener('click', function () {
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            this.innerHTML = '&#9650;'; // 使用innerHTML
        } else {
            passwordInput.type = 'password';
            this.innerHTML = '&#9632;'; // 使用innerHTML
        }
    });

    togglePassword2.addEventListener('click', function () {
        if (passwordInput2.type === 'password') {
            passwordInput2.type = 'text';
            this.innerHTML = '&#9650;'; // 使用innerHTML
        } else {
            passwordInput2.type = 'password';
            this.innerHTML = '&#9632;'; // 使用innerHTML
        }
    });
});