const beginReadButton = document.getElementById('beginread');
const beginReadButton2 = document.getElementById('begin');
const endReadButton = document.getElementById('endread');
const endButton = document.getElementById('end');
const reReadButton = document.getElementById('reread');
const stopReadButton = document.getElementById('stopread');
const continueReadButton = document.getElementById('continueread');
const againButton = document.getElementById('again');
// const playAudioButton = document.getElementById('playaudio');
// const recordingAudioPlayer = document.getElementById('recordingAudio');
const accuracyElement = document.getElementById('accurcy');

let mediaRecorder;
let recordedChunks = [];
let recordedBlob;

// 请求麦克风权限
navigator.mediaDevices.getUserMedia({ audio: true })
    .then((stream) => {
        mediaRecorder = new MediaRecorder(stream);

        // 处理录制的数据块
        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                recordedChunks.push(event.data);
            }
        };

        // 录音停止时的处理
        mediaRecorder.onstop = () => {
            recordedBlob = new Blob(recordedChunks, { type: 'audio/wav' });
            // recordingAudioPlayer.src = URL.createObjectURL(recordedBlob);

            const formData = new FormData();
            formData.append('audio_file', recordedBlob,'recording.wav');
            // 获取当前日期
            const currentDate = new Date().toISOString().split('T')[0];
            formData.append('recording_date', currentDate);

            // 获取 CSRF 令牌
            const csrftoken = getCookie('csrftoken');

            // 发送请求到后端
            fetch('/upload_audio/', {
                method: 'POST',
                headers: {
                    'X-CSRFToken': csrftoken
                },
                body: formData
            })
           .then((response) => {
                if (response.ok) {
                    return response.json();
                }
                throw new Error('请求失败');
            })
           .then((data) => {
                const accuracy = data.accuracy;
                // 使用 toFixed() 方法保留一位小数
                const formattedAccuracy = parseFloat(accuracy).toFixed(1);
                accuracyElement.textContent = `正确率: ${formattedAccuracy}%`;
                // 这里根据点击的按钮决定保存为学习前还是学习后正确率
                if (currentButton === endReadButton) {
                    saveAccuracyToServer(accuracy, 'pre_study_accuracy');
                } else if (currentButton === endButton) {
                    saveAccuracyToServer(accuracy, 'post_study_accuracy');
                }
            })
           .catch((error) => {
                console.error('请求出错:', error);
            });
        };
    })
    .catch((error) => {
        console.error('无法访问麦克风:', error);
    });

let currentButton;
// 开始录音
beginReadButton.addEventListener('click', () => {
    if (mediaRecorder && mediaRecorder.state === 'inactive') {
        console.log("begin");
        recordedChunks = [];
        mediaRecorder.start();
    }
});

beginReadButton2.addEventListener('click', () => {
    if (mediaRecorder && mediaRecorder.state === 'inactive') {
        console.log("begin");
        recordedChunks = [];
        mediaRecorder.start();
    }
});

// 结束录音（保存为学习前正确率）
endReadButton.addEventListener('click', () => {
    if (mediaRecorder && mediaRecorder.state ==='recording') {
        currentButton = endReadButton;
        mediaRecorder.stop();
    }
});

// 结束（保存为学习后正确率）
endButton.addEventListener('click', () => {
    if (mediaRecorder && mediaRecorder.state ==='recording') {
        currentButton = endButton;
        mediaRecorder.stop();
    }
});

// 重新录音
reReadButton.addEventListener('click', () => {
    if (mediaRecorder) {
        if (mediaRecorder.state ==='recording') {
            mediaRecorder.stop();
        }
        recordedChunks = [];
        mediaRecorder.start();
    }
});

againButton.addEventListener('click', () => {
    if (mediaRecorder) {
        if (mediaRecorder.state ==='recording') {
            mediaRecorder.stop();
        }
        recordedChunks = [];
        // 开始新的录音，但不触发发送请求到后端的逻辑
        setTimeout(() => {
            mediaRecorder.start();
        }, 100); // 短暂延迟确保状态更新
    }
});

// 暂停录音
stopReadButton.addEventListener('click', () => {
    if (mediaRecorder && mediaRecorder.state ==='recording') {
        mediaRecorder.pause();
    }
});

// 继续录音
continueReadButton.addEventListener('click', () => {
    if (mediaRecorder && mediaRecorder.state === 'paused') {
        mediaRecorder.resume();
    }
});

// 播放录制音频
// playAudioButton.addEventListener('click', () => {
//     if (recordedBlob) {
//         recordingAudioPlayer.play();
//     }
// });

// 保存正确率到服务器
function saveAccuracyToServer(accuracy, fieldName) {
    const csrftoken = getCookie('csrftoken');
    const userArticleInfo = {
        accuracy: accuracy,
        fieldName: fieldName
    };
    fetch('/save_accuracy/', {
        method: 'POST',
        headers: {
            'X-CSRFToken': csrftoken,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(userArticleInfo)
    })
   .then((response) => {
        if (response.ok) {
            return response.json();
        }
        throw new Error('保存正确率失败');
    })
   .then((data) => {
        console.log('保存成功:', data);
    })
   .catch((error) => {
        console.error('保存出错:', error);
    });
}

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