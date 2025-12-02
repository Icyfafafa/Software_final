document.getElementById('touser').addEventListener('click', function() {
    console.log(user_html);
    window.location.href = user_html;
});

document.getElementById('nxt3').addEventListener('click', function() {
    document.getElementById('done-image').style.display = 'block';
});