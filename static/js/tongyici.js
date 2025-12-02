function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

document.getElementById('tongyici').addEventListener('click', function() {
    const recordButton = document.getElementsByClassName('function-button');
    for (let i = 0; i < recordButton.length; i++) {
        recordButton[i].style.display = 'none';
    }
    document.getElementById('back5').style.display = 'inline-block';
    document.getElementById('lastone5').style.display = 'inline-block';
    document.getElementById('nextone5').style.display = 'inline-block';
    document.getElementById('text-form').style.display = 'block';
});

document.getElementById('back5').addEventListener('click', function() {
    document.getElementById('tiaohang').style.display = 'inline-block';
    document.getElementById('huanhang').style.display = 'inline-block';
    document.getElementById('daunci').style.display = 'inline-block';
    document.getElementById('tianzi').style.display = 'inline-block';
    document.getElementById('tongyici').style.display = 'inline-block';
    document.getElementById('lastone5').style.display = 'none';
    document.getElementById('nextone5').style.display = 'none';
    document.getElementById('back5').style.display = 'none';
    document.getElementById('text-form').style.display = 'none';
    document.getElementById('result').style.display = 'none';
    document.getElementById('titleh3').style.display = 'block'; // 使用类选择器获取 title 元素
    document.getElementById('article-content').style.display = 'block'; // 获取要隐藏的元素
});

function showCurrentSentence() {
    if (sentences.length > 0) {
        document.getElementById('result').textContent = sentences[currentIndex];
    }
}

let currentIndex = 0;
let sentences = [];

document.getElementById('generate_text').addEventListener('click', function(e) {
    e.preventDefault();
    this.disabled = true;
    console.log("1");
    var line1 = document.getElementById('line1').value;
    var line2 = document.getElementById('line2').value;
    setTimeout(function() {
        $.ajax({
            url: '/generate-text/',  // 替换为实际的后端 API 路径
            type: 'POST',
            data: {
                'line1': line1,
                'line2': line2
            },
            headers: {
                'X-CSRFToken': getCookie('csrftoken')
            },
            success: function (response) {
                const articleTitle = document.getElementById('titleh3'); // 使用类选择器获取 title 元素
                const articleContent = document.getElementById('article-content'); // 获取要隐藏的元素
                if (articleContent) {
                    articleContent.style.display = 'none';
                }

                if (articleTitle) {
                    articleTitle.style.display = 'none';
                }
                // document.getElementById('result').textContent = response.generated_text;
                sentences = response.sentences;
                currentIndex = 0;
                showCurrentSentence();
            },
            error: function (error) {
                var errorMessage = '未知错误';
                if (error.responseJSON && error.responseJSON.message) {
                    errorMessage = error.responseJSON.message;
                }
                document.getElementById('result').textContent = 'Error: ' + errorMessage;
            },
            complete: function() {
                // 请求完成后，启用按钮
                document.getElementById('generate_text').disabled = false;
            }
        });
    });
});

document.getElementById('nextone5').addEventListener('click', function () {
    if (currentIndex < sentences.length - 1) {
        currentIndex++;
        showCurrentSentence();
    }
});

document.getElementById('lastone5').addEventListener('click', function () {
    if (currentIndex > 0) {
        currentIndex--;
        showCurrentSentence();
    }
});