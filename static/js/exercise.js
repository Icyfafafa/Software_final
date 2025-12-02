function back_to_article1() {
    document.getElementById('tiaohang').style.display = 'inline-block';
    document.getElementById('huanhang').style.display = 'inline-block';
    document.getElementById('daunci').style.display = 'inline-block';
    document.getElementById('tianzi').style.display = 'inline-block';
    document.getElementById('tongyici').style.display = 'inline-block';
    document.getElementById('lastone1').style.display = 'none';
    document.getElementById('nextone1').style.display = 'none';
    document.getElementById('onemore1').style.display = 'none';
    document.getElementById('back1').style.display = 'none';
    document.getElementById('question-container').style.display = 'none';
    document.getElementById('titleh3').style.display = 'block'; // 使用类选择器获取 title 元素
    document.getElementById('article-content').style.display = 'block'; // 获取要隐藏的元素
}
document.getElementById('back1').addEventListener('click', back_to_article1);

function back_to_article2() {
    document.getElementById('tiaohang').style.display = 'inline-block';
    document.getElementById('huanhang').style.display = 'inline-block';
    document.getElementById('daunci').style.display = 'inline-block';
    document.getElementById('tianzi').style.display = 'inline-block';
    document.getElementById('tongyici').style.display = 'inline-block';
    document.getElementById('lastone2').style.display = 'none';
    document.getElementById('nextone2').style.display = 'none';
    document.getElementById('onemore2').style.display = 'none';
    document.getElementById('back2').style.display = 'none';
    document.getElementById('question-container').style.display = 'none';
    document.getElementById('titleh3').style.display = 'block'; // 使用类选择器获取 title 元素
    document.getElementById('article-content').style.display = 'block'; // 获取要隐藏的元素
}
document.getElementById('back2').addEventListener('click', back_to_article2);

function back_to_article3() {
    document.getElementById('tiaohang').style.display = 'inline-block';
    document.getElementById('huanhang').style.display = 'inline-block';
    document.getElementById('daunci').style.display = 'inline-block';
    document.getElementById('tianzi').style.display = 'inline-block';
    document.getElementById('tongyici').style.display = 'inline-block';
    document.getElementById('lastone3').style.display = 'none';
    document.getElementById('nextone3').style.display = 'none';
    document.getElementById('onemore3').style.display = 'none';
    document.getElementById('back3').style.display = 'none';
    document.getElementById('question-container').style.display = 'none';
    document.getElementById('titleh3').style.display = 'block'; // 使用类选择器获取 title 元素
    document.getElementById('article-content').style.display = 'block'; // 获取要隐藏的元素
}
document.getElementById('back3').addEventListener('click', back_to_article3);

function duancichoose() {
    document.getElementById('tiaohang').style.display = 'none';
    document.getElementById('huanhang').style.display = 'none';
    document.getElementById('daunci').style.display = 'none';
    document.getElementById('tianzi').style.display = 'none';
    document.getElementById('tongyici').style.display = 'none';
    document.getElementById('lianci').style.display = 'inline-block';
    document.getElementById('fuci').style.display = 'inline-block';
    document.getElementById('daici').style.display = 'inline-block';
    document.getElementById('liangci').style.display = 'inline-block';
    // document.getElementById('question-container').style.display = 'none';
    // document.getElementById('titleh3').style.display = 'block'; // 使用类选择器获取 title 元素
    // document.getElementById('article-content').style.display = 'block'; // 获取要隐藏的元素
}
document.getElementById('daunci').addEventListener('click', duancichoose);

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

const csrftoken = getCookie('csrftoken');

let questionHistorya = [];
function dauncierror() {
    document.getElementById('lianci').style.display = 'none';
    document.getElementById('fuci').style.display = 'none';
    document.getElementById('daici').style.display = 'none';
    document.getElementById('liangci').style.display = 'none';
    document.getElementById('lastone1').style.display = 'inline-block';
    document.getElementById('nextone1').style.display = 'inline-block';
    document.getElementById('onemore1').style.display = 'inline-block';
    document.getElementById('back1').style.display = 'inline-block';
    console.log("1");
    // 发送 AJAX 请求到后端
    fetch('/get-random-word-break-errors/', {
        method: 'GET',
        headers: {
            'X-CSRFToken': csrftoken
        }
    })
   .then(response => response.json())
   .then(data => {
        questionHistorya.push(data);
        // 清空之前的题目
        const questionContainer = document.getElementById('question-container');
        const articleTitle = document.getElementById('titleh3'); // 使用类选择器获取 title 元素
        const articleContent = document.getElementById('article-content'); // 获取要隐藏的元素
        if (questionContainer) {
            questionContainer.innerHTML = '';
            // 因为现在 data 是一个对象，直接处理这个对象
            const questionDiv = document.createElement('div');
            questionDiv.innerHTML = `
                <p>${data.content}</p>
            `;
            questionContainer.appendChild(questionDiv);
            document.getElementById('question-container').style.display = 'block';
            if (articleContent) {
                articleContent.style.display = 'none';
            }

            if (articleTitle) {
                articleTitle.style.display = 'none';
            }
        }
    })
   .catch(error => console.error('Error:', error));
   console.log("end");
}

function getWordBreakError(errorType) {
    document.getElementById('lianci').style.display = 'none';
    document.getElementById('fuci').style.display = 'none';
    document.getElementById('daici').style.display = 'none';
    document.getElementById('liangci').style.display = 'none';
    document.getElementById('lastone1').style.display = 'inline-block';
    document.getElementById('nextone1').style.display = 'inline-block';
    document.getElementById('onemore1').style.display = 'inline-block';
    document.getElementById('back1').style.display = 'inline-block';
    
    // 发送带类型参数的AJAX请求到后端
    fetch(`/get-random-word-break-errors2/?type=${errorType}`, {
        method: 'GET',
        headers: {
            'X-CSRFToken': csrftoken
        }
    })
   .then(response => response.json())
   .then(data => {
        questionHistorya.push(data);
        // 清空之前的题目
        const questionContainer = document.getElementById('question-container');
        const articleTitle = document.getElementById('titleh3');
        const articleContent = document.getElementById('article-content');
        
        if (questionContainer) {
            questionContainer.innerHTML = '';
            const questionDiv = document.createElement('div');
            questionDiv.innerHTML = `
                <p>${data.content}</p>
            `;
            questionContainer.appendChild(questionDiv);
            document.getElementById('question-container').style.display = 'block';
            
            if (articleContent) {
                articleContent.style.display = 'none';
            }
            if (articleTitle) {
                articleTitle.style.display = 'none';
            }
        }
    })
   .catch(error => console.error('Error:', error));
}

function showPreviousQuestiona() {
    console.log("111222");
    if (questionHistorya.length > 1) {
        // 从历史记录数组中移除当前显示的题目（最后一个）
        questionHistorya.pop(); 
        const previousQuestion = questionHistorya[questionHistorya.length - 1];
        const questionContainer = document.getElementById('question-container');
        if (questionContainer) {
            questionContainer.innerHTML = '';
            const questionDiv = document.createElement('div');
            questionDiv.innerHTML = `
                <p>${previousQuestion.content}</p>
            `;
            questionContainer.appendChild(questionDiv);
        }
    }
}

function daicierror() {
    getWordBreakError('daici'); // 代词
}

function liancierror() {
    getWordBreakError('lianci'); // 连词
}

function fucierror() {
    getWordBreakError('fuci'); // 副词
}

function liangcierror() {
    getWordBreakError('liangci'); // 量词
}

// document.getElementById('daunci').addEventListener('click', dauncierror);
document.getElementById('lianci').addEventListener('click', liancierror);
document.getElementById('fuci').addEventListener('click', fucierror);
document.getElementById('daici').addEventListener('click', daicierror);
document.getElementById('liangci').addEventListener('click', liangcierror);
document.getElementById('lastone1').addEventListener('click', showPreviousQuestiona);
document.getElementById('nextone1').addEventListener('click', dauncierror);
//-------------------------------------------------------------------------------------------------------------------------------------------------
let questionHistoryb = [];
function huanhangerror() {
    document.getElementById('tiaohang').style.display = 'none';
    document.getElementById('huanhang').style.display = 'none';
    document.getElementById('daunci').style.display = 'none';
    document.getElementById('tianzi').style.display = 'none';
    document.getElementById('tongyici').style.display = 'none';
    document.getElementById('lastone2').style.display = 'inline-block';
    document.getElementById('nextone2').style.display = 'inline-block';
    document.getElementById('onemore2').style.display = 'inline-block';
    document.getElementById('back2').style.display = 'inline-block';
    console.log("2");
    // 发送 AJAX 请求到后端
    fetch('/get-random-line-break-errors/', {
        method: 'GET',
        headers: {
            'X-CSRFToken': csrftoken
        }
    })
   .then(response => response.json())
   .then(data => {
        questionHistoryb.push(data);
        // 清空之前的题目
        const questionContainer = document.getElementById('question-container');
        const articleTitle = document.getElementById('titleh3'); // 使用类选择器获取 title 元素
        const articleContent = document.getElementById('article-content'); // 获取要隐藏的元素
        if (questionContainer) {
            questionContainer.innerHTML = '';
            // 因为现在 data 是一个对象，直接处理这个对象
            const questionDiv = document.createElement('div');
            questionDiv.innerHTML = `
                <p>${data.content}</p>
            `;
            questionContainer.appendChild(questionDiv);
            document.getElementById('question-container').style.display = 'block';
            if (articleContent) {
                articleContent.style.display = 'none';
            }

            if (articleTitle) {
                articleTitle.style.display = 'none';
            }
        }
    })
   .catch(error => console.error('Error:', error));
}
function showPreviousQuestionb() {
    console.log("222333")
    if (questionHistoryb.length > 1) {
        // 从历史记录数组中移除当前显示的题目（最后一个）
        questionHistoryb.pop(); 
        const previousQuestion = questionHistoryb[questionHistoryb.length - 1];
        const questionContainer = document.getElementById('question-container');
        if (questionContainer) {
            questionContainer.innerHTML = '';
            const questionDiv = document.createElement('div');
            questionDiv.innerHTML = `
                <p>${previousQuestion.content}</p>
            `;
            questionContainer.appendChild(questionDiv);
        }
    }
}
document.getElementById('huanhang').addEventListener('click', huanhangerror);
document.getElementById('lastone2').addEventListener('click', showPreviousQuestionb);
document.getElementById('nextone2').addEventListener('click', huanhangerror);
//-------------------------------------------------------------------------------------------------------------------------------------------------
let questionHistoryc = [];
function tianzierror() {
    document.getElementById('tiaohang').style.display = 'none';
    document.getElementById('huanhang').style.display = 'none';
    document.getElementById('daunci').style.display = 'none';
    document.getElementById('tianzi').style.display = 'none';
    document.getElementById('tongyici').style.display = 'none';
    document.getElementById('lastone3').style.display = 'inline-block';
    document.getElementById('nextone3').style.display = 'inline-block';
    document.getElementById('onemore3').style.display = 'inline-block';
    document.getElementById('back3').style.display = 'inline-block';
    console.log("3");
    // 发送 AJAX 请求到后端
    fetch('/get-random-missing-word-errors/', {
        method: 'GET',
        headers: {
            'X-CSRFToken': csrftoken
        }
    })
   .then(response => response.json())
   .then(data => {
        questionHistoryc.push(data);
        // 清空之前的题目
        const questionContainer = document.getElementById('question-container');
        const articleTitle = document.getElementById('titleh3'); // 使用类选择器获取 title 元素
        const articleContent = document.getElementById('article-content'); // 获取要隐藏的元素
        if (questionContainer) {
            questionContainer.innerHTML = '';
            // 因为现在 data 是一个对象，直接处理这个对象
            const questionDiv = document.createElement('div');
            questionDiv.innerHTML = `
                <p>${data.content}</p>
            `;
            questionContainer.appendChild(questionDiv);
            document.getElementById('question-container').style.display = 'block';
            if (articleContent) {
                articleContent.style.display = 'none';
            }

            if (articleTitle) {
                articleTitle.style.display = 'none';
            }
        }
    })
   .catch(error => console.error('Error:', error));
}
function showPreviousQuestionc() {
    console.log("333444")
    if (questionHistoryc.length > 1) {
        // 从历史记录数组中移除当前显示的题目（最后一个）
        questionHistoryc.pop(); 
        const previousQuestion = questionHistoryc[questionHistoryc.length - 1];
        const questionContainer = document.getElementById('question-container');
        if (questionContainer) {
            questionContainer.innerHTML = '';
            const questionDiv = document.createElement('div');
            questionDiv.innerHTML = `
                <p>${previousQuestion.content}</p>
            `;
            questionContainer.appendChild(questionDiv);
        }
    }
}
document.getElementById('tianzi').addEventListener('click', tianzierror);
document.getElementById('lastone3').addEventListener('click', showPreviousQuestionc);
document.getElementById('nextone3').addEventListener('click', tianzierror);
