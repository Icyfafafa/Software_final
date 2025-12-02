document.addEventListener('DOMContentLoaded', function () {
    // 处理密码显示切换
    const togglePassword = document.getElementById('togglePassword');
    const passwordVisible = document.getElementById('password-visible');

    if (togglePassword && passwordVisible) {
        togglePassword.addEventListener('click', function () {
            if (passwordVisible.style.display === 'none') {
                passwordVisible.style.display = 'inline';
                this.innerHTML = '&#9650;';
            } else {
                passwordVisible.style.display = 'none';
                this.innerHTML = '&#9632;';
            }
        });
    } else {
        console.error('未能正确获取密码相关的DOM元素');
    }

    // 获取 CSRF 令牌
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

    // 处理目录条点击事件
    $('#toc-list li').click(function () {
        const articleId = $(this).data('article-id');
        $.ajax({
            url: `/get_article_content/${articleId}/`,
            method: 'GET',
            headers: {
                'X-CSRFToken': csrftoken
            },
            success: function (response) {
                    // 判断学习前后的准确率是否都为 0
                    if (response.pre_study_accuracy === 0 && response.post_study_accuracy === 0) {
                        alert('该文章尚未学习');
                        return; // 阻止后续显示文章内容的操作
                    }
                $('#titleh3').text(response.article_title);
                $('#article-content').html('');
                response.article_content.forEach(function (content) {
                    const line = `<div class="paragraph-container">
                        <div class="line-container ${content.is_first_line? 'first-line-of-para' : ''}">
                            <span class="line-text">${content.content}</span>
                            <button class="line-adjust-btn" style="display: none;">↴</button>
                        </div>
                    </div>`;
                    $('#article-content').append(line);
                });
                alert(`学习前准确率: ${response.pre_study_accuracy}\n学习后准确率: ${response.post_study_accuracy}`);
            },
            error: function (error) {
                console.error('请求出错:', error);
            }
        });
    });

    // 文章分页相关代码
    const articleBox = document.getElementById('article-box');
    const lineContainers = Array.from(articleBox.querySelectorAll('.line-container'));

    let currentPage = 0;
    let pages = [];
    let isCalculating = false;
    let lineSpacingIndex = 0;
    const fixedLineHeights = [16, 24, 32, 40];
    const lineSpacingArray = [5, 3, 2, 1];
    const aa = [33.8, 44, 73, 110];
    // 新增数组，用于记录每一行的行间距
    const lineSpacingPerLine = new Array(lineContainers.length).fill(1);
    console.log('articleBox:', articleBox); 
    console.log('lineContainers:', lineContainers); 

    // 精确分页计算
    function calculatePages() {
        if (isCalculating) return;
        isCalculating = true;

        pages = [[]];
        let currentHeight = 0;
        const maxHeight = 440;
        // console.log('开始计算分页，最大高度: ', maxHeight);
        lineContainers.forEach((container, index) => {
            const currentSpacing = lineSpacingPerLine[index];
            const lineHeightIndex = Math.min(Math.floor(currentSpacing) - 1, fixedLineHeights.length - 1);
            const lineHeight = aa[lineHeightIndex];
            if (currentHeight + lineHeight > maxHeight) {
                if (pages[pages.length - 1].length === 0) {
                    pages[pages.length - 1].push(container);
                    currentHeight = lineHeight;
                } else {
                    pages.push([container]);
                    currentHeight = lineHeight;
                }
                // console.log(`第 ${index} 行触发分页，当前页数: ${pages.length}`);
            } else {
                pages[pages.length - 1].push(container);
                currentHeight += lineHeight;
                // console.log(`第 ${index} 行添加到当前页，当前页累计高度: ${currentHeight}px`);
            }
        });

        console.log('计算后的 pages 数组:', pages); 

        document.querySelector('.pagination-btns').style.display =
            pages.length > 1? 'flex' : 'none';

        showPage(currentPage);
        isCalculating = false;
    }

    // 显示指定页
    function showPage(pageIndex) {
        // console.log(`尝试显示第 ${pageIndex} 页`);
        lineContainers.forEach(c => c.style.display = 'none');
        pages[pageIndex].forEach(c => c.style.display = 'block');
        currentPage = pageIndex;
        articleBox.scrollTop = 0;
        console.log(`成功显示第 ${pageIndex} 页，该页行数: ${pages[pageIndex].length}`);
    }

    // 分页按钮功能
    window.prevPage = () => {
        if (currentPage > 0) {
            console.log('当前页:', currentPage); // 添加这一行
            showPage(currentPage - 1);
            console.log('更新后的当前页:', currentPage); // 添加这一行
        }    
    };
    window.nextPage = () => {
        if (currentPage < pages.length - 1) {
            console.log('当前页:', currentPage); // 添加这一行
            showPage(currentPage + 1);
            console.log('更新后的当前页:', currentPage); // 添加这一行
        }
    };

    // 增强的行间距调整
    document.querySelectorAll('.line-adjust-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            const startIndex = lineContainers.indexOf(this.closest('.line-container'));
            const currentSpacing = lineSpacingArray[lineSpacingIndex];
            // console.log(`点击按钮，起始索引: ${startIndex}，当前行间距倍数: ${currentSpacing}`);
            for (let i = startIndex + 1; i < lineContainers.length; i++) {
                lineSpacingPerLine[i] = currentSpacing;
                const container = lineContainers[i];
                container.style.lineHeight = currentSpacing + 'em';
                const btnInContainer = container.querySelector('.line-adjust-btn');
                if (btnInContainer) {
                    btnInContainer.style.lineHeight = currentSpacing + 'em';
                }
                // console.log(`设置第 ${i} 行的行间距倍数为: ${currentSpacing}`);
            }

            // for(let i = 0 ; i < lineSpacingPerLine.length ; i++)
            //     console.log(i,lineSpacingPerLine[i]);
            // console.log("------------------------------------------------------------");
            lineSpacingIndex++;
            if (lineSpacingIndex >= lineSpacingArray.length) {
                lineSpacingIndex = 0;
            }

            setTimeout(() => {
                calculatePages();
                showPage(Math.min(currentPage, pages.length - 1));
            }, 150);
        });
    });

    // 初始化
    calculatePages();
    let resizeTimer;
    window.addEventListener('resize', () => {
        // console.log('窗口大小改变，开始处理');
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            lineContainers.forEach(c => c.style.lineHeight = '');
            lineSpacingPerLine.fill(1);
            // console.log('重置行间距，所有行间距倍数设为 1');
            calculatePages();
            // console.log('窗口大小改变后重新计算分页完成');
        }, 300);
    });
});
