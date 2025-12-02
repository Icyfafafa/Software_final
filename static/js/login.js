document.getElementById('touser').addEventListener('click', function() {
    console.log(user_html);
    window.location.href = user_html;
});

document.getElementById('nxt3').addEventListener('click', function() {
    document.getElementById('done-image').style.display = 'block';
});

let activeButton = null; 
let activeButton2 = null; 
let activeButton3 = null; 

function handleButtonClick(event) {
    const clickedButton = event.target;

    if (activeButton) {
        activeButton.classList.remove('active');
    }

    clickedButton.classList.add('active');
    activeButton = clickedButton; 
}
document.querySelectorAll('.reading-function-button').forEach(button => {
    button.addEventListener('click', handleButtonClick);
});

function handleButtonClick(event) {
    const clickedButton = event.target;

    if (activeButton2) {
        activeButton2.classList.remove('active');
    }

    clickedButton.classList.add('active');
    activeButton2 = clickedButton; 
}
document.querySelectorAll('.reading-function-button2').forEach(button => {
    button.addEventListener('click', handleButtonClick);
});

function handleButtonClick(event) {
    const clickedButton = event.target;

    if (activeButton3) {
        activeButton3.classList.remove('active');
    }

    clickedButton.classList.add('active');
    activeButton3 = clickedButton; 
}
document.querySelectorAll('.reading-function-button3').forEach(button => {
    button.addEventListener('click', handleButtonClick);
});