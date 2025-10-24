const { parse } = require("@babel/parser");
const traverse = require("@babel/traverse").default;
const t = require("@babel/types");

const code = `
function test() {
  let unused = 'not used';
  let used = 'used';
  console.log(used);
}
`;

const ast = parse(code, { sourceType: "module" });
const declaredVariables = new Map();

traverse(ast, {
  VariableDeclarator(path) {
    if (t.isIdentifier(path.node.id)) {
      const varName = path.node.id.name;
      const line = path.node.loc?.start.line || 1;
      console.log("Found variable:", varName, "at line", line);
      declaredVariables.set(varName, { line, used: false });
    }
  },
  Identifier(path) {
    const varName = path.node.name;
    if (declaredVariables.has(varName) && !path.isDeclaration()) {
      console.log("Variable used:", varName);
      declaredVariables.get(varName).used = true;
    }
  },
});

console.log("Final variables:", declaredVariables);
