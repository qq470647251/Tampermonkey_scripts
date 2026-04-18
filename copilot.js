// ==UserScript==
// @name         Copilot导航
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  自动生成可搜索导航，支持更新、滚动到顶部/底部，并实时适配页面内容
// @author       zeng
// @match        https://copilot.microsoft.com/chats/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';

    // 创建一个包裹导航和按钮的容器
    const wrapper = document.createElement("div");
    wrapper.id = "nav-wrapper";
    Object.assign(wrapper.style, {
        position: "fixed",
        top: "50%",
        right: "0",
        transform: "translateY(-50%)",
        zIndex: "9999",
        width: "16%", // 设置包裹容器的宽度为16%
        display: "flex",
        flexDirection: "column",
        alignItems: "stretch", // 确保导航容器和按钮都拉伸以填满宽度
        background: "#f0f0f0",
        borderLeft: "1px solid #ccc",
        boxShadow: "-2px 0 5px rgba(0,0,0,0.1)"
    });
    document.body.prepend(wrapper);

    // 创建导航容器
    const navContainer = document.createElement("ul");
    navContainer.id = "dynamic-nav";
    Object.assign(navContainer.style, {
        width: "100%", // 设置导航容器的宽度为100%
        listStyleType: "none", // 移除默认的列表样式
        padding: "0",
        margin: "0",
        background: "#f0f0f0",
        fontFamily: "Arial, sans-serif",
        borderLeft: "1px solid #ccc",
        boxShadow: "-2px 0 5px rgba(0,0,0,0.1)",
        maxHeight: "60vh",
        overflowY: "auto"
    });
    wrapper.appendChild(navContainer);

    // 创建搜索框
    const searchInput = document.createElement("input");
    searchInput.id = "search-input";
    searchInput.type = "search";
    searchInput.placeholder = "搜索标题...";
    Object.assign(searchInput.style, {
        width: "100%",
        boxSizing: "border-box",
        padding: "8px 10px",
        margin: "0 0 10px 0",
        fontFamily: "Arial, sans-serif",
        border: "1px solid #ccc",
        borderRadius: "4px"
    });
    searchInput.addEventListener("input", buildNav);
    wrapper.insertBefore(searchInput, navContainer);

    // 创建更新按钮
    const updateButton = document.createElement("button");
    updateButton.id = "update-button";
    updateButton.textContent = "更新导航";
    Object.assign(updateButton.style, {
        flexBasis: "40%",
        padding: "10px",
        margin: "0 5px",
        fontFamily: "Arial, sans-serif",
        cursor: "pointer",
        border: "1px solid #ccc",
        backgroundColor: "#fff",
        boxShadow: "-2px 0 5px rgba(0,0,0,0.1)"
    });
    updateButton.addEventListener("click", buildNav);

    // 创建按钮容器
    const buttonContainer = document.createElement("div");
    Object.assign(buttonContainer.style, {
        display: "flex",
        justifyContent: "space-between",
        width: "100%",
        margin: "10px 0 0 0"
    });

    // 创建左侧按钮（跳转到顶部）
    const leftButton = document.createElement("button");
    leftButton.textContent = "顶部";
    Object.assign(leftButton.style, {
        flexBasis: "30%",
        padding: "10px",
        fontFamily: "Arial, sans-serif",
        cursor: "pointer",
        border: "1px solid #ccc",
        backgroundColor: "#fff",
        boxShadow: "-2px 0 5px rgba(0,0,0,0.1)",
        marginRight: "5px"
    });
    leftButton.addEventListener("click", () => {
        navContainer.scrollTop = 0;
    });
    buttonContainer.appendChild(leftButton);

    // 添加更新按钮
    buttonContainer.appendChild(updateButton);

    // 创建右侧按钮（跳转到底部）
    const rightButton = document.createElement("button");
    rightButton.textContent = "底部";
    Object.assign(rightButton.style, {
        flexBasis: "30%",
        padding: "10px",
        fontFamily: "Arial, sans-serif",
        cursor: "pointer",
        border: "1px solid #ccc",
        backgroundColor: "#fff",
        boxShadow: "-2px 0 5px rgba(0,0,0,0.1)",
        marginLeft: "5px"
    });
    rightButton.addEventListener("click", () => {
        navContainer.scrollTop = navContainer.scrollHeight;
    });
    buttonContainer.appendChild(rightButton);

    wrapper.appendChild(buttonContainer);

    // 生成导航
    function buildNav() {
        navContainer.textContent = ""; // 清空旧导航
        const headings = Array.from(document.querySelectorAll('div[data-content="user-message"]'));
        const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
        const filteredHeadings = query
            ? headings.filter((heading) => heading.textContent.toLowerCase().includes(query))
            : headings;

        if (!filteredHeadings.length) {
            const noTitleItem = document.createElement("li");
            noTitleItem.textContent = query ? "未找到匹配结果" : "未找到任何标题";
            noTitleItem.style.padding = "8px 10px";
            noTitleItem.style.borderBottom = "1px solid #ccc";
            noTitleItem.style.color = "#555";
            noTitleItem.style.fontSize = "14px";
            noTitleItem.style.wordBreak = "break-word";
            navContainer.appendChild(noTitleItem);
            return;
        }

        filteredHeadings.forEach((heading, index) => {
            // 创建列表项
            const listItem = document.createElement("li");
            listItem.style.padding = "8px 10px";
            listItem.style.borderBottom = "1px solid #ccc";
            listItem.style.cursor = "pointer";
            listItem.style.color = "#007BFF";
            listItem.style.fontSize = "14px";
            listItem.style.wordBreak = "break-word";
            listItem.style.whiteSpace = "nowrap"; // 防止文本换行
            listItem.style.overflow = "hidden"; // 隐藏溢出的文本
            listItem.style.textOverflow = "ellipsis"; // 显示省略号

            // 设置编号和文本内容
            const text = heading.textContent.trim() || `未命名 ${index + 1}`;
            listItem.textContent = `${index + 1}. ${text}`;

            // 添加悬停事件以显示完整内容
            listItem.addEventListener("mouseover", () => {
                listItem.style.whiteSpace = "normal"; // 允许文本换行
                listItem.style.textOverflow = "clip"; // 显示完整内容
                listItem.style.textDecoration = "underline"; // 显示下划线
            });
            listItem.addEventListener("mouseout", () => {
                listItem.style.whiteSpace = "nowrap"; // 恢复不换行
                listItem.style.textOverflow = "ellipsis"; // 显示省略号
                listItem.style.textDecoration = "none"; // 移除下划线
            });

            // 添加点击事件
            listItem.addEventListener("click", () => {
                heading.closest(".group\\/user-message").scrollIntoView({ behavior: "smooth", block: "start" });
            });

            navContainer.appendChild(listItem);
        });
    }

    // 初始生成
    buildNav();
})();
