# Code Compiler

**Code Compiler** is a lightweight, high-performance, browser-based code editor that allows you to write, edit, and preview HTML, CSS, and JavaScript in real-time. Designed with a focus on speed, usability, and SEO, it serves as a powerful tool for quick prototyping, learning web development, or testing snippets without setting up a complex local environment.

## 🚀 Key Features

*   **Real-time Preview**: Instantly see your changes in a sandboxed iframe as you type. The preview updates with a slight debounce to ensure performance.
*   **Multi-Tab Editor**: Separate, dedicated tabs for HTML, CSS, and JavaScript editing, keeping your workspace clean and organized.
*   **Syntax Highlighting**: Powered by **CodeMirror**, providing professional-grade syntax highlighting for all three languages.
*   **Intelligent Editing**:
    *   **Auto-close Tags**: Automatically closes HTML tags (e.g., typing `<div>` yields `<div></div>`).
    *   **Auto-close Brackets**: Automatically closes parentheses, braces, and brackets in CSS and JS.
    *   **Match Brackets**: Highlights matching brackets to help you navigate complex code.
    *   **Code Folding**: Support for folding code blocks (XML/HTML).
*   **Theme Support**: Toggle between a sleek **Dark Mode** (Dracula theme) and a crisp **Light Mode** to suit your environment and eye comfort.
*   **Performance Optimized**:
    *   **Lazy Loading**: The heavy editor resources (CodeMirror scripts and styles) are loaded lazily *after* the initial page load, ensuring near-instant startup.
    *   **Iframe Optimization**: The preview iframe utilizes `loading="lazy"` to respect browser resource prioritization.
*   **Download & Reset**:
    *   **Export**: One-click download of your work as a single `index.html` file, combining your HTML, CSS, and JS.
    *   **Reset**: Quickly clear all editors to start fresh.
*   **SEO Optimized**: The application is optimized with meta descriptions, keywords, and Open Graph tags for better visibility and social sharing.

## 🛠️ Technologies Used

*   **HTML5 & CSS3**: The core structure and styling of the application.
*   **JavaScript (ES6+)**: Handles the application logic, event listeners, and dynamic resource loading.
*   **[CodeMirror](https://codemirror.net/5/) (v5.65.16)**: The versatile text editor engine embedded via CDN.
    *   Modes: `htmlmixed`, `css`, `javascript`
    *   Addons: `matchbrackets`, `closebrackets`, `closetag`, `fold`
*   **Playwright**: Used for automated frontend verification and testing.

## 📦 Installation & Getting Started

Since **Code Compiler** is a single-file application, installation is incredibly simple.

### Option 1: Open Directly
1.  Download the `html-export (1).html` file.
2.  Double-click it to open it in any modern web browser (Chrome, Firefox, Safari, Edge).
3.  Start coding!

### Option 2: Serve Locally (Recommended)
For the best experience (and to avoid some strictly restrictive local file security policies in some browsers), you can serve the file using a simple HTTP server.

**Using Python:**
```bash
# Run this command in the directory containing the file
python3 -m http.server 8000
```
Then navigate to `http://localhost:8000/html-export%20(1).html` in your browser.

**Using Node.js (http-server):**
```bash
npx http-server .
```

## 📖 Usage Guide

1.  **Writing Code**:
    *   Click the **HTML**, **CSS**, or **JS** tabs to switch contexts.
    *   Type your code. The editors support standard shortcuts.
2.  **Previewing**:
    *   The panel on the right (or bottom on mobile) displays the result.
    *   It updates automatically a few milliseconds after you stop typing.
3.  **Changing Theme**:
    *   Click the **Light Mode / Dark Mode** button in the header to toggle the appearance.
4.  **Exporting**:
    *   Click **Download HTML** in the footer. Your browser will download an `index.html` file containing your combined code.

## 📁 Project Structure

This project is self-contained in a single file for maximum portability, but logically it is structured as:

*   **Header**: Title and Theme Toggle.
*   **Main Container**:
    *   **Editor Section**: Contains tab controls and three hidden/visible textareas converted to CodeMirror instances.
    *   **Preview Section**: A sandboxed `<iframe>` that renders the user's input.
*   **Footer**: Action buttons (Download, Reset).
*   **Embedded Scripts**:
    *   `initApp()`: Handles the lazy loading of CDN resources.
    *   `initializeEditors()`: Configures CodeMirror and event listeners.
    *   `updatePreview()`: Compiles the code and injects it into the iframe.

## 🤝 Contributing

Contributions are welcome! If you'd like to improve Code Compiler:

1.  Fork the repository.
2.  Create a new branch (`git checkout -b feature/AmazingFeature`).
3.  Make your changes.
4.  Commit your changes (`git commit -m 'Add some AmazingFeature'`).
5.  Push to the branch (`git push origin feature/AmazingFeature`).
6.  Open a Pull Request.

## 📄 License

This project is open-source and available for personal and educational use.

---
*Built with ❤️ for developers.*
