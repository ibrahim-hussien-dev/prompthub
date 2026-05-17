const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const querystring = require("node:querystring");

const server = http.createServer();

// -------------------------------------------------------
// Helper: reads all .txt files from promptFiles/ folder
// parses the content line by line, and returns an HTML
// string of prompt cards to inject into the home page
// -------------------------------------------------------
async function loadPrompts() {
    const folderPath = path.join(__dirname, "promptFiles");

    let allFiles;

    // try to read the folder — if it's empty or missing, return a message
    try {
        allFiles = await fs.readdir(folderPath);
    } catch (err) {
        return `<p class="no-prompts">No prompts shared yet. Be the first!</p>`;
    }

    // filter only .txt files just in case there's anything else in the folder
    const txtFiles = allFiles.filter((file) => file.endsWith(".txt"));

    if (txtFiles.length === 0) {
        return `<p class="no-prompts">No prompts shared yet. Be the first!</p>`;
    }

    let cardsHTML = "";

    // loop through each file, read it, extract the fields, build a card
    for (const file of txtFiles) {
        const filePath = path.join(folderPath, file);
        const fileContent = await fs.readFile(filePath, { encoding: "utf-8" });

        // split file into individual lines
        const lines = fileContent.split("\n");

        // extract each field by removing the label prefix
        // example line: "Username: ibrahim"  →  we split on ": " and take the second part
        let username = "Unknown";
        let title = "Untitled";
        let category = "General";
        let promptContent = "";
        let readingPrompt = false; // flag: are we past the "Prompt:" line?

        for (const line of lines) {
            if (line.startsWith("Username:")) {
                username = line.replace("Username:", "").trim();

            } else if (line.startsWith("Prompt Title:")) {
                title = line.replace("Prompt Title:", "").trim();

            } else if (line.startsWith("Category:")) {
                category = line.replace("Category:", "").trim();

            } else if (line.startsWith("Prompt:")) {
                // everything after this line is the actual prompt content
                readingPrompt = true;

            } else if (readingPrompt && line.trim() !== "") {
                promptContent += line + " ";
            }
        }

        // trim the content and show only a short preview (first 120 chars)
        promptContent = promptContent.trim();
        const preview = promptContent.length > 120
            ? promptContent.slice(0, 120) + "..."
            : promptContent;

        // build the card HTML string for this prompt
        cardsHTML += `
        <div class="prompt-card">
            <span class="tag">${category}</span>
            <h3>${title}</h3>
            <p>${preview}</p>
            <div class="card-footer">
                <span class="card-author">@ ${username}</span>
            </div>
        </div>`;
    }

    return cardsHTML;
}

server.listen(5000, () => {
    console.log("Server is running on http://localhost:5000");
});

server.on("request", async (req, res) => {

    // --- serve static CSS files ---
    if (req.url.endsWith(".css")) {
        try {
            const cssPath = path.join(__dirname, "assets", "css", path.basename(req.url));
            const cssFile = await fs.readFile(cssPath);
            res.setHeader("Content-Type", "text/css");
            res.write(cssFile);
            res.end();
        } catch (err) {
            res.statusCode = 404;
            res.end("CSS file not found.");
        }
        return;
    }

    // --- serve static JS files ---
    if (req.url.endsWith(".js") && req.url !== "/server.js") {
        try {
            const jsPath = path.join(__dirname, "assets", "js", path.basename(req.url));
            const jsFile = await fs.readFile(jsPath);
            res.setHeader("Content-Type", "application/javascript");
            res.write(jsFile);
            res.end();
        } catch (err) {
            res.statusCode = 404;
            res.end("JS file not found.");
        }
        return;
    }

    // --- serve images ---
    if (req.url.endsWith(".png") || req.url.endsWith(".jpg") || req.url.endsWith(".svg")) {
        try {
            const imgPath = path.join(__dirname, "assets", "images", path.basename(req.url));
            const imgFile = await fs.readFile(imgPath);
            res.setHeader("Content-Type", "image/png");
            res.write(imgFile);
            res.end();
        } catch (err) {
            res.statusCode = 404;
            res.end("Image not found.");
        }
        return;
    }

    // --- all HTML pages return text/html ---
    res.setHeader("Content-Type", "text/html");

    let viewFile = "";

    // --- routing ---
    if (req.url === "/" || req.url === "/home") {
        viewFile = "home.html";

    } else if (req.url === "/share" && req.method === "GET") {
        viewFile = "share.html";

    } else if (req.url === "/share" && req.method === "POST") {
        // collect POST body data
        let body = "";

        req.setEncoding("utf-8");

        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", async () => {
            try {
                // parse the form data
                const formData = querystring.parse(body);

                const username = formData.username || "unknown";
                const title = formData.title || "No Title";
                const category = formData.category || "General";
                const content = formData.content || "";

                // make sure the folder exists
                const folderPath = path.join(__dirname, "promptFiles");
                await fs.mkdir(folderPath, { recursive: true });

                // save file named after the username
                const filePath = path.join(folderPath, `${username}-prompt.txt`);

                const fileContent =
                    `Username: ${username}\n` +
                    `Prompt Title: ${title}\n` +
                    `Category: ${category}\n\n` +
                    `Prompt:\n${content}\n`;

                await fs.writeFile(filePath, fileContent);

                // redirect to success page
                res.statusCode = 302;
                res.setHeader("Location", "/submitted");
                res.end();

            } catch (err) {
                console.log("Error saving prompt:", err);
                res.statusCode = 500;
                res.end("Something went wrong while saving your prompt.");
            }
        });

        return; // stop here, response handled inside req.on("end")

    } else if (req.url === "/submitted") {
        viewFile = "submitted.html";

    } else {
        // 404 for unknown routes
        res.statusCode = 404;
        viewFile = "error.html";
    }

    // --- load and inject partials then send page ---
    try {
        const viewHtml = await fs.readFile(path.join(__dirname, "views", viewFile), { encoding: "utf-8" });
        const headerHtml = await fs.readFile(path.join(__dirname, "partials", "header.html"), { encoding: "utf-8" });
        const footerHtml = await fs.readFile(path.join(__dirname, "partials", "footer.html"), { encoding: "utf-8" });

        let fullPage = viewHtml
            .replace("{{HEADER}}", headerHtml)
            .replace("{{FOOTER}}", footerHtml);

        // inject dynamic prompt cards only on the home page
        if (viewFile === "home.html") {
            const promptsHTML = await loadPrompts();
            fullPage = fullPage.replace("{{PROMPTS}}", promptsHTML);
        }

        res.write(fullPage);

    } catch (err) {
        console.log("Error loading page:", err);
        res.statusCode = 500;
        res.end("500 - Internal Server Error");
    }

    res.end();
});

server.on("error", (err) => {
    console.log("Server error:", err);
});
