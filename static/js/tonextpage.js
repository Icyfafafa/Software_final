document.getElementById('nxt3').addEventListener('click', function () {
    // 发送 POST 请求到后端
    fetch('/change_current_article/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken') // 如果使用 Django ，需要获取 CSRF 令牌
        },
        body: JSON.stringify({})
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            console.log('成功切换到下一篇文章');
            // 可以在这里添加页面刷新或者其他操作
        } else {
            console.error('切换文章失败:', data.message);
        }
    })
    .catch(error => {
        console.error('请求出错:', error);
    });
});

document.getElementById('final').addEventListener('click', function () {
    const csrftoken = getCookie('csrftoken');
    // 发送 POST 请求到后端
    fetch('/back_to_first/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken')
        },
        body: JSON.stringify({})
    })
   .then(response => response.json())
   .then(data => {
        if (data.success) {
            console.log('成功返回第一篇文章');
            // 可以在这里添加页面刷新或者其他操作
        } else {
            console.error('返回第一篇文章失败:', data.message);
        }
    })
   .catch(error => {
        console.error('请求出错:', error);
    });
});

// 获取 CSRF 令牌的函数
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie!== '') {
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