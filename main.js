// Extended tree data với nhiều folders và files như yêu cầu
const tree = [
    {
        type: "folder",
        name: "src",
        children: [
            {
                type: "folder",
                name: "components",
                children: [
                    { type: "file", name: "Header.js" },
                    { type: "file", name: "Footer.js" },
                    { type: "file", name: "Navbar.js" },
                ],
            },
            {
                type: "folder",
                name: "pages",
                children: [
                    { type: "file", name: "Home.js" },
                    { type: "file", name: "About.js" },
                ],
            },
            { type: "file", name: "index.js" },
            { type: "file", name: "App.js" },
        ],
    },
    {
        type: "folder",
        name: "public",
        children: [
            { type: "file", name: "index.html" },
            { type: "file", name: "favicon.ico" },
            { type: "file", name: "manifest.json" },
        ],
    },
    {
        type: "folder",
        name: "assets",
        children: [
            {
                type: "folder",
                name: "images",
                children: [
                    { type: "file", name: "logo.png" },
                    { type: "file", name: "background.jpg" },
                ],
            },
            {
                type: "folder",
                name: "styles",
                children: [
                    { type: "file", name: "main.css" },
                    { type: "file", name: "responsive.css" },
                ],
            },
            { type: "file", name: "fonts.css" },
        ],
    },
    {
        type: "folder",
        name: "utils",
        children: [
            { type: "file", name: "helpers.js" },
            { type: "file", name: "constants.js" },
            { type: "file", name: "api.js" },
        ],
    },
    {
        type: "folder",
        name: "hooks",
        children: [
            { type: "file", name: "useAuth.js" },
            { type: "file", name: "useLocalStorage.js" },
        ],
    },
    {
        type: "folder",
        name: "context",
        children: [
            {
                type: "folder",
                name: "providers",
                children: [
                    { type: "file", name: "AuthProvider.js" },
                    { type: "file", name: "ThemeProvider.js" },
                ],
            },
            { type: "file", name: "AppContext.js" },
        ],
    },
    {
        type: "folder",
        name: "services",
        children: [
            { type: "file", name: "userService.js" },
            { type: "file", name: "dataService.js" },
        ],
    },
    {
        type: "folder",
        name: "tests",
        children: [
            {
                type: "folder",
                name: "unit",
                children: [
                    { type: "file", name: "Header.test.js" },
                    { type: "file", name: "utils.test.js" },
                ],
            },
            { type: "file", name: "setup.js" },
        ],
    },
    {
        type: "folder",
        name: "config",
        children: [
            { type: "file", name: "webpack.config.js" },
            { type: "file", name: "babel.config.js" },
        ],
    },
    {
        type: "folder",
        name: "empty-folder",
        children: [], // Thư mục trống như yêu cầu
    },
    // Files trong root như yêu cầu
    { type: "file", name: "package.json" },
    { type: "file", name: "README.md" },
    { type: "file", name: ".gitignore" },
    { type: "file", name: "yarn.lock" },
    { type: "file", name: "LICENSE" },
];

class TreeManager {
    constructor() {
        this.selectedItem = null;
        this.contextMenuItem = null;
        this.expandedFolders = new Set();
        this.sidebar = document.getElementById("sidebar");
        this.contextMenu = document.getElementById("contextMenu");

        this.init();
    }

    init() {
        this.render();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Context menu events
        document.getElementById("renameItem").addEventListener("click", () => {
            this.renameItem();
            this.hideContextMenu();
        });

        document.getElementById("deleteItem").addEventListener("click", () => {
            this.deleteItem();
            this.hideContextMenu();
        });

        // Hide context menu when clicking elsewhere
        document.addEventListener("click", (e) => {
            if (!this.contextMenu.contains(e.target)) {
                this.hideContextMenu();
            }
        });

        // Prevent context menu on right click outside tree
        document.addEventListener("contextmenu", (e) => {
            if (!this.sidebar.contains(e.target)) {
                e.preventDefault();
            }
        });
    }

    render() {
        this.sidebar.innerHTML = "";
        this.renderTree(tree, this.sidebar, 0);
    }

    renderTree(items, container, level) {
        items.forEach((item, index) => {
            const element = this.createTreeItem(item, level, index);
            container.appendChild(element);

            if (item.type === "folder") {
                const childrenContainer = document.createElement("div");
                childrenContainer.className = `children ${this.expandedFolders.has(item.name + level) ? "" : "collapsed"}`;

                if (item.children && item.children.length > 0) {
                    this.renderTree(item.children, childrenContainer, level + 1);
                } else {
                    // Hiển thị thông báo cho thư mục trống
                    const emptyDiv = document.createElement("div");
                    emptyDiv.className = "empty-folder";
                    emptyDiv.textContent = "Empty folder";
                    childrenContainer.appendChild(emptyDiv);
                }

                container.appendChild(childrenContainer);
            }
        });
    }

    createTreeItem(item, level, index) {
        const div = document.createElement("div");
        div.className = "tree-item";
        div.dataset.type = item.type;
        div.dataset.name = item.name;
        div.dataset.level = level;
        div.dataset.index = index;

        // Indent
        for (let i = 0; i < level; i++) {
            const indent = document.createElement("div");
            indent.className = "indent";
            div.appendChild(indent);
        }

        // Arrow for folders
        if (item.type === "folder") {
            const arrow = document.createElement("span");
            arrow.className = `arrow ${this.expandedFolders.has(item.name + level) ? "rotated" : ""}`;
            arrow.textContent = "▶";
            div.appendChild(arrow);
        } else {
            const spacer = document.createElement("div");
            spacer.style.width = "14px";
            div.appendChild(spacer);
        }

        // Icon
        const icon = document.createElement("div");
        icon.className = `icon ${item.type === "folder" ? "folder-icon" : "file-icon"}`;

        if (item.type === "folder") {
            icon.textContent = this.expandedFolders.has(item.name + level) ? "📂" : "📁";
        } else {
            icon.textContent = this.getFileIcon(item.name);
        }

        div.appendChild(icon);

        // Name
        const name = document.createElement("span");
        name.className = "item-name";
        name.textContent = item.name;
        div.appendChild(name);

        // Event listeners
        div.addEventListener("click", (e) => {
            e.stopPropagation();
            this.selectItem(div, item, level);
        });

        div.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.showContextMenu(e, div, item, level);
        });

        return div;
    }

    getFileIcon(filename) {
        const ext = filename.split(".").pop()?.toLowerCase();
        const iconMap = {
            js: "📜",
            html: "🌐",
            css: "🎨",
            json: "📋",
            md: "📝",
            png: "🖼️",
            jpg: "🖼️",
            ico: "🖼️",
            lock: "🔒",
        };
        return iconMap[ext] || "📄";
    }

    selectItem(element, item, level) {
        // Remove previous selection
        if (this.selectedItem) {
            this.selectedItem.classList.remove("selected");
        }

        // Set new selection
        element.classList.add("selected");
        this.selectedItem = element;

        // Toggle folder if it's a folder
        if (item.type === "folder") {
            this.toggleFolder(item.name + level);
            this.render();

            // Restore selection after re-render
            const newElement = this.findElementByData(item.name, item.type, level);
            if (newElement) {
                newElement.classList.add("selected");
                this.selectedItem = newElement;
            }
        }
    }

    findElementByData(name, type, level) {
        return document.querySelector(`.tree-item[data-name="${name}"][data-type="${type}"][data-level="${level}"]`);
    }

    toggleFolder(folderId) {
        if (this.expandedFolders.has(folderId)) {
            this.expandedFolders.delete(folderId);
        } else {
            this.expandedFolders.add(folderId);
        }
    }

    showContextMenu(event, element, item, level) {
        this.contextMenuItem = { element, item, level };

        this.contextMenu.style.display = "block";
        this.contextMenu.style.left = `${event.pageX}px`;
        this.contextMenu.style.top = `${event.pageY}px`;

        // Adjust position if menu goes off screen
        const rect = this.contextMenu.getBoundingClientRect();
        if (rect.right > window.innerWidth) {
            this.contextMenu.style.left = `${event.pageX - rect.width}px`;
        }
        if (rect.bottom > window.innerHeight) {
            this.contextMenu.style.top = `${event.pageY - rect.height}px`;
        }
    }

    hideContextMenu() {
        this.contextMenu.style.display = "none";
        this.contextMenuItem = null;
    }

    renameItem() {
        if (!this.contextMenuItem) return;

        const { element, item } = this.contextMenuItem;
        const nameSpan = element.querySelector(".item-name");
        const originalName = nameSpan.textContent;

        // Create input
        const input = document.createElement("input");
        input.type = "text";
        input.className = "rename-input";
        input.value = originalName;

        // Replace name with input
        nameSpan.style.display = "none";
        element.appendChild(input);
        input.focus();
        input.select();

        const finishRename = (save = false) => {
            if (save && input.value.trim() && input.value.trim() !== originalName) {
                // Update the item name in data structure
                this.updateItemName(item, input.value.trim());
                nameSpan.textContent = input.value.trim();
            }

            element.removeChild(input);
            nameSpan.style.display = "";
        };

        input.addEventListener("blur", () => finishRename(true));
        input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                finishRename(true);
            } else if (e.key === "Escape") {
                e.preventDefault();
                finishRename(false);
            }
        });
    }

    updateItemName(targetItem, newName) {
        // This is a simplified update - in a real app you'd update the data structure
        targetItem.name = newName;
    }

    deleteItem() {
        if (!this.contextMenuItem) return;

        const { item } = this.contextMenuItem;
        const confirmed = confirm(`Are you sure you want to delete "${item.name}"?`);

        if (confirmed) {
            // Remove from data structure
            this.removeItemFromTree(tree, item);
            this.render();
            this.selectedItem = null;
        }
    }

    removeItemFromTree(items, targetItem) {
        for (let i = 0; i < items.length; i++) {
            if (items[i] === targetItem) {
                items.splice(i, 1);
                return true;
            }
            if (items[i].children) {
                if (this.removeItemFromTree(items[i].children, targetItem)) {
                    return true;
                }
            }
        }
        return false;
    }
}

// Initialize the tree manager when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
    new TreeManager();
});
