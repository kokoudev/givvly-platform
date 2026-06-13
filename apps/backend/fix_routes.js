import fs from 'fs';

const routesPath = 'start/routes.ts';
let content = fs.readFileSync(routesPath, 'utf8');

const controllers = new Set();
content = content.replace(/'\[(.*?)\]\.(.*?)'/g, (match, controller, method) => {
  controllers.add(controller);
  return `[${controller}, '${method}']`;
});

let imports = '';
for (const c of controllers) {
  if (c !== 'AuthController') { // I already added AuthController manually, but it might be wrong
    imports += `const ${c} = () => import('#controllers/Http/${c}')\n`;
  }
}
// Fix AuthController as well
content = content.replace("const AuthController = () => import('#controllers/AuthController')", imports + "const AuthController = () => import('#controllers/Http/AuthController')");

fs.writeFileSync(routesPath, content);
console.log('Routes fixed!');
