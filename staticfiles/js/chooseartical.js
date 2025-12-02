const buttons = document.querySelectorAll('.sidebar-button');
buttons.forEach(button => {
    button.addEventListener('click', function(){
        window.open('../readingpage/readingpages.html','流畅阅读');
    });
});