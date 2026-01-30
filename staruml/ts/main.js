const app = require("app");
const menuManager = require("menu");
const codegen = require("./codegen/typescript-generator");

function init() {
  // Register command
  app.commands.register("typescript.generate", codegen.generate);

  // Add menu item under Tools → TypeScript → Generate Code
  let toolsMenu = menuManager.getMenu("tools");
  let tsMenu = toolsMenu.addMenuItem(new menuManager.MenuItem({
    label: "TypeScript",
    id: "typescript-menu"
  }));

  tsMenu.addMenuItem(new menuManager.MenuItem({
    label: "Generate TypeScript Code",
    id: "typescript-generate-menu",
    command: "typescript.generate"
  }));
}

exports.init = init;
