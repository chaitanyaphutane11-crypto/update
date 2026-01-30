const fs = require("fs");
const path = require("path");
const app = require("app");
const repository = require("core/repository");
const type = require("core/type");

// Simple template rendering (very basic, no full Mustache)
function renderTemplate(template, context) {
  let result = template;

  // Handle sections: {{#attributes}} ... {{/attributes}}
  result = result.replace(/{{#attributes}}([\s\S]*?){{\/attributes}}/g, (_, inner) => {
    if (!context.attributes || !context.attributes.length) return "";
    return context.attributes.map(attr => {
      let block = inner;
      block = block.replace(/{{name}}/g, attr.name);
      block = block.replace(/{{type}}/g, attr.type);
      return block;
    }).join("");
  });

  // Handle sections: {{#literals}} ... {{/literals}}
  result = result.replace(/{{#literals}}([\s\S]*?){{\/literals}}/g, (_, inner) => {
    if (!context.literals || !context.literals.length) return "";
    return context.literals.map(lit => {
      let block = inner;
      block = block.replace(/{{name}}/g, lit.name);
      return block;
    }).join("");
  });

  // Simple replacements
  result = result.replace(/{{name}}/g, context.name || "");

  return result;
}

function mapType(umlType) {
  if (!umlType) return "any";
  const t = (umlType.name || umlType).toLowerCase();

  if (t === "string") return "string";
  if (t === "int" || t === "integer" || t === "float" || t === "double" || t === "number") return "number";
  if (t === "bool" || t === "boolean") return "boolean";
  if (t === "datetime") return "Date";
  if (t === "guid" || t === "uuid") return "string";

  return "any";
}

function getOutputDir() {
  // Ask user for output directory (very simple: current working directory)
  return process.cwd();
}

// Build file path based on packages (e.g. Domain.User → /Domain/User.ts)
function buildFilePath(element, baseDir) {
  let parts = [];
  let current = element._parent;

  while (current && current.name && current._type === "UMLPackage") {
    parts.unshift(current.name);
    current = current._parent;
  }

  const dir = path.join(baseDir, ...parts);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  return path.join(dir, element.name + ".ts");
}

function generateElement(element, baseDir, templates) {
  if (!element || !element._type) return;

  if (type.isKindOf(element, "UMLClass")) {
    const ctx = {
      name: element.name,
      attributes: (element.attributes || []).map(a => ({
        name: a.name,
        type: mapType(a.type)
      }))
    };
    const code = renderTemplate(templates.class, ctx);
    const filePath = buildFilePath(element, baseDir);
    fs.writeFileSync(filePath, code, "utf8");
  }

  if (type.isKindOf(element, "UMLInterface")) {
    const ctx = {
      name: element.name,
      attributes: (element.attributes || []).map(a => ({
        name: a.name,
        type: mapType(a.type)
      }))
    };
    const code = renderTemplate(templates.interface, ctx);
    const filePath = buildFilePath(element, baseDir);
    fs.writeFileSync(filePath, code, "utf8");
  }

  if (type.isKindOf(element, "UMLEnumeration")) {
    const ctx = {
      name: element.name,
      literals: (element.literals || []).map(l => ({
        name: l.name
      }))
    };
    const code = renderTemplate(templates.enum, ctx);
    const filePath = buildFilePath(element, baseDir);
    fs.writeFileSync(filePath, code, "utf8");
  }

  // Recurse into packages
  if (type.isKindOf(element, "UMLPackage") || type.isKindOf(element, "UMLModel")) {
    (element.ownedElements || []).forEach(child => generateElement(child, baseDir, templates));
  }
}

function loadTemplate(relativePath) {
  const extDir = path.dirname(require.main.filename); // StarUML extensions directory
  const fullPath = path.join(extDir, "user", "staruml-typescript", "templates", relativePath);

  if (fs.existsSync(fullPath)) {
    return fs.readFileSync(fullPath, "utf8");
  }

  // Fallback: try relative to current file
  const altPath = path.join(__dirname, "..", "templates", relativePath);
  if (fs.existsSync(altPath)) {
    return fs.readFileSync(altPath, "utf8");
  }

  throw new Error("Template not found: " + relativePath);
}

function generate() {
  try {
    const selected = repository.getSelected();
    if (!selected || !selected.model) {
      app.dialogs.showErrorDialog("Please select a Model or Package in the Model Explorer.");
      return;
    }

    const model = selected.model;
    const baseDir = getOutputDir();

    const templates = {
      class: loadTemplate("class.tpl"),
      interface: loadTemplate("interface.tpl"),
      enum: loadTemplate("enum.tpl")
    };

    generateElement(model, baseDir, templates);
    app.dialogs.showInfoDialog("TypeScript code generated to: " + baseDir);
  } catch (err) {
    app.dialogs.showErrorDialog("TypeScript generation failed: " + err.message);
  }
}

exports.generate = generate;
